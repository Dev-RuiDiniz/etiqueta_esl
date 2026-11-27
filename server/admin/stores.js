import { randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { requireString } from '../utils/validate.js';
import { sendJson } from '../utils/http.js';

const codePattern = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;

function fail(message, code, statusCode) {
  return Object.assign(new Error(message), { code, statusCode });
}

function optionalText(value, field, maxLen) {
  if (value == null || (typeof value === 'string' && value.trim() === '')) return null;
  return requireString(value, field, { maxLen });
}

function readDetails(body, previous = {}) {
  return {
    cnpj: optionalText(body.cnpj === undefined ? previous.cnpj : body.cnpj, 'cnpj', 18),
    address: optionalText(body.address === undefined ? previous.address : body.address, 'address', 240)
  };
}

export async function createStoreRegistry({ config, repositories, legacyStoreCode }) {
  if (!config.multiStoreEnabled) return null;
  if (repositories.mode !== 'sqlite' || config.serverless || !config.authEnabled) {
    throw new Error('Multi-loja exige SQLite, backend persistente e autenticação habilitada.');
  }

  const { default: Database } = await import('better-sqlite3');
  const db = new Database(join(repositories.storagePaths.dataDir, 'stores.sqlite'));
  db.exec(`
    CREATE TABLE IF NOT EXISTS stores (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      store_code TEXT NOT NULL COLLATE NOCASE UNIQUE
    )
  `);
  db.transaction(() => {
    const columns = db.pragma('table_info(stores)').map(({ name }) => name);
    if (!columns.includes('cnpj')) db.exec('ALTER TABLE stores ADD COLUMN cnpj TEXT');
    if (!columns.includes('address')) db.exec('ALTER TABLE stores ADD COLUMN address TEXT');
  }).immediate();
  const list = db.prepare('SELECT id, name, store_code, cnpj, address FROM stores ORDER BY rowid');
  const find = db.prepare('SELECT id, name, store_code, cnpj, address FROM stores WHERE id = ?');
  const exists = db.prepare('SELECT 1 FROM stores WHERE store_code = ?');
  const insert = db.prepare('INSERT INTO stores (id, name, store_code, cnpj, address) VALUES (@id, @name, @store_code, @cnpj, @address)');
  const update = db.prepare('UPDATE stores SET name = @name, cnpj = @cnpj, address = @address WHERE id = @id');
  const migrateLegacy = db.transaction(() => {
    if (legacyStoreCode && !exists.get(legacyStoreCode) && !find.get('legacy')) {
      insert.run({ id: 'legacy', name: config.legacyStoreName || `Loja ${legacyStoreCode}`, store_code: legacyStoreCode, cnpj: null, address: null });
    }
  });
  migrateLegacy();

  return {
    list: () => list.all(),
    get(id) {
      const store = find.get(id);
      if (!store) throw fail('A loja selecionada não existe.', 'STORE_NOT_FOUND', 404);
      return store;
    },
    create(body = {}) {
      const name = requireString(body.name, 'name', { maxLen: 100 }).trim();
      const store_code = requireString(body.store_code, 'store_code', { maxLen: 64, pattern: codePattern });
      const store = { id: randomUUID(), name, store_code, ...readDetails(body) };
      try {
        insert.run(store);
      } catch (error) {
        if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
          throw fail('Este código GreenDisplay já está vinculado a uma loja.', 'STORE_CODE_EXISTS', 409);
        }
        throw error;
      }
      return store;
    },
    updateDetails(id, body) {
      const previous = find.get(id);
      if (!previous) throw fail('A loja selecionada não existe.', 'STORE_NOT_FOUND', 404);
      const store = {
        ...previous,
        name: requireString(body.name, 'name', { maxLen: 100 }),
        ...readDetails(body, previous)
      };
      update.run(store);
      return store;
    },
    close: () => db.close()
  };
}

export function sendStoreResult(res, data, requestId, statusCode = 200) {
  sendJson(res, statusCode, {
    success: true,
    error_code: 0,
    error_msg: '',
    request_id: requestId,
    received_at: new Date().toISOString(),
    data
  });
}

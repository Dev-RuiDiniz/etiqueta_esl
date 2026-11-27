import { createServer } from 'node:http';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import supertest from 'supertest';
import { expect, it, vi } from 'vitest';
import { createBffRuntime } from '../index.js';

it('preserva a loja legada e isola preços, catálogo e envio por unidade', async () => {
  const dataDir = mkdtempSync(join(tmpdir(), 'vhera-multi-'));
  const vendor = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
    status: 200,
    text: async () => JSON.stringify({ error_code: 0, data: [] })
  });
  const configOverrides = {
    multiStoreEnabled: true, persistenceMode: 'sqlite', dataDir, authEnabled: true,
    jwtAccessSecret: 'teste-access', jwtRefreshSecret: 'teste-refresh',
    authDefaultAdminEmail: 'admin@local.test', authDefaultAdminPassword: 'Senha-teste-123',
    storeCode: '001', jobsEnabled: false, backupEnabled: false, metricsEnabled: false,
    eslHost: 'https://vendor.local', clientId: 'test', sign: 'test'
  };
  let runtime;
  try {
    runtime = await createBffRuntime({ configOverrides });
    let request = supertest(createServer(runtime.handler));
    const login = async () => (await request.post('/api/auth/login').send({
      email: 'admin@local.test', password: 'Senha-teste-123'
    }).expect(200)).body.data.access_token;
    let token = await login();
    const admin = (q) => q.set('Authorization', `Bearer ${token}`);
    const scoped = (q, id) => admin(q).set('X-Vhera-Store', id);
    const list = await admin(request.get('/api/admin/stores')).expect(200);
    expect(list.body.data.stores).toMatchObject([{ id: 'legacy', store_code: '001' }]);
    const created = await admin(request.post('/api/admin/stores')).send({ name: 'Unidade Sul', store_code: '002' }).expect(201);
    const other = created.body.data.id;
    const updated = await admin(request.patch(`/api/admin/stores/${other}`))
      .send({ name: 'Unidade Sul', cnpj: '12.345.678/0001-90', address: 'Rua de Teste, 123', store_code: '999' }).expect(200);
    expect(updated.body.data).toMatchObject({ id: other, store_code: '002', cnpj: '12.345.678/0001-90', address: 'Rua de Teste, 123' });
    await admin(request.post('/api/admin/stores')).send({ name: 'Duplicada', store_code: '002' }).expect(409);
    await request.get('/api/admin/stores').expect(401);
    await admin(request.get('/api/esl/products')).expect(422);
    await scoped(request.get('/api/esl/products'), 'inexistente').expect(404);
    await admin(request.post('/api/admin/users')).send({
      email: 'operador@local.test', password: 'Senha-teste-123', role: 'usuario'
    }).expect(200);
    const operator = (await request.post('/api/auth/login').send({
      email: 'operador@local.test', password: 'Senha-teste-123'
    }).expect(200)).body.data.access_token;
    const operatorStores = await request.get('/api/admin/stores').set('Authorization', `Bearer ${operator}`).expect(200);
    expect(operatorStores.body.data.stores.find(({ id }) => id === other)).not.toHaveProperty('cnpj');
    await request.patch(`/api/admin/stores/${other}`).set('Authorization', `Bearer ${operator}`)
      .send({ name: 'Bloqueada' }).expect(403);
    await request.post('/api/admin/stores').set('Authorization', `Bearer ${operator}`)
      .send({ name: 'Bloqueada', store_code: '003' }).expect(403);

    for (const [id, price, name] of [['legacy', 10, 'Etiqueta norte'], [other, 20, 'Etiqueta sul']]) {
      await scoped(request.post('/api/esl/products/upsert'), id).send({
        product_code: 'SKU-1', product_name: 'Produto', price
      }).expect(200);
      await scoped(request.post('/api/esl/catalog'), id).send({ esl_code: 'ETQ-1', display_name: name }).expect(200);
    }
    const productRequests = vendor.mock.calls.filter(([url]) => String(url).includes('/product/'));
    expect(productRequests.map(([, init]) => JSON.parse(init.body).store_code)).toEqual(['001', '002']);
    const read = async (path, id) => (await scoped(request.get(path), id).expect(200)).body.data;
    expect((await read('/api/esl/products', 'legacy')).products[0].price).toBe(10);
    expect((await read('/api/esl/products', other)).products[0].price).toBe(20);
    expect(await read('/api/esl/catalog', 'legacy')).toMatchObject([{ display_name: 'Etiqueta norte' }]);
    expect(await read('/api/esl/catalog', other)).toMatchObject([{ display_name: 'Etiqueta sul' }]);

    await runtime.stopAll();
    runtime = null;
    runtime = await createBffRuntime({ configOverrides });
    request = supertest(createServer(runtime.handler));
    token = await login();
    const persisted = await admin(request.get('/api/admin/stores')).expect(200);
    expect(persisted.body.data.stores.find(({ id }) => id === other)).toMatchObject({ cnpj: '12.345.678/0001-90', address: 'Rua de Teste, 123' });
    expect((await read('/api/esl/products', other)).products[0].price).toBe(20);
  } finally {
    if (runtime) await runtime.stopAll();
    vendor.mockRestore();
    rmSync(dataDir, { recursive: true, force: true });
  }
});

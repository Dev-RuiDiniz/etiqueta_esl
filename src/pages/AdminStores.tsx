import { useState, type FormEvent } from 'react';
import { createStore, listStores, switchStore } from '../services/storesService';
import useAsync from '../hooks/useAsync';

function AdminStores() {
  const { data, loading, error, run } = useAsync(listStores, []);
  const [name, setName] = useState('');
  const [storeCode, setStoreCode] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const store = await createStore({ name: name.trim(), store_code: storeCode.trim() });
      switchStore(store.id);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Não foi possível cadastrar a loja.');
      setSaving(false);
    }
  }

  return (
    <div className="operational-page">
      <header className="page-header mb-4">
        <span className="eyebrow">Administração</span>
        <h1>Lojas</h1>
        <p className="text-muted mb-0">Cadastre cada unidade com o código atribuído pela GreenDisplay.</p>
      </header>
      {loading ? <p role="status">Carregando lojas...</p> : null}
      {error ? (
        <div className="app-alert app-alert--danger mb-3" role="alert">
          Não foi possível carregar as lojas.{' '}
          <button className="btn btn-outline-secondary" type="button" onClick={() => void run().catch(() => undefined)}>Tentar novamente</button>
        </div>
      ) : null}
      {data && !data.enabled ? <p className="demo-note">O cadastro de lojas está desativado neste ambiente.</p> : null}
      {data?.enabled ? (
        <>
          <section className="card app-surface mb-4" aria-labelledby="store-form-title">
            <div className="card-body">
              <h2 className="h5 mb-3" id="store-form-title">Cadastrar loja</h2>
              <form className="operational-filters compact-filters" onSubmit={(event) => void handleSubmit(event)}>
                <div className="filter-field filter-wide">
                  <label className="form-label" htmlFor="store-name">Nome da loja</label>
                  <input id="store-name" className="form-control" required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} />
                </div>
                <div className="filter-field filter-wide">
                  <label className="form-label" htmlFor="green-store-code">Código GreenDisplay</label>
                  <input id="green-store-code" className="form-control" autoCapitalize="none" spellCheck={false} required
                    maxLength={64} pattern="[A-Za-z0-9][A-Za-z0-9_\-]*" value={storeCode} onChange={(event) => setStoreCode(event.target.value)} />
                </div>
                <div className="filter-actions d-grid">
                  <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Salvando...' : 'Cadastrar loja'}</button>
                </div>
              </form>
              {message ? <p className="app-alert app-alert--danger mt-3 mb-0" role="alert">{message}</p> : null}
            </div>
          </section>
          <section className="card app-surface">
            <div className="card-body">
              <h2 className="h5 mb-3">Lojas cadastradas</h2>
              {data.stores.length ? (
                <ul className="list-group list-group-flush">
                  {data.stores.map((store) => (
                    <li className="list-group-item px-0 operational-toolbar" key={store.id}>
                      <strong>{store.name}</strong>
                      <span className="text-muted">Código GreenDisplay <code>{store.store_code}</code></span>
                    </li>
                  ))}
                </ul>
              ) : <p className="text-muted mb-0">Nenhuma loja cadastrada.</p>}
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}

export default AdminStores;

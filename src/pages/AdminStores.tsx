import { useRef, useState, type FormEvent } from 'react';
import { createStore, listStores, switchStore, updateStore, type Store } from '../services/storesService';
import useAsync from '../hooks/useAsync';

function AdminStores() {
  const { data, loading, error, run } = useAsync(listStores, []);
  const [name, setName] = useState('');
  const [storeCode, setStoreCode] = useState('');
  const nameInput = useRef<HTMLInputElement>(null);
  const [editingId, setEditingId] = useState('');
  const [cnpj, setCnpj] = useState('');
  const [address, setAddress] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage('');
    const details = { name: name.trim(), cnpj: cnpj.trim(), address: address.trim() };
    try {
      if (editingId) {
        await updateStore(editingId, details);
        window.location.reload();
      } else {
        const store = await createStore({ ...details, store_code: storeCode.trim() });
        switchStore(store.id);
      }
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Não foi possível cadastrar a loja.');
      setSaving(false);
    }
  }

  function editStore(store: Store) {
    setEditingId(store.id);
    setName(store.name);
    setStoreCode(store.store_code);
    setCnpj(store.cnpj ?? '');
    setAddress(store.address ?? '');
    setMessage('');
    nameInput.current?.focus();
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
              <h2 className="h5 mb-3" id="store-form-title">{editingId ? 'Editar loja' : 'Cadastrar loja'}</h2>
              <form className="operational-filters compact-filters" onSubmit={(event) => void handleSubmit(event)}>
                <div className="filter-field filter-wide">
                  <label className="form-label" htmlFor="store-name">Nome da loja</label>
                  <input id="store-name" ref={nameInput} className="form-control" required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} />
                </div>
                <div className="filter-field filter-wide">
                  <label className="form-label" htmlFor="green-store-code">Código GreenDisplay</label>
                  <input id="green-store-code" readOnly={Boolean(editingId)} className="form-control" autoCapitalize="none" spellCheck={false} required
                    maxLength={64} pattern="[A-Za-z0-9][A-Za-z0-9_\-]*" value={storeCode} onChange={(event) => setStoreCode(event.target.value)} />
                </div>
                <div className="filter-field filter-wide">
                  <label className="form-label" htmlFor="store-cnpj">CNPJ <span className="text-muted fw-normal">(opcional)</span></label>
                  <input id="store-cnpj" className="form-control" autoCapitalize="characters" maxLength={18}
                    value={cnpj} onChange={(event) => setCnpj(event.target.value)} />
                </div>
                <div className="filter-field filter-wide">
                  <label className="form-label" htmlFor="store-address">Endereço completo <span className="text-muted fw-normal">(opcional)</span></label>
                  <input id="store-address" className="form-control" autoComplete="street-address" maxLength={240}
                    placeholder="Rua, número, bairro, cidade, UF e CEP" value={address} onChange={(event) => setAddress(event.target.value)} />
                </div>
                <div className="filter-actions operational-actions">
                  {editingId ? <button type="button" className="btn btn-outline-secondary" onClick={() => {
                    setEditingId(''); setName(''); setStoreCode(''); setCnpj(''); setAddress(''); setMessage('');
                  }}>Cancelar</button> : null}
                  <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Salvando...' : editingId ? 'Salvar alterações' : 'Cadastrar loja'}</button>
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
                      <div>
                        <strong>{store.name}</strong>
                        <div className="text-muted">Código GreenDisplay <code>{store.store_code}</code></div>
                        {store.cnpj ? <div>CNPJ {store.cnpj}</div> : null}
                        {store.address ? <div>{store.address}</div> : null}
                      </div>
                      <button type="button" className="btn btn-outline-secondary" disabled={saving}
                        aria-label={`Editar ${store.name}`} onClick={() => editStore(store)}>Editar</button>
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

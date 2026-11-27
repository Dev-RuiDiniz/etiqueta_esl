import { ReactNode, useRef, useState } from 'react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import { stores as demoStores } from '../mocks';
import { API_MODE } from '../services/api';
import { bindPageToStore } from '../services/esl/apiClient';
import { getPreferredStore, listStores, switchStore } from '../services/storesService';
import useAsync from '../hooks/useAsync';
import { NavLink, useLocation } from '../lib/router';
import { canAccessAdmin } from '../lib/auth';

type AppLayoutProps = {
  children: ReactNode;
};

function AppLayout({ children }: AppLayoutProps) {
  const location = useLocation();
  const menuRef = useRef<HTMLDialogElement>(null);
  const isDemo = API_MODE === 'mock';
  const [demoStoreId, setDemoStoreId] = useState(demoStores[0].id);
  const { data, loading, error, run } = useAsync(async () => {
    const result = await listStores();
    const preferred = getPreferredStore();
    const selected = result.stores.find((store) => store.id === preferred) ?? result.stores[0];
    bindPageToStore(selected?.id ?? '');
    return { ...result, selectedId: selected?.id ?? '' };
  }, [], { immediate: !isDemo });

  const stores = isDemo ? demoStores : data?.stores ?? [];
  const selectedStoreId = isDemo ? demoStoreId : data?.selectedId ?? '';
  const needsStore = data?.enabled && !selectedStoreId && !['/admin/lojas', '/admin/usuarios'].includes(location.pathname.replace(/\/$/, ''));

  return (
    <div className="app-shell">
      <aside className="app-sidebar d-none d-lg-block">
        <Sidebar showStores={data?.enabled} />
      </aside>

      <div className="app-main">
        <Topbar
          stores={stores}
          selectedStoreId={selectedStoreId}
          onStoreChange={isDemo ? setDemoStoreId : switchStore}
          onOpenMenu={() => menuRef.current?.showModal()}
        />

        <main className="app-content-area">
          {loading ? <p role="status">Carregando lojas...</p> : null}
          {error ? (
            <p role="alert">Não foi possível carregar as lojas.{' '}
              <button className="btn btn-outline-secondary" type="button" onClick={() => void run().catch(() => undefined)}>Tentar novamente</button>
            </p>
          ) : null}
          {!loading && !error ? (
            needsStore ? (
              <section className="card app-surface">
                <div className="card-body">
                  <h1 className="h4">Nenhuma loja cadastrada</h1>
                  <p className="text-muted mb-3">Cadastre uma loja para consultar os dados da unidade.</p>
                  {canAccessAdmin() ? <NavLink to="/admin/lojas" className="btn btn-primary">Abrir Administração → Lojas</NavLink> : null}
                </div>
              </section>
            ) : children
          ) : null}
        </main>
      </div>

      <dialog ref={menuRef} className="app-sidebar-mobile" aria-label="Menu de navegação">
        <button className="drawer-close" type="button" onClick={() => menuRef.current?.close()}>
          Fechar menu
        </button>
        <Sidebar showStores={data?.enabled} onNavigate={() => menuRef.current?.close()} />
      </dialog>
    </div>
  );
}

export default AppLayout;

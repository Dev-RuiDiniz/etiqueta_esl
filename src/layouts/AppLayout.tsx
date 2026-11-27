import { ReactNode, useRef, useState } from 'react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import { stores } from '../mocks';

type AppLayoutProps = {
  children: ReactNode;
};

function AppLayout({ children }: AppLayoutProps) {
  const menuRef = useRef<HTMLDialogElement>(null);
  const [selectedStoreId, setSelectedStoreId] = useState(stores[0].id);



  return (
    <div className="app-shell">
      <aside className="app-sidebar d-none d-lg-block">
        <Sidebar />
      </aside>

      <div className="app-main">
        <Topbar
          stores={stores}
          selectedStoreId={selectedStoreId}
          onStoreChange={setSelectedStoreId}
          onOpenMenu={() => menuRef.current?.showModal()}
        />

        <main className="app-content-area">{children}</main>
      </div>

      <dialog ref={menuRef} className="app-sidebar-mobile" aria-label="Menu de navegação">
        <button className="drawer-close" type="button" onClick={() => menuRef.current?.close()}>
          Fechar menu
        </button>
        <Sidebar onNavigate={() => menuRef.current?.close()} />
      </dialog>
    </div>
  );
}

export default AppLayout;

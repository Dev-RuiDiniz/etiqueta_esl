import { ChangeEvent } from 'react';
import { getEffectiveUser, hasActiveSession } from '../lib/auth';
import { useNavigate } from '../lib/router';
import { type Store } from '../mocks';
import { logout } from '../services/authService';
import { API_MODE } from '../services/api';

type TopbarProps = {
  stores: Store[];
  selectedStoreId: string;
  onStoreChange: (storeId: string) => void;
  onOpenMenu: () => void;
};

function Topbar({ stores, selectedStoreId, onStoreChange, onOpenMenu }: TopbarProps) {
  const navigate = useNavigate();
  const sessionActive = hasActiveSession();
  const currentUser = getEffectiveUser();

  const handleStoreChange = (event: ChangeEvent<HTMLSelectElement>) => {
    onStoreChange(event.target.value);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="topbar">
      <div className="d-flex align-items-center gap-3">
        <button className="btn btn-outline-secondary d-lg-none" onClick={onOpenMenu} type="button">
          <span aria-hidden="true">☰</span> Menu
        </button>

        <span className="topbar-context">Painel de operações</span>
      </div>

      <div className="topbar-tools">
        {API_MODE === 'mock' ? <span className="demo-pill">Demonstração</span> : null}
        {stores.length ? <label className="topbar-store">
          Loja
          <select className="form-select form-select-sm" value={selectedStoreId} onChange={handleStoreChange}>
            {stores.map((store) => (
              <option key={store.id} value={store.id}>
                {store.name}
              </option>
            ))}
          </select>
        </label> : null}

        {sessionActive && currentUser ? (
          <div className="topbar-user">
            <p className="small fw-semibold mb-0">{currentUser.email}</p>
            <p className="small text-muted mb-0 text-capitalize">{currentUser.role}</p>
          </div>
        ) : null}
        {sessionActive ? (
          <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => void handleLogout()}>
            Sair
          </button>
        ) : null}
      </div>
    </header>
  );
}

export default Topbar;

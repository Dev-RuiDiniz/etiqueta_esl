import { NavLink } from '../lib/router';
import { canAccessAdmin, getEffectiveUser } from '../lib/auth';
import BrandSignature from './BrandSignature';

type SidebarProps = {
  onNavigate?: () => void;
  showStores?: boolean;
};

const primaryNavItems = [
  { to: '/dashboard', label: 'Visão Geral', icon: 'overview' },
  { to: '/etiquetas', label: 'Rede de Etiquetas', icon: 'network' },
  { to: '/produtos', label: 'Catálogo', icon: 'catalog' },
  { to: '/atualizacoes', label: 'Atualizações', icon: 'refresh' },
  { to: '/alertas', label: 'Incidentes', icon: 'alerts' },
  { to: '/historico', label: 'Rastreabilidade', icon: 'history' }
];

const adminNavItems = [
  { to: '/admin', label: 'Painel administrativo', icon: 'admin' },
  { to: '/admin/usuarios', label: 'Usuários', icon: 'users' }
];

function NavIcon({ name }: { name: string }) {
  return (
    <span className={`nav-icon nav-icon--${name}`} aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  );
}

function Sidebar({ onNavigate, showStores }: SidebarProps) {
  const currentUser = getEffectiveUser();
  const showAdminNav = canAccessAdmin(currentUser);

  return (
    <div className="sidebar-panel">
      <div className="sidebar-brand">
        <BrandSignature theme="dark" compact />
      </div>

      <p className="sidebar-section-title">Operação</p>
      <nav className="nav flex-column gap-1" aria-label="Operação">
        {primaryNavItems.map((item) => (
          <NavLink
            key={item.to}
            className={({ isActive }) =>
              `nav-link d-flex align-items-center gap-2 sidebar-link ${isActive ? 'active' : ''}`
            }
            to={item.to}
            onClick={onNavigate}
          >
            <NavIcon name={item.icon} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {showAdminNav ? (
        <div className="sidebar-section">
          <p className="sidebar-section-title mb-2">Administração</p>
          <nav className="nav flex-column gap-1" aria-label="Administração">
            {(showStores ? [...adminNavItems, { to: '/admin/lojas', label: 'Lojas', icon: 'catalog' }] : adminNavItems).map((item) => (
              <NavLink
                key={item.to}
                className={({ isActive }) =>
                  `nav-link d-flex align-items-center gap-2 sidebar-link ${isActive ? 'active' : ''}`
                }
                to={item.to}
                end
                onClick={onNavigate}
              >
                <NavIcon name={item.icon} />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      ) : null}

    </div>
  );
}

export default Sidebar;

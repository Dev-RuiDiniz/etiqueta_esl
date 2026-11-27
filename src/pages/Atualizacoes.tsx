import BulkUpdateUploader from '../components/BulkUpdateUploader';
import SingleUpdateForm from '../components/SingleUpdateForm';
import { NavLink, Outlet, useSearchParams } from '../lib/router';

function AtualizacoesHub() {
  return (
    <div className="container-fluid px-0 operational-page updates-page">
      <header className="page-header mb-4">
        <h1 className="h3 mb-1">Atualizações de conteúdo</h1>
        <p className="text-muted mb-0">Envie novos preços para uma etiqueta ou importe uma lista em CSV.</p>
      </header>

      <nav aria-label="Tipos de atualização">
      <ul className="nav nav-tabs update-tabs mb-4">
        <li className="nav-item">
          <NavLink
            end
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            to="/atualizacoes/individual"
          >
            Atualização individual
          </NavLink>
        </li>
        <li className="nav-item">
          <NavLink className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} to="/atualizacoes/lote">
            Atualização em lote
          </NavLink>
        </li>
      </ul>
      </nav>

      <Outlet />
    </div>
  );
}

function AtualizacaoIndividualPage() {
  const [searchParams] = useSearchParams();

  return <SingleUpdateForm preselectedTagId={searchParams.get('tagId')} />;
}

function AtualizacaoLotePage() {
  return <BulkUpdateUploader />;
}

export { AtualizacaoIndividualPage, AtualizacaoLotePage };
export default AtualizacoesHub;

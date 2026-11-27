import type { HistoryItem } from '../../types/history';
import { formatCurrencyBRL, formatDateTimeBR } from '../../utils/format';
import HistorySourceBadge from './HistorySourceBadge';
import HistoryStatusBadge from './HistoryStatusBadge';

type HistoryTableProps = {
  items: HistoryItem[];
  onViewTag: (tagId: string) => void;
};

function HistoryTable({ items, onViewTag }: HistoryTableProps) {
  return (
    <div className="card border-0 shadow-sm app-surface">
      <div className="table-responsive operational-table-frame">
        <table className="table table-hover align-middle mb-0 operational-table" role="table" aria-label="Histórico de preços">
          <thead role="rowgroup">
            <tr role="row">
              <th scope="col" role="columnheader">Data/hora</th>
              <th scope="col" role="columnheader">Produto</th>
              <th scope="col" role="columnheader">SKU</th>
              <th scope="col" role="columnheader">Ativo ID</th>
              <th scope="col" role="columnheader">Preço anterior</th>
              <th scope="col" role="columnheader">Novo preço</th>
              <th scope="col" role="columnheader">Status</th>
              <th scope="col" role="columnheader">Origem</th>
              <th scope="col" role="columnheader" className="text-end">
                Ação
              </th>
            </tr>
          </thead>
          <tbody role="rowgroup">
            {items.length === 0 ? (
              <tr role="row">
                <td role="cell" colSpan={9} className="record-title py-5 text-muted text-center">
                  Nenhum registro encontrado
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr role="row" key={item.id}>
                  <td role="cell" data-label="Data e hora">{formatDateTimeBR(item.createdAt)}</td>
                  <td role="cell" className="record-title">{item.productName}</td>
                  <td role="cell" data-label="SKU">{item.sku}</td>
                  <td role="cell" data-label="Etiqueta">{item.tagId}</td>
                  <td role="cell" data-label="Preço anterior" className="record-price">{formatCurrencyBRL(item.previousPrice)}</td>
                  <td role="cell" data-label="Novo preço" className="record-price">{formatCurrencyBRL(item.newPrice)}</td>
                  <td role="cell" data-label="Status">
                    <HistoryStatusBadge status={item.status} />
                  </td>
                  <td role="cell" data-label="Origem">
                    <HistorySourceBadge source={item.source} />
                  </td>
                  <td role="cell" className="record-actions">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-primary"
                      onClick={() => onViewTag(item.tagId)}
                    >
                      Ver etiqueta
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default HistoryTable;

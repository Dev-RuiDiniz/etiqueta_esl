type KpiCardProps = {
  title: string;
  value: string | number;
  helperText?: string;
  icon?: string;
};

function KpiCard({ title, value, helperText, icon }: KpiCardProps) {
  return (
    <article className={`card app-surface dashboard-kpi-card dashboard-kpi-card--${icon ?? 'default'}`}>
      <div className="card-body">
        <p className="dashboard-kpi-label">{title}</p>
        <p className="dashboard-kpi-value">{typeof value === 'number' ? value.toLocaleString('pt-BR') : value}</p>
        {helperText ? <p className="small text-muted mb-0">{helperText}</p> : null}
      </div>
    </article>
  );
}

export default KpiCard;

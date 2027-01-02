import { Link, useLocation } from 'react-router-dom';

export default function PageHeader({ title, subtitle, actions }) {
  const { pathname } = useLocation();
  return (
    <div className="page-header">
      <div>
        {pathname.split('/').filter(Boolean).length > 1 && (
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Dashboard</Link> <span aria-hidden="true">/</span> <span>{title}</span>
          </nav>
        )}
        <h1>{title}</h1>
        {subtitle && <p className="page-subtitle">{subtitle}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </div>
  );
}

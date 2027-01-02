import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, PlugZap } from 'lucide-react';
import StatCard from '../../components/common/StatCard';
import Card from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import PageHeader from '../../components/common/PageHeader';
import { NAVIGATION } from '../../config/navigation';
import { getErrorMessage } from '../../utils/errorHandler';
import useToast from '../../hooks/useToast';

// Shared overview layout for the dashboards.
// stats: [{ key, label, icon, tone, load: () => Promise<number> }]
// quickLinks: [{ label, to, description, icon }]
export default function DashboardOverview({ role, title, subtitle, stats = [], quickLinks = [] }) {
  const [values, setValues] = useState({});
  const { notify } = useToast();

  useEffect(() => {
    let active = true;
    stats.forEach((stat) => {
      stat.load()
        .then((value) => active && setValues((prev) => ({ ...prev, [stat.key]: { value } })))
        .catch((error) => {
          if (!active) return;
          const message = getErrorMessage(error);
          setValues((prev) => ({ ...prev, [stat.key]: { error: message } }));
          notify(message, 'error');
        });
    });
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pendingModules = (NAVIGATION[role] || []).filter((item) => item.status !== 'ready');

  return (
    <>
      <PageHeader title={title} subtitle={subtitle} />

      <div className="stat-grid">
        {stats.map((stat) => {
          const entry = values[stat.key];
          return (
            <StatCard
              key={stat.key}
              label={stat.label}
              icon={stat.icon}
              tone={stat.tone}
              value={entry ? (entry.error ? '—' : entry.value) : null}
              hint={entry?.error ? entry.error : stat.hint}
            />
          );
        })}
      </div>

      <div className="grid-2">
        <Card title="Quick actions">
          <div className="quick-grid">
            {quickLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link key={link.to} to={link.to} className="quick-link">
                  <span className="quick-icon">{Icon && <Icon size={20} />}</span>
                  <span>
                    <strong>{link.label}</strong>
                    <small>{link.description}</small>
                  </span>
                  <ArrowRight size={16} className="quick-arrow" />
                </Link>
              );
            })}
          </div>
        </Card>

        <Card title="Module status">
          <p className="muted small">Modules waiting on backend APIs are listed below. Ready modules use demo data until the backend is connected.</p>
          <ul className="status-list">
            {pendingModules.length === 0 && <li>All modules are connected.</li>}
            {pendingModules.map((item) => (
              <li key={item.path}>
                <PlugZap size={16} />
                <Link to={item.path}>{item.label}</Link>
                <StatusBadge tone={item.status === 'partial' ? 'warning' : 'neutral'}>
                  {item.status === 'partial' ? 'Partly connected' : 'API pending'}
                </StatusBadge>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}

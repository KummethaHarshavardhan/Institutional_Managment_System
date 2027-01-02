import { Clock } from 'lucide-react';
import StatusBadge from './StatusBadge';

// Shown when a backend API is missing, so no fake data is ever displayed.
export default function PendingNotice({ title = 'Waiting for backend', endpoints = [], features = [] }) {
  return (
    <section className="card pending">
      <div className="pending-head">
        <Clock size={22} aria-hidden="true" />
        <div>
          <h2>{title}</h2>
          <p className="muted">This feature will work once the backend provides its API.</p>
        </div>
        <StatusBadge tone="warning">Pending</StatusBadge>
      </div>

      {features.length > 0 && (
        <ul className="check-list">
          {features.map((feature) => <li key={feature}>{feature}</li>)}
        </ul>
      )}

      {endpoints.length > 0 && (
        <details>
          <summary>Developer details ({endpoints.length} {endpoints.length === 1 ? 'endpoint' : 'endpoints'})</summary>
          <ul className="endpoint-list">
            {endpoints.map((ep) => (
              <li key={`${ep.method}-${ep.path}`}>
                <code>{ep.method} {ep.path}</code>
                <span className="muted">{ep.status}{ep.note ? `. ${ep.note}` : ''}</span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}

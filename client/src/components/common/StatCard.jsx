// Shows a number that comes from a real API response.
// Pass value = null while loading, or a string such as "—" when the source is missing.
export default function StatCard({ label, value, icon: Icon, tone = 'blue', hint }) {
  return (
    <div className={`stat-card tone-${tone} fade-in`}>
      <div className="stat-icon">{Icon && <Icon size={22} aria-hidden="true" />}</div>
      <div className="stat-body">
        <span className="stat-label">{label}</span>
        <strong className="stat-value">{value ?? <span className="skeleton skeleton-num" />}</strong>
        {hint && <span className="stat-hint">{hint}</span>}
      </div>
    </div>
  );
}

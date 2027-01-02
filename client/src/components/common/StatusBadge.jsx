// tone: success | warning | danger | info | neutral
export default function StatusBadge({ children, tone = 'neutral' }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

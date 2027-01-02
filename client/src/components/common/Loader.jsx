export default function Loader({ label = 'Loading…', fullscreen = false }) {
  return (
    <div className={`loading-block ${fullscreen ? 'fullscreen' : ''}`} role="status">
      <span className="loader-ring" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

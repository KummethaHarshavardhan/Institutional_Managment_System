// Wraps a label, control and error/hint text for consistent form styling.
export default function FormField({ label, htmlFor, error, hint, required, children, className = '' }) {
  return (
    <div className={`form-field ${error ? 'has-error' : ''} ${className}`.trim()}>
      <label htmlFor={htmlFor}>
        {label}
        {required && <span className="required" aria-hidden="true"> *</span>}
      </label>
      {children}
      {error ? <small className="field-error">{error}</small> : hint ? <small className="field-hint">{hint}</small> : null}
    </div>
  );
}

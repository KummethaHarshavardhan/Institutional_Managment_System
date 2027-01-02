import FormField from './FormField';

export default function TextArea({ label, id, error, hint, required, className, ...props }) {
  return (
    <FormField label={label} htmlFor={id} error={error} hint={hint} required={required} className={className}>
      <textarea id={id} aria-invalid={Boolean(error)} {...props} />
    </FormField>
  );
}

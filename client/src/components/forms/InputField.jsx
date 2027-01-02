import FormField from './FormField';

export default function InputField({ label, id, error, hint, required, className, ...props }) {
  return (
    <FormField label={label} htmlFor={id} error={error} hint={hint} required={required} className={className}>
      <input id={id} aria-invalid={Boolean(error)} {...props} />
    </FormField>
  );
}

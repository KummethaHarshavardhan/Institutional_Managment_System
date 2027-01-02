import FormField from './FormField';

export default function SelectField({ label, id, error, hint, required, className, children, ...props }) {
  return (
    <FormField label={label} htmlFor={id} error={error} hint={hint} required={required} className={className}>
      <select id={id} {...props}>{children}</select>
    </FormField>
  );
}

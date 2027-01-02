import { Link } from 'react-router-dom';
import useTheme from '../../hooks/useTheme';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import SelectField from '../../components/forms/SelectField';

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();

  return (
    <>
      <PageHeader title="Settings" subtitle="Preferences saved in this browser." />
      <Card title="Appearance" className="narrow">
        <SelectField label="Theme" id="theme" value={theme} onChange={(e) => setTheme(e.target.value)}>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </SelectField>
        <p className="mt"><Link to="/change-password">Change your password</Link></p>
      </Card>
    </>
  );
}

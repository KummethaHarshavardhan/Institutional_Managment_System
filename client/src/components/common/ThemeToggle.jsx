import { Moon, Sun } from 'lucide-react';
import useTheme from '../../hooks/useTheme';

// Sun icon in light mode, moon icon in dark mode.
export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const next = theme === 'light' ? 'dark' : 'light';
  return (
    <button type="button" className="icon-btn" onClick={toggleTheme} aria-label={`Switch to ${next} mode`} title={`Switch to ${next} mode`}>
      {theme === 'light' ? <Sun size={19} /> : <Moon size={19} />}
    </button>
  );
}

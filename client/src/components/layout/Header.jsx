import { Link, useLocation } from 'react-router-dom';
import { LogOut, Menu } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import ThemeToggle from '../common/ThemeToggle';
import NotificationBell from './NotificationBell';
import ProfileMenu from './ProfileMenu';
import useLogout from '../../hooks/useLogout';

export default function Header({ onMenuClick }) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const logout = useLogout();

  return (
    <header className="header">
      {onMenuClick && (
        <button type="button" className="icon-btn menu-toggle" onClick={onMenuClick} aria-label="Toggle navigation">
          <Menu size={20} />
        </button>
      )}
      <Link to="/" className="brand">
        <img src="/Animated%20Grow%20Tech%20Logo%20Montage.gif" alt="GROW Tech" className="brand-logo" />
      </Link>

      <div className="header-actions">
        <ThemeToggle />
        {user && onMenuClick ? (
          <>
            <NotificationBell />
            <ProfileMenu />
            <button type="button" className="icon-btn header-logout" onClick={logout} aria-label="Sign out" title="Sign out">
              <LogOut size={19} />
            </button>
          </>
        ) : (
          !user && pathname !== '/login' && <Link to="/login" className="btn btn-primary btn-sm">Sign In</Link>
        )}
      </div>
    </header>
  );
}

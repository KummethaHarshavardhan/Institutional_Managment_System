import { NavLink } from 'react-router-dom';
import { LogOut, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { NAVIGATION, SHARED_NAVIGATION } from '../../config/navigation';
import { ROLE_LABELS } from '../../config/constants';
import useLogout from '../../hooks/useLogout';

function NavItem({ item, onNavigate }) {
  const Icon = item.icon;
  return (
    <NavLink to={item.path} end={item.end} onClick={onNavigate} title={item.label}
      className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
      <Icon size={18} aria-hidden="true" />
      <span className="nav-label">{item.label}</span>
    </NavLink>
  );
}

export default function Sidebar({ role, open, collapsed, onClose, onToggleCollapse }) {
  const logout = useLogout();

  return (
    <>
      <div className={`sidebar-backdrop ${open ? 'show' : ''}`} onClick={onClose} aria-hidden="true" />
      <aside className={`sidebar ${open ? 'open' : ''}`} aria-label="Main navigation">
        <nav className="sidebar-nav">
          <span className="nav-section">{ROLE_LABELS[role]}</span>
          {(NAVIGATION[role] || []).map((item) => <NavItem key={item.path} item={item} onNavigate={onClose} />)}

          <span className="nav-section">Account</span>
          {SHARED_NAVIGATION.map((item) => <NavItem key={item.path} item={item} onNavigate={onClose} />)}
          <button type="button" className="nav-item" onClick={logout} title="Logout">
            <LogOut size={18} aria-hidden="true" />
            <span className="nav-label">Logout</span>
          </button>
        </nav>

        <button type="button" className="nav-item collapse-btn" onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          <span className="nav-label">Collapse</span>
        </button>
      </aside>
    </>
  );
}

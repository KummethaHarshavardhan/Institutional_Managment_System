import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, KeyRound, LogOut, UserRound } from 'lucide-react';
import useLogout from '../../hooks/useLogout';
import useAuth from '../../hooks/useAuth';
import { ROLE_LABELS } from '../../config/constants';
import { initials } from '../../utils/formatters';

export default function ProfileMenu() {
  const { user } = useAuth();
  const handleLogout = useLogout();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onClick = (event) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [open]);

  return (
    <div className="profile-wrap" ref={wrapRef}>
      <button type="button" className="profile-chip" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        <span className="avatar">{initials(user.name)}</span>
        <span className="profile-text">
          <strong>{user.name}</strong>
          <small>{ROLE_LABELS[user.role]}</small>
        </span>
        <ChevronDown size={16} aria-hidden="true" />
      </button>

      {open && (
        <div className="dropdown profile-panel scale-in">
          <div className="dropdown-head">
            <strong>{user.name}</strong>
            <small>{user.email}</small>
          </div>
          <Link to="/profile" className="dropdown-item" onClick={() => setOpen(false)}><UserRound size={16} /> My profile</Link>
          <Link to="/change-password" className="dropdown-item" onClick={() => setOpen(false)}><KeyRound size={16} /> Change password</Link>
          <button type="button" className="dropdown-item danger" onClick={handleLogout}><LogOut size={16} /> Sign out</button>
        </div>
      )}
    </div>
  );
}

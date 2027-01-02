import { useNavigate } from 'react-router-dom';
import useAuth from './useAuth';

export default function useLogout() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  // Navigate first so the protected page unmounts before the user is cleared.
  return () => {
    navigate('/login', { replace: true });
    logout();
  };
}

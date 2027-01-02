import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';

export default function UnauthorizedPage() {
  return (
    <div className="center-page">
      <ShieldAlert size={48} />
      <h1>Access denied</h1>
      <p>Your role does not have permission to open this page.</p>
      <Link to="/" className="btn btn-primary btn-md"><span>Go to my dashboard</span></Link>
    </div>
  );
}

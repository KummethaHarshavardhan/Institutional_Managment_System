import { Link } from 'react-router-dom';
import { SearchX } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="center-page">
      <SearchX size={48} />
      <h1>Page not found</h1>
      <p>The page you are looking for does not exist or has moved.</p>
      <Link to="/" className="btn btn-primary btn-md"><span>Go to my dashboard</span></Link>
    </div>
  );
}

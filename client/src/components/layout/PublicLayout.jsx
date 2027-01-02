import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';

export default function PublicLayout() {
  return (
    <div className="public-shell">
      <Header />
      <main className="public-content">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import Header from './Header';
import Sidebar from './Sidebar';
import Footer from './Footer';

// Shared shell for the Register Admin and Student roles: header, sidebar, content and footer.
export default function DashboardLayout() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => window.matchMedia('(max-width: 1024px)').matches);

  // Close the mobile drawer whenever the route changes.
  useEffect(() => { setDrawerOpen(false); }, [pathname]);

  const toggleMenu = () => {
    if (window.matchMedia('(max-width: 768px)').matches) setDrawerOpen((v) => !v);
    else setCollapsed((v) => !v);
  };

  return (
    <div className={`app-shell ${collapsed ? 'collapsed' : ''}`}>
      <Header onMenuClick={toggleMenu} />
      <Sidebar role={user.role} open={drawerOpen} collapsed={collapsed}
        onClose={() => setDrawerOpen(false)} onToggleCollapse={() => setCollapsed((v) => !v)} />
      <div className="app-main">
        <main className="app-content">
          <Outlet />
        </main>
        <Footer />
      </div>
    </div>
  );
}

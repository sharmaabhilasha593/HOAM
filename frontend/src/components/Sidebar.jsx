import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DashboardIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="9" rx="1.5" />
    <rect x="14" y="3" width="7" height="5" rx="1.5" />
    <rect x="14" y="12" width="7" height="9" rx="1.5" />
    <rect x="3" y="16" width="7" height="5" rx="1.5" />
  </svg>
);

const ProfileIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
  </svg>
);

const LogoutIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <path d="M16 17l5-5-5-5" />
    <path d="M21 12H9" />
  </svg>
);

const roleHome = { student: '/student', warden: '/warden', guard: '/guard' };

// Left sidebar nav — replaces the old top Navbar. Fixed to the left,
// content pages get `margin-left: var(--sidebar-w)` from index.css.
const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (!user) return null;

  const home = roleHome[user.role] || '/';
  const isDashboard = location.pathname === home;
  const isProfile = location.pathname.startsWith('/profile');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="sidebar-brand-mark">H</span>
        <span className="sidebar-brand-text">HMS</span>
      </div>

      <div className="sidebar-role">
        <span className="sidebar-role-dot" />
        {user.role}
      </div>

      <nav className="sidebar-nav">
        <Link to={home} className={`sidebar-link ${isDashboard ? 'active' : ''}`}>
          <DashboardIcon /> Dashboard
        </Link>
        <Link to="/profile" className={`sidebar-link ${isProfile ? 'active' : ''}`}>
          <ProfileIcon /> Profile
        </Link>
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <span className="sidebar-avatar">{user.name?.charAt(0).toUpperCase()}</span>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{user.name}</div>
            <div className="sidebar-user-email">{user.email}</div>
          </div>
        </div>
        <button className="sidebar-logout" onClick={handleLogout}>
          <LogoutIcon /> Log out
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;

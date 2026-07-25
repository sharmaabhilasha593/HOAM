import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, Bell, User as UserIcon, Shield } from 'lucide-react';

const Navbar = ({ pageTitle, pageSubtitle }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getBreadcrumb = () => {
    if (location.pathname.startsWith('/profile')) return 'Account / User Profile';
    if (user.role === 'admin') return 'Admin Dashboard / Control Center';
    if (user.role === 'warden') return 'Warden Dashboard / Hostel Operations';
    if (user.role === 'student') return 'Student Portal / Housing & Outpasses';
    if (user.role === 'guard') return 'Gatekeeper Portal / Outpass Verification';
    return 'Dashboard';
  };

  return (
    <header className="topnav">
      <div className="topnav-left">
        <div className="topnav-breadcrumb">
          <span className="breadcrumb-category">{getBreadcrumb()}</span>
          {pageTitle && <h2 className="topnav-title">{pageTitle}</h2>}
        </div>
      </div>

      <div className="topnav-right">
        <div className="topnav-role-chip">
          <Shield size={12} />
          <span>{user.role?.toUpperCase()}</span>
        </div>

        <div className="topnav-user-profile" onClick={() => navigate('/profile')} style={{ cursor: 'pointer' }}>
          <div className="topnav-avatar">
            {user.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="topnav-user-details">
            <span className="topnav-user-name">{user.name}</span>
            <span className="topnav-user-role">{user.email}</span>
          </div>
        </div>

        <button className="topnav-logout-btn" onClick={handleLogout} title="Log out" type="button">
          <LogOut size={16} />
          <span className="logout-text">Log out</span>
        </button>
      </div>
    </header>
  );
};

export default Navbar;

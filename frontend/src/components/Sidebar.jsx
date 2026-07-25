import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  Shield,
  Building2,
  BedDouble,
  FileText,
  BarChart3,
  User,
  LogOut,
  Building,
  CheckSquare,
  LogOut as LeaveIcon,
  Home,
} from 'lucide-react';

const Sidebar = ({ activeTab, onTabSelect }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleNavClick = (tabId, path) => {
    if (onTabSelect) {
      onTabSelect(tabId);
    } else if (path) {
      navigate(path);
    }
  };

  // Nav menu items per role
  const getNavItems = () => {
    switch (user.role) {
      case 'admin':
        return [
          { id: 'dashboard', label: 'Overview', icon: LayoutDashboard, path: '/admin' },
          { id: 'students', label: 'Students', icon: Users, path: '/admin' },
          { id: 'wardens', label: 'Wardens', icon: ShieldCheck, path: '/admin' },
          { id: 'guards', label: 'Guards', icon: Shield, path: '/admin' },
          { id: 'hostels', label: 'Hostels', icon: Building2, path: '/admin' },
          { id: 'rooms', label: 'Rooms & Occupancy', icon: BedDouble, path: '/admin' },
          { id: 'outpasses', label: 'Outpasses & Audit', icon: FileText, path: '/admin' },
          { id: 'reports', label: 'System Reports', icon: BarChart3, path: '/admin' },
          { id: 'profile', label: 'Profile', icon: User, path: '/profile' },
        ];
      case 'warden':
        return [
          { id: 'dashboard', label: 'Overview', icon: LayoutDashboard, path: '/warden' },
          { id: 'room-requests', label: 'Room Requests', icon: CheckSquare, path: '/warden' },
          { id: 'vacate-requests', label: 'Vacate Requests', icon: LeaveIcon, path: '/warden' },
          { id: 'occupancy', label: 'Room Occupancy', icon: BedDouble, path: '/warden' },
          { id: 'rooms', label: 'Manage Rooms', icon: Building, path: '/warden' },
          { id: 'outpasses', label: 'Outpasses', icon: FileText, path: '/warden' },
          { id: 'profile', label: 'Profile', icon: User, path: '/profile' },
        ];
      case 'student':
        return [
          { id: 'room', label: 'Room Allotment', icon: Home, path: '/student' },
          { id: 'vacate', label: 'Room Vacate', icon: LeaveIcon, path: '/student' },
          { id: 'outpass', label: 'My Outpasses', icon: FileText, path: '/student' },
          { id: 'profile', label: 'Profile', icon: User, path: '/profile' },
        ];
      case 'guard':
        return [
          { id: 'outpasses', label: 'Gate Outpasses', icon: FileText, path: '/guard' },
          { id: 'profile', label: 'Profile', icon: User, path: '/profile' },
        ];
      default:
        return [{ id: 'profile', label: 'Profile', icon: User, path: '/profile' }];
    }
  };

  const navItems = getNavItems();

  return (
    <aside className="sidebar">
      {/* Brand Header */}
      <div className="sidebar-brand" onClick={() => navigate(`/${user.role}`)} style={{ cursor: 'pointer' }}>
        <div className="sidebar-logo">
          <Building2 size={20} />
        </div>
        <div className="sidebar-brand-title">
          <span className="brand-name">HOAM</span>
          <span className="brand-sub">Hostel Admin</span>
        </div>
      </div>

      {/* Role Pill */}
      <div className="sidebar-role-badge">
        <span className="role-dot" />
        <span className="role-text">{user.role} workspace</span>
      </div>

      {/* Navigation Links */}
      <nav className="sidebar-nav">
        <div className="nav-section-title">Navigation</div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isProfilePage = location.pathname.startsWith('/profile');
          const isCurrentRoute = location.pathname === item.path;
          
          let isActive = false;
          if (item.id === 'profile') {
            isActive = isProfilePage || activeTab === 'profile';
          } else if (onTabSelect) {
            isActive = activeTab === item.id && !isProfilePage;
          } else {
            isActive = isCurrentRoute && !isProfilePage;
          }

          return (
            <button
              key={item.id}
              className={`sidebar-link ${isActive ? 'active' : ''}`}
              onClick={() => {
                if (item.id === 'profile') {
                  navigate('/profile');
                } else if (isProfilePage) {
                  navigate(`/${user.role}`);
                  if (onTabSelect) setTimeout(() => onTabSelect(item.id), 50);
                } else {
                  handleNavClick(item.id, item.path);
                }
              }}
              type="button"
            >
              <Icon size={18} className="nav-icon" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* User Footer Card */}
      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-avatar">
            {user.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{user.name}</div>
            <div className="sidebar-user-email">{user.email}</div>
          </div>
        </div>
        <button className="sidebar-logout-btn" onClick={handleLogout} title="Log out" type="button">
          <LogOut size={16} />
          <span>Log out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;

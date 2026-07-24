// import { useState } from 'react';
// import { useNavigate, Link } from 'react-router-dom';
// import { useAuth } from '../context/AuthContext';

// const Navbar = () => {
//   const { user, logout } = useAuth();
//   const navigate = useNavigate();
//   const [dropdownOpen, setDropdownOpen] = useState(false);

//   const handleLogout = () => {
//     logout();
//     navigate('/login');
//   };

//   return (
//     <nav className="navbar" style={{ position: 'relative' }}>
//       <div>
//         <span className="brand" style={{ cursor: 'pointer' }} onClick={() => navigate('/')}>Gatehouse Ledger</span>
//         {user && <span className="role-tag">{user.role}</span>}
//       </div>
//       {user && (
//         <div className="right" style={{ position: 'relative' }}>
//           <div style={{ position: 'relative' }}>
//             <span
//               style={{
//                 cursor: 'pointer',
//                 fontWeight: 500,
//                 display: 'inline-flex',
//                 alignItems: 'center',
//                 gap: 4,
//                 padding: '4px 8px',
//                 borderRadius: 4,
//                 background: dropdownOpen ? 'rgba(255,255,255,0.1)' : 'transparent',
//                 userSelect: 'none',
//               }}
//               onClick={() => setDropdownOpen(!dropdownOpen)}
//             >
//               {user.name} ▾
//             </span>
//             {dropdownOpen && (
//               <div
//                 style={{
//                   position: 'absolute',
//                   right: 0,
//                   top: '100%',
//                   marginTop: 8,
//                   background: 'var(--paper)',
//                   border: '1px solid var(--line)',
//                   borderRadius: 'var(--radius)',
//                   boxShadow: 'var(--shadow)',
//                   minWidth: 150,
//                   zIndex: 100,
//                   display: 'flex',
//                   flexDirection: 'column',
//                   padding: '4px 0',
//                 }}
//               >
//                 <Link
//                   to="/profile"
//                   style={{
//                     padding: '8px 16px',
//                     color: 'var(--ink)',
//                     textDecoration: 'none',
//                     fontSize: '14px',
//                     textAlign: 'left',
//                   }}
//                   onClick={() => setDropdownOpen(false)}
//                   className="dropdown-item"
//                 >
//                   Profile
//                 </Link>
//                 <hr style={{ margin: '4px 0', border: 'none', borderTop: '1px solid var(--line)' }} />
//                 <button
//                   onClick={() => {
//                     setDropdownOpen(false);
//                     handleLogout();
//                   }}
//                   style={{
//                     padding: '8px 16px',
//                     background: 'transparent',
//                     border: 'none',
//                     color: 'var(--stamp-red)',
//                     textAlign: 'left',
//                     cursor: 'pointer',
//                     fontSize: '14px',
//                     width: '100%',
//                   }}
//                 >
//                   Log out
//                 </button>
//               </div>
//             )}
//           </div>
//         </div>
//       )}
//     </nav>
//   );
// };

// export default Navbar;
































import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DashboardIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="9" rx="1.5" />
    <rect x="14" y="3" width="7" height="5" rx="1.5" />
    <rect x="14" y="12" width="7" height="9" rx="1.5" />
    <rect x="3" y="16" width="7" height="5" rx="1.5" />
  </svg>
);

const ProfileIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
  </svg>
);

const LogoutIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <path d="M16 17l5-5-5-5" />
    <path d="M21 12H9" />
  </svg>
);

const roleHome = { student: '/student', warden: '/warden', guard: '/guard' };

// Top navbar — brand + nav links on the left, user info + logout on the right.
const Navbar = () => {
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
    <nav className="topnav">
      <div className="topnav-left">
        <div className="topnav-brand" onClick={() => navigate(home)} style={{ cursor: 'pointer' }}>
          <span className="topnav-brand-mark">H</span>
          <span className="topnav-brand-text">HMS</span>
        </div>

        <div className="topnav-links">
          <Link to={home} className={`topnav-link ${isDashboard ? 'active' : ''}`}>
            <DashboardIcon /> Dashboard
          </Link>
          <Link to="/profile" className={`topnav-link ${isProfile ? 'active' : ''}`}>
            <ProfileIcon /> Profile
          </Link>
        </div>
      </div>

      <div className="topnav-right">
        <span className="topnav-role">
          <span className="sidebar-role-dot" />
          {user.role}
        </span>
        <div className="topnav-user">
          <span className="sidebar-avatar">{user.name?.charAt(0).toUpperCase()}</span>
          <span className="topnav-user-name">{user.name}</span>
        </div>
        <button className="topnav-logout" onClick={handleLogout}>
          <LogoutIcon /> Log out
        </button>
      </div>
    </nav>
  );
};

export default Navbar;

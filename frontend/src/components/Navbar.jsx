import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar" style={{ position: 'relative' }}>
      <div>
        <span className="brand" style={{ cursor: 'pointer' }} onClick={() => navigate('/')}>Gatehouse Ledger</span>
        {user && <span className="role-tag">{user.role}</span>}
      </div>
      {user && (
        <div className="right" style={{ position: 'relative' }}>
          <div style={{ position: 'relative' }}>
            <span
              style={{
                cursor: 'pointer',
                fontWeight: 500,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                padding: '4px 8px',
                borderRadius: 4,
                background: dropdownOpen ? 'rgba(255,255,255,0.1)' : 'transparent',
                userSelect: 'none',
              }}
              onClick={() => setDropdownOpen(!dropdownOpen)}
            >
              {user.name} ▾
            </span>
            {dropdownOpen && (
              <div
                style={{
                  position: 'absolute',
                  right: 0,
                  top: '100%',
                  marginTop: 8,
                  background: 'var(--paper)',
                  border: '1px solid var(--line)',
                  borderRadius: 'var(--radius)',
                  boxShadow: 'var(--shadow)',
                  minWidth: 150,
                  zIndex: 100,
                  display: 'flex',
                  flexDirection: 'column',
                  padding: '4px 0',
                }}
              >
                <Link
                  to="/profile"
                  style={{
                    padding: '8px 16px',
                    color: 'var(--ink)',
                    textDecoration: 'none',
                    fontSize: '14px',
                    textAlign: 'left',
                  }}
                  onClick={() => setDropdownOpen(false)}
                  className="dropdown-item"
                >
                  Profile
                </Link>
                <hr style={{ margin: '4px 0', border: 'none', borderTop: '1px solid var(--line)' }} />
                <button
                  onClick={() => {
                    setDropdownOpen(false);
                    handleLogout();
                  }}
                  style={{
                    padding: '8px 16px',
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--stamp-red)',
                    textAlign: 'left',
                    cursor: 'pointer',
                    fontSize: '14px',
                    width: '100%',
                  }}
                >
                  Log out
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;

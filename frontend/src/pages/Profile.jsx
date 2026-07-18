import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../services/api.js';

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const { data } = await api.get('/users/profile');
        setProfile(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Could not fetch user profile');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  return (
    <>
      <Navbar />
      <div className="page">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <button className="btn btn-ghost" onClick={() => navigate(-1)}>
            ← Back
          </button>
          <h1 style={{ margin: 0 }}>User Profile</h1>
        </div>

        {loading ? (
          <div className="card">
            <p className="help-text">Loading profile details...</p>
          </div>
        ) : error ? (
          <div className="card">
            <p className="error-text">{error}</p>
          </div>
        ) : profile ? (
          <div className="card">
            <div className="profile-container">
              <div style={{ textAlign: 'center', borderRight: '1px solid var(--line)', paddingRight: 24 }}>
                <div className="avatar-placeholder">
                  {profile.name.charAt(0).toUpperCase()}
                </div>
                <h3 style={{ marginBottom: 4 }}>{profile.name}</h3>
                <span className="navbar role-tag" style={{ margin: '0 auto', display: 'inline-block', backgroundColor: 'var(--navy)', color: '#fff' }}>
                  {profile.role}
                </span>
              </div>
              <div>
                <h3>Account Information</h3>
                <div className="profile-meta">
                  <div className="profile-meta-item">
                    <span className="profile-meta-label">Email</span>
                    <span className="profile-meta-value">{profile.email}</span>
                  </div>
                  <div className="profile-meta-item">
                    <span className="profile-meta-label">Phone</span>
                    <span className="profile-meta-value">{profile.phone || 'Not provided'}</span>
                  </div>

                  {profile.role === 'student' && profile.student && (
                    <>
                      <div className="profile-meta-item">
                        <span className="profile-meta-label">Registration Number</span>
                        <span className="profile-meta-value mono">{profile.student.regNo}</span>
                      </div>
                      <div className="profile-meta-item">
                        <span className="profile-meta-label">Branch</span>
                        <span className="profile-meta-value">{profile.student.branch}</span>
                      </div>
                      <div className="profile-meta-item">
                        <span className="profile-meta-label">Semester</span>
                        <span className="profile-meta-value">{profile.student.semester}</span>
                      </div>
                      <div className="profile-meta-item">
                        <span className="profile-meta-label">Current Room</span>
                        <span className="profile-meta-value">
                          {profile.student.currentRoom ? (
                            <span className="mono">
                              {profile.student.currentRoom.roomNumber} ({profile.student.currentRoom.block || 'No block'})
                            </span>
                          ) : (
                            'Not Allotted'
                          )}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </>
  );
};

export default Profile;

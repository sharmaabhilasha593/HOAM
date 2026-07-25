import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import Layout from '../components/Layout';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { User, Mail, Phone, Shield, GraduationCap, Building, Key, CheckCircle2 } from 'lucide-react';

const Profile = () => {
  const { user: currentUser } = useAuth();
  const { studentId } = useParams();

  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Password change state
  const [passwordForm, setPasswordForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [changingPass, setChangingPass] = useState(false);

  const notify = (msg, isError = false) => {
    if (isError) {
      setError(msg);
      setSuccessMsg('');
    } else {
      setSuccessMsg(msg);
      setError('');
    }
    setTimeout(() => {
      setError('');
      setSuccessMsg('');
    }, 4000);
  };

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      setError('');
      try {
        const endpoint = studentId ? `/profile/${studentId}` : '/profile';
        const res = await api.get(endpoint);
        setProfileData(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Could not fetch profile details');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [studentId]);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      notify('New passwords do not match!', true);
      return;
    }
    setChangingPass(true);
    try {
      await api.patch('/profile/password', {
        oldPassword: passwordForm.oldPassword,
        newPassword: passwordForm.newPassword,
      });
      notify('Password updated successfully!');
      setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      notify(err.response?.data?.message || 'Could not update password', true);
    } finally {
      setChangingPass(false);
    }
  };

  const user = profileData?.user || currentUser;
  const student = profileData?.student;

  return (
    <Layout activeTab="profile" pageTitle="User Profile Settings" pageSubtitle="Manage account credentials, personal contact info & hostel assignments">
      {/* Notifications */}
      {error && <div className="card" style={{ borderLeft: '4px solid var(--danger)', color: 'var(--danger)', padding: 14, marginBottom: 20 }}>{error}</div>}
      {successMsg && <div className="card" style={{ borderLeft: '4px solid var(--success)', color: 'var(--success)', padding: 14, marginBottom: 20 }}>{successMsg}</div>}

      {loading ? (
        <LoadingSpinner label="Loading profile information..." />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 24 }}>
          {/* Profile Overview Card */}
          <div className="card" style={{ textAlign: 'center' }}>
            <div
              style={{
                width: 80,
                height: 80,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 32,
                fontWeight: 800,
                margin: '0 auto 16px',
                boxShadow: 'var(--shadow-md)',
              }}
            >
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <h2 style={{ margin: '0 0 4px', fontSize: 20, fontWeight: 700, color: 'var(--text-heading)' }}>{user?.name}</h2>
            <span className="badge badge-purple" style={{ fontSize: 12, padding: '4px 12px' }}>
              <Shield size={12} style={{ marginRight: 4 }} /> {user?.role?.toUpperCase()}
            </span>

            <div style={{ marginTop: 24, textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', borderRadius: 'var(--radius-md)', backgroundColor: '#f8fafc' }}>
                <Mail size={18} style={{ color: 'var(--primary)' }} />
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>EMAIL ADDRESS</div>
                  <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text-heading)' }}>{user?.email}</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', borderRadius: 'var(--radius-md)', backgroundColor: '#f8fafc' }}>
                <Phone size={18} style={{ color: 'var(--success)' }} />
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>PHONE NUMBER</div>
                  <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text-heading)' }}>{user?.phone || 'Not provided'}</div>
                </div>
              </div>

              {student && (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', borderRadius: 'var(--radius-md)', backgroundColor: '#f8fafc' }}>
                    <GraduationCap size={18} style={{ color: 'var(--purple)' }} />
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>ACADEMIC DETAILS</div>
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text-heading)' }}>
                        {student.regNo} ({student.branch || 'Branch N/A'} - Semester {student.semester || 'N/A'})
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', borderRadius: 'var(--radius-md)', backgroundColor: '#f8fafc' }}>
                    <Building size={18} style={{ color: 'var(--warning)' }} />
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>CURRENT ROOM ALLOTMENT</div>
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text-heading)' }}>
                        {student.currentRoom ? (
                          <span className="badge badge-green">
                            {student.currentRoom.hostel?.name} - Room {student.currentRoom.roomNumber}
                          </span>
                        ) : (
                          <span className="badge badge-amber">Unassigned</span>
                        )}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Change Password Card */}
          {!studentId && (
            <div className="card">
              <div className="card-title">
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Key size={18} /> Update Security Password
                </span>
              </div>
              <form onSubmit={handlePasswordChange}>
                <div className="field">
                  <label htmlFor="oldPassword">
                    Current Password <span className="required-star">*</span>
                  </label>
                  <input
                    id="oldPassword"
                    type="password"
                    required
                    value={passwordForm.oldPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, oldPassword: e.target.value })}
                    placeholder="Enter current password"
                  />
                </div>
                <div className="field">
                  <label htmlFor="newPassword">
                    New Password <span className="required-star">*</span>
                  </label>
                  <input
                    id="newPassword"
                    type="password"
                    required
                    minLength={6}
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                    placeholder="Enter new password (min 6 chars)"
                  />
                </div>
                <div className="field">
                  <label htmlFor="confirmPassword">
                    Confirm New Password <span className="required-star">*</span>
                  </label>
                  <input
                    id="confirmPassword"
                    type="password"
                    required
                    minLength={6}
                    value={passwordForm.confirmPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                    placeholder="Re-enter new password"
                  />
                </div>
                <button className="btn btn-primary btn-block" type="submit" disabled={changingPass} style={{ marginTop: 8 }}>
                  <CheckCircle2 size={16} /> {changingPass ? 'Updating Password...' : 'Update Password'}
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </Layout>
  );
};

export default Profile;

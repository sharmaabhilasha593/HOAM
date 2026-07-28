import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import Layout from '../components/Layout';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusStamp from '../components/StatusStamp';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { User, Mail, Phone, Shield, GraduationCap, Building } from 'lucide-react';

const Profile = () => {
  const { user: currentUser } = useAuth();
  const { studentId } = useParams();

  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  const user = profileData?.user || profileData || currentUser;
  const student = profileData?.student;
  const wardenStats = profileData?.wardenStats;

  // Determine if viewing a specific student's detail view (by studentId param)
  const isStudentDetailView = Boolean(studentId);

  return (
    <Layout
      activeTab="profile"
      pageTitle={isStudentDetailView ? 'Student Details' : 'User Profile'}
      pageSubtitle={isStudentDetailView ? 'Complete student profile details and request history' : 'Account information and role details'}
    >
      {error && <div className="card" style={{ borderLeft: '4px solid var(--danger)', color: 'var(--danger)', padding: 14, marginBottom: 20 }}>{error}</div>}

      {loading ? (
        <LoadingSpinner label="Loading profile information..." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Profile Overview Card */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap', marginBottom: 20 }}>
              <div
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 28,
                  fontWeight: 800,
                  boxShadow: 'var(--shadow-md)',
                }}
              >
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div>
                <h2 style={{ margin: '0 0 4px', fontSize: 22, fontWeight: 700, color: 'var(--text-heading)' }}>{user?.name}</h2>
                <span className="badge badge-purple" style={{ fontSize: 12, padding: '4px 12px' }}>
                  <Shield size={12} style={{ marginRight: 4 }} /> {(user?.role || 'student').toUpperCase()}
                </span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', borderRadius: 'var(--radius-md)', backgroundColor: '#f8fafc' }}>
                <Mail size={18} style={{ color: 'var(--primary)' }} />
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>EMAIL ADDRESS</div>
                  <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text-heading)' }}>{user?.email}</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', borderRadius: 'var(--radius-md)', backgroundColor: '#f8fafc' }}>
                <Phone size={18} style={{ color: 'var(--success)' }} />
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>PHONE NUMBER</div>
                  <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text-heading)' }}>{user?.phone || 'Not provided'}</div>
                </div>
              </div>

              {student && (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', borderRadius: 'var(--radius-md)', backgroundColor: '#f8fafc' }}>
                    <GraduationCap size={18} style={{ color: 'var(--purple)' }} />
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>REGISTRATION NUMBER</div>
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text-heading)' }}>{student.regNo || '-'}</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', borderRadius: 'var(--radius-md)', backgroundColor: '#f8fafc' }}>
                    <GraduationCap size={18} style={{ color: 'var(--purple)' }} />
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>BRANCH &amp; SEMESTER</div>
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text-heading)' }}>
                        {student.branch || 'Branch N/A'} - Semester {student.semester || 'N/A'}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', borderRadius: 'var(--radius-md)', backgroundColor: '#f8fafc' }}>
                    <Building size={18} style={{ color: 'var(--warning)' }} />
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>CURRENT HOSTEL</div>
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text-heading)' }}>
                        {student.currentRoom?.hostel?.name || 'Unassigned'}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', borderRadius: 'var(--radius-md)', backgroundColor: '#f8fafc' }}>
                    <Building size={18} style={{ color: 'var(--warning)' }} />
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>CURRENT ROOM</div>
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text-heading)' }}>
                        {student.currentRoom?.roomNumber ? `Room ${student.currentRoom.roomNumber}` : 'Unassigned'}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Warden Profile Statistics */}
          {!isStudentDetailView && user?.role === 'warden' && wardenStats && (
            <div className="card">
              <h3 style={{ margin: '0 0 16px', fontSize: 18, fontWeight: 700 }}>Warden Statistics</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
                <div style={{ padding: 16, border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', backgroundColor: '#fafafa' }}>
                  <h4 style={{ margin: '0 0 12px', fontSize: 15, fontWeight: 600, color: 'var(--primary)' }}>Room Requests</h4>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Approved:</span>
                    <span className="badge badge-green">{wardenStats.roomRequests?.approved || 0}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Rejected:</span>
                    <span className="badge badge-red">{wardenStats.roomRequests?.rejected || 0}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Pending:</span>
                    <span className="badge badge-amber">{wardenStats.roomRequests?.pending || 0}</span>
                  </div>
                </div>

                <div style={{ padding: 16, border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', backgroundColor: '#fafafa' }}>
                  <h4 style={{ margin: '0 0 12px', fontSize: 15, fontWeight: 600, color: 'var(--purple)' }}>Outpasses</h4>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Approved:</span>
                    <span className="badge badge-green">{wardenStats.outpasses?.approved || 0}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Rejected:</span>
                    <span className="badge badge-red">{wardenStats.outpasses?.rejected || 0}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Pending:</span>
                    <span className="badge badge-amber">{wardenStats.outpasses?.pending || 0}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Student Complete History section (ONLY shown when viewing Student Details via param) */}
          {isStudentDetailView && student && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              {/* Room Requests History */}
              <div className="card">
                <h3 style={{ margin: '0 0 16px', fontSize: 18, fontWeight: 700 }}>Room Requests History</h3>
                {!student.roomRequests || student.roomRequests.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No room requests recorded.</p>
                ) : (
                  <div className="table-responsive">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Status</th>
                          <th>Assigned Room</th>
                          <th>Approved By</th>
                          <th>Approved At</th>
                        </tr>
                      </thead>
                      <tbody>
                        {student.roomRequests.map((req) => (
                          <tr key={req.id}>
                            <td><StatusStamp status={req.status} /></td>
                            <td>
                              {req.assignedRoom ? (
                                <span className="badge badge-green">
                                  {req.assignedRoom.hostel?.name} - {req.assignedRoom.roomNumber}
                                </span>
                              ) : (
                                '-'
                              )}
                            </td>
                            <td>{req.processedBy?.user?.name || req.processedBy?.name || '-'}</td>
                            <td>{new Date(req.updatedAt || req.createdAt).toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Vacate Requests History */}
              <div className="card">
                <h3 style={{ margin: '0 0 16px', fontSize: 18, fontWeight: 700 }}>Vacate Requests History</h3>
                {!student.vacateRequests || student.vacateRequests.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No vacate requests recorded.</p>
                ) : (
                  <div className="table-responsive">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Status</th>
                          <th>Processed By</th>
                          <th>Timestamp</th>
                        </tr>
                      </thead>
                      <tbody>
                        {student.vacateRequests.map((vac) => (
                          <tr key={vac.id}>
                            <td><StatusStamp status={vac.status} /></td>
                            <td>{vac.processedBy?.user?.name || vac.processedBy?.name || '-'}</td>
                            <td>{new Date(vac.updatedAt || vac.createdAt).toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Outpasses History */}
              <div className="card">
                <h3 style={{ margin: '0 0 16px', fontSize: 18, fontWeight: 700 }}>Outpasses History</h3>
                {!student.outpasses || student.outpasses.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No outpasses recorded.</p>
                ) : (
                  <div className="table-responsive">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Status</th>
                          <th>Approved By</th>
                          <th>Approved At</th>
                          <th>Verified By</th>
                          <th>Verified At</th>
                        </tr>
                      </thead>
                      <tbody>
                        {student.outpasses.map((op) => (
                          <tr key={op.id}>
                            <td><StatusStamp status={op.status} /></td>
                            <td>{op.approvedBy?.user?.name || op.approvedBy?.name || '-'}</td>
                            <td>{op.status === 'approved' ? new Date(op.updatedAt).toLocaleString() : '-'}</td>
                            <td>{op.verifiedBy?.name || '-'}</td>
                            <td>{op.verifiedAt ? new Date(op.verifiedAt).toLocaleString() : '-'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </Layout>
  );
};

export default Profile;

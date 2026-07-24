// import { useEffect, useState } from 'react';
// import { useNavigate, useParams } from 'react-router-dom';
// import Navbar from '../components/Navbar';
// import StatusStamp from '../components/StatusStamp';
// import api from '../services/api.js';

// const Profile = () => {
//   const [profile, setProfile] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState('');
//   const navigate = useNavigate();
//   const { studentId } = useParams();

//   useEffect(() => {
//     const fetchProfile = async () => {
//       try {
//         setLoading(true);
//         const url = studentId ? `/warden/students/${studentId}` : '/users/profile';
//         const { data } = await api.get(url);
//         setProfile(data);
//       } catch (err) {
//         setError(err.response?.data?.message || 'Could not fetch user profile');
//       } finally {
//         setLoading(false);
//       }
//     };
//     fetchProfile();
//   }, [studentId]);

//   return (
//     <>
//       <Navbar />
//       <div className="page">
//         <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
//           <button className="btn btn-ghost" onClick={() => navigate(-1)}>
//             ← Back
//           </button>
//           <h1 style={{ margin: 0 }}>User Profile</h1>
//         </div>

//         {loading ? (
//           <div className="card">
//             <p className="help-text">Loading profile details...</p>
//           </div>
//         ) : error ? (
//           <div className="card">
//             <p className="error-text">{error}</p>
//           </div>
//         ) : profile ? (
//           <div className="card">
//             <div className="profile-container" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
//               <div style={{ display: 'flex', gap: 24, borderBottom: '1px solid var(--line)', paddingBottom: 24 }}>
//                 <div style={{ textAlign: 'center', borderRight: '1px solid var(--line)', paddingRight: 24, minWidth: 150 }}>
//                   <div className="avatar-placeholder">
//                     {profile.name.charAt(0).toUpperCase()}
//                   </div>
//                   <h3 style={{ marginBottom: 4 }}>{profile.name}</h3>
//                   <span className="navbar role-tag" style={{ margin: '0 auto', display: 'inline-block', backgroundColor: 'var(--navy)', color: '#fff' }}>
//                     {profile.role}
//                   </span>
//                 </div>
//                 <div style={{ flex: 1 }}>
//                   <h3>Account Information</h3>
//                   <div className="profile-meta">
//                     <div className="profile-meta-item">
//                       <span className="profile-meta-label">Email</span>
//                       <span className="profile-meta-value">{profile.email}</span>
//                     </div>
//                     <div className="profile-meta-item">
//                       <span className="profile-meta-label">Phone</span>
//                       <span className="profile-meta-value">{profile.phone || 'Not provided'}</span>
//                     </div>

//                     {profile.role === 'student' && profile.student && (
//                       <>
//                         <div className="profile-meta-item">
//                           <span className="profile-meta-label">Registration Number</span>
//                           <span className="profile-meta-value mono">{profile.student.regNo}</span>
//                         </div>
//                         <div className="profile-meta-item">
//                           <span className="profile-meta-label">Branch</span>
//                           <span className="profile-meta-value">{profile.student.branch}</span>
//                         </div>
//                         <div className="profile-meta-item">
//                           <span className="profile-meta-label">Semester</span>
//                           <span className="profile-meta-value">{profile.student.semester}</span>
//                         </div>
//                         <div className="profile-meta-item">
//                           <span className="profile-meta-label">Current Room</span>
//                           <span className="profile-meta-value">
//                             {profile.student.currentRoom ? (
//                               <span className="mono">{profile.student.currentRoom.roomNumber}</span>
//                             ) : (
//                               'Not Allotted'
//                             )}
//                           </span>
//                         </div>
//                         <div className="profile-meta-item">
//                           <span className="profile-meta-label">Hostel</span>
//                           <span className="profile-meta-value">
//                             {profile.student.currentRoom?.hostel?.name || profile.student.currentRoom?.block || 'Not Allotted'}
//                           </span>
//                         </div>
//                       </>
//                     )}
//                   </div>
//                 </div>
//               </div>

//               {profile.role === 'student' && profile.student && (
//                 <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
//                   <div>
//                     <h3>Room Request History</h3>
//                     {!profile.student.roomRequests || profile.student.roomRequests.length === 0 ? (
//                       <p className="help-text">No room requests found.</p>
//                     ) : (
//                       <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
//                         {profile.student.roomRequests.map((req) => (
//                           <div key={req.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', border: '1px solid var(--line)', borderRadius: 'var(--radius)', background: 'var(--bg)' }}>
//                             <div>
//                               <strong>
//                                 {req.preferredHostel ? `Hostel: ${req.preferredHostel.name}` : (req.preferredBlock ? `Preferred Block: ${req.preferredBlock}` : 'No hostel preference')}
//                                 {req.preferredRoom && ` · Preferred Room: ${req.preferredRoom.roomNumber}`}
//                               </strong>
//                               <div className="help-text" style={{ fontSize: 12, marginTop: 4 }}>
//                                 Submitted on {new Date(req.createdAt).toLocaleDateString()}
//                                 {req.assignedRoom && <> · Assigned room: <span className="mono">{req.assignedRoom.roomNumber} ({req.assignedRoom.hostel?.name || 'Hostel'})</span></>}
//                               </div>
//                             </div>
//                             <StatusStamp status={req.status} />
//                           </div>
//                         ))}
//                       </div>
//                     )}
//                   </div>

//                   <div>
//                     <h3>Vacate Request History</h3>
//                     {!profile.student.vacateRequests || profile.student.vacateRequests.length === 0 ? (
//                       <p className="help-text">No vacate requests found.</p>
//                     ) : (
//                       <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
//                         {profile.student.vacateRequests.map((vr) => (
//                           <div key={vr.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', border: '1px solid var(--line)', borderRadius: 'var(--radius)', background: 'var(--bg)' }}>
//                             <div>
//                               <strong>Vacate Request #{vr.id}</strong>
//                               <div className="help-text" style={{ fontSize: 12, marginTop: 4 }}>
//                                 Submitted on {new Date(vr.createdAt).toLocaleDateString()}
//                                 {vr.remarks && <> · Remarks: {vr.remarks}</>}
//                               </div>
//                             </div>
//                             <StatusStamp status={vr.status} />
//                           </div>
//                         ))}
//                       </div>
//                     )}
//                   </div>

//                   <div>
//                     <h3>Outpass History</h3>
//                     {!profile.student.outpasses || profile.student.outpasses.length === 0 ? (
//                       <p className="help-text">No outpasses found.</p>
//                     ) : (
//                       <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
//                         {profile.student.outpasses.map((op) => (
//                           <div key={op.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', border: '1px solid var(--line)', borderRadius: 'var(--radius)', background: 'var(--bg)' }}>
//                             <div>
//                               <strong>{op.reason}</strong>
//                               <div className="help-text" style={{ fontSize: 12, marginTop: 4 }}>
//                                 {new Date(op.fromDate).toLocaleString()} → {new Date(op.toDate).toLocaleString()}
//                                 {op.destination && <> · Destination: {op.destination}</>}
//                               </div>
//                               {op.guardVerified && (
//                                 <div style={{ color: 'var(--stamp-green)', fontSize: 12, marginTop: 4 }}>
//                                   ✓ Verified at gate by {op.verifiedBy?.name || 'guard'} on {new Date(op.verifiedAt).toLocaleString()}
//                                 </div>
//                               )}
//                             </div>
//                             <StatusStamp status={op.status} />
//                           </div>
//                         ))}
//                       </div>
//                     )}
//                   </div>
//                 </div>
//               )}
//             </div>
//           </div>
//         ) : null}
//       </div>
//     </>
//   );
// };

// export default Profile;










import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import StatusStamp from '../components/StatusStamp';
import api from '../services/api.js';

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { studentId } = useParams();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const url = studentId ? `/warden/students/${studentId}` : '/users/profile';
        const { data } = await api.get(url);
        setProfile(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Could not fetch user profile');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [studentId]);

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
            <div className="profile-container" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div style={{ display: 'flex', gap: 24, borderBottom: '1px solid var(--line)', paddingBottom: 24 }}>
                <div style={{ textAlign: 'center', borderRight: '1px solid var(--line)', paddingRight: 24, minWidth: 150 }}>
                  <div className="avatar-placeholder">
                    {profile.name.charAt(0).toUpperCase()}
                  </div>
                  <h3 style={{ marginBottom: 4 }}>{profile.name}</h3>
                  <span className="mono" style={{ fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', padding: '3px 10px', borderRadius: 999, background: 'var(--navy)', color: '#fff', display: 'inline-block' }}>
                    {profile.role}
                  </span>
                </div>
                <div style={{ flex: 1 }}>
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
                              <span className="mono">{profile.student.currentRoom.roomNumber}</span>
                            ) : (
                              'Not Allotted'
                            )}
                          </span>
                        </div>
                        <div className="profile-meta-item">
                          <span className="profile-meta-label">Hostel</span>
                          <span className="profile-meta-value">
                            {profile.student.currentRoom?.hostel?.name || profile.student.currentRoom?.block || 'Not Allotted'}
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {profile.role === 'student' && profile.student && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
                  <div>
                    <h3>Room Request History</h3>
                    {!profile.student.roomRequests || profile.student.roomRequests.length === 0 ? (
                      <p className="help-text">No room requests found.</p>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
                        {profile.student.roomRequests.map((req) => (
                          <div key={req.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', border: '1px solid var(--line)', borderRadius: 'var(--radius-sm)', background: 'var(--bg)' }}>
                            <div>
                              <strong>
                                {req.preferredHostel ? `Hostel: ${req.preferredHostel.name}` : (req.preferredBlock ? `Preferred Block: ${req.preferredBlock}` : 'No hostel preference')}
                                {req.preferredRoom && ` · Preferred Room: ${req.preferredRoom.roomNumber}`}
                              </strong>
                              <div className="help-text" style={{ fontSize: 12, marginTop: 4 }}>
                                Submitted on {new Date(req.createdAt).toLocaleDateString()}
                                {req.assignedRoom && <> · Assigned room: <span className="mono">{req.assignedRoom.roomNumber} ({req.assignedRoom.hostel?.name || 'Hostel'})</span></>}
                              </div>
                            </div>
                            <StatusStamp status={req.status} />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <h3>Vacate Request History</h3>
                    {!profile.student.vacateRequests || profile.student.vacateRequests.length === 0 ? (
                      <p className="help-text">No vacate requests found.</p>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
                        {profile.student.vacateRequests.map((vr) => (
                          <div key={vr.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', border: '1px solid var(--line)', borderRadius: 'var(--radius-sm)', background: 'var(--bg)' }}>
                            <div>
                              <strong>Vacate Request #{vr.id}</strong>
                              <div className="help-text" style={{ fontSize: 12, marginTop: 4 }}>
                                Submitted on {new Date(vr.createdAt).toLocaleDateString()}
                                {vr.remarks && <> · Remarks: {vr.remarks}</>}
                              </div>
                            </div>
                            <StatusStamp status={vr.status} />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <h3>Outpass History</h3>
                    {!profile.student.outpasses || profile.student.outpasses.length === 0 ? (
                      <p className="help-text">No outpasses found.</p>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
                        {profile.student.outpasses.map((op) => (
                          <div key={op.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', border: '1px solid var(--line)', borderRadius: 'var(--radius-sm)', background: 'var(--bg)' }}>
                            <div>
                              <strong>{op.reason}</strong>
                              <div className="help-text" style={{ fontSize: 12, marginTop: 4 }}>
                                {new Date(op.fromDate).toLocaleString()} → {new Date(op.toDate).toLocaleString()}
                                {op.destination && <> · Destination: {op.destination}</>}
                              </div>
                              {op.guardVerified && (
                                <div style={{ color: 'var(--stamp-green)', fontSize: 12, marginTop: 4 }}>
                                  ✓ Verified at gate by {op.verifiedBy?.name || 'guard'} on {new Date(op.verifiedAt).toLocaleString()}
                                </div>
                              )}
                            </div>
                            <StatusStamp status={op.status} />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </>
  );
};

export default Profile;

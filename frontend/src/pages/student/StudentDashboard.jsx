// import { useEffect, useState } from 'react';
// import Navbar from '../../components/Navbar';
// import StatusStamp from '../../components/StatusStamp';
// import api from '../../services/api.js';

// const StudentDashboard = () => {
//   const [tab, setTab] = useState('room');

//   const [roomRequests, setRoomRequests] = useState([]);
//   const [vacateRequests, setVacateRequests] = useState([]);
//   const [outpasses, setOutpasses] = useState([]);
//   const [hostels, setHostels] = useState([]);
//   const [availableRooms, setAvailableRooms] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState('');

//   const [roomForm, setRoomForm] = useState({ preferredHostelId: '', preferredRoomId: '' });
//   const [outpassForm, setOutpassForm] = useState({ reason: '', destination: '', fromDate: '', toDate: '' });
//   const [submitting, setSubmitting] = useState(false);

//   const loadData = async () => {
//     setLoading(true);
//     setError('');
//     try {
//       const [roomRes, vacateRes, outpassRes, hostelsRes] = await Promise.all([
//         api.get('/student/room-request'),
//         api.get('/student/vacate-requests'),
//         api.get('/student/outpass'),
//         api.get('/student/hostels'),
//       ]);
//       setRoomRequests(roomRes.data);
//       setVacateRequests(vacateRes.data);
//       setOutpasses(outpassRes.data);
//       setHostels(hostelsRes.data);
//     } catch (err) {
//       setError(err.response?.data?.message || 'Could not load your requests');
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => { loadData(); }, []);

//   const handleHostelChange = async (hostelId) => {
//     setRoomForm({ preferredHostelId: hostelId, preferredRoomId: '' });
//     setAvailableRooms([]);
//     if (!hostelId) return;
//     try {
//       const { data } = await api.get(`/student/rooms-by-hostel?hostelId=${hostelId}`);
//       setAvailableRooms(data);
//     } catch (err) {
//       console.error('Could not fetch rooms for hostel', err);
//     }
//   };

//   const submitRoomRequest = async (e) => {
//     e.preventDefault();
//     if (!roomForm.preferredHostelId) {
//       setError('Please select a preferred hostel');
//       return;
//     }
//     setSubmitting(true);
//     setError('');
//     try {
//       await api.post('/student/room-request', {
//         preferredHostelId: Number(roomForm.preferredHostelId),
//         preferredRoomId: roomForm.preferredRoomId ? Number(roomForm.preferredRoomId) : null
//       });
//       setRoomForm({ preferredHostelId: '', preferredRoomId: '' });
//       setAvailableRooms([]);
//       await loadData();
//     } catch (err) {
//       setError(err.response?.data?.message || 'Could not submit room request');
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const submitVacateRequest = async () => {
//     setSubmitting(true);
//     setError('');
//     try {
//       await api.post('/student/vacate-request');
//       await loadData();
//     } catch (err) {
//       setError(err.response?.data?.message || 'Could not submit vacate request');
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const submitOutpass = async (e) => {
//     e.preventDefault();
//     setSubmitting(true);
//     setError('');
//     try {
//       await api.post('/student/outpass', outpassForm);
//       setOutpassForm({ reason: '', destination: '', fromDate: '', toDate: '' });
//       await loadData();
//     } catch (err) {
//       setError(err.response?.data?.message || 'Could not submit outpass request');
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const pendingVacate = vacateRequests.find((v) => v.status === 'pending');

//   return (
//     <>
//       <Navbar />
//       <div className="page">
//         <h1>Student Dashboard</h1>

//         <div className="tabs">
//           <div className={`tab ${tab === 'room' ? 'active' : ''}`} onClick={() => setTab('room')}>Room allotment</div>
//           <div className={`tab ${tab === 'vacate' ? 'active' : ''}`} onClick={() => setTab('vacate')}>Room vacate</div>
//           <div className={`tab ${tab === 'outpass' ? 'active' : ''}`} onClick={() => setTab('outpass')}>Outpass</div>
//         </div>

//         {error && <p className="error-text">{error}</p>}

//         {tab === 'room' && (
//           <>
//             <div className="card">
//               <h3>Request a room</h3>
//               <form onSubmit={submitRoomRequest}>
//                 <div className="field">
//                   <label htmlFor="preferredHostel">Preferred Hostel</label>
//                   <select
//                     id="preferredHostel"
//                     value={roomForm.preferredHostelId}
//                     onChange={(e) => handleHostelChange(e.target.value)}
//                     required
//                   >
//                     <option value="">Select Hostel...</option>
//                     {hostels.map((h) => (
//                       <option key={h.id} value={h.id}>{h.name}</option>
//                     ))}
//                   </select>
//                 </div>

//                 {roomForm.preferredHostelId && (
//                   <div className="field">
//                     <label htmlFor="preferredRoom">Preferred Room (Optional)</label>
//                     <select
//                       id="preferredRoom"
//                       value={roomForm.preferredRoomId}
//                       onChange={(e) => setRoomForm({ ...roomForm, preferredRoomId: e.target.value })}
//                     >
//                       <option value="">Any available room</option>
//                       {availableRooms.map((r) => (
//                         <option key={r.id} value={r.id}>
//                           Room {r.roomNumber} ({r.occupancy}/{r.capacity} occupied)
//                         </option>
//                       ))}
//                     </select>
//                   </div>
//                 )}

//                 <button className="btn btn-primary" disabled={submitting}>
//                   {submitting ? 'Submitting…' : 'Submit request'}
//                 </button>
//               </form>
//             </div>

//             <div className="card">
//               <h3>Your room requests</h3>
//               {loading ? (
//                 <p className="help-text">Loading…</p>
//               ) : roomRequests.length === 0 ? (
//                 <div className="empty-state">No room requests yet.</div>
//               ) : (
//                 roomRequests.map((r) => (
//                   <div className="request-row" key={r.id}>
//                     <div className="request-main">
//                       <div className="request-title">
//                         {r.preferredHostel ? `Hostel: ${r.preferredHostel.name}` : (r.preferredBlock ? `Block: ${r.preferredBlock}` : 'No hostel preference')}
//                         {r.preferredRoom && ` · Preferred Room: ${r.preferredRoom.roomNumber}`}
//                       </div>
//                       <div className="request-meta">
//                         Submitted {new Date(r.createdAt).toLocaleDateString()}
//                         {r.assignedRoom && <> · Assigned room <span className="mono">{r.assignedRoom.roomNumber} ({r.assignedRoom.hostel?.name || 'Hostel'})</span></>}
//                       </div>
//                     </div>
//                     <StatusStamp status={r.status} />
//                   </div>
//                 ))
//               )}
//             </div>
//           </>
//         )}

//         {tab === 'vacate' && (
//           <>
//             <div className="card">
//               <h3>Vacate Room Request</h3>
//               <p className="help-text" style={{ marginBottom: 14 }}>
//                 Submit a request to vacate your current room allocation. Once approved by the warden, your room assignment will be cleared.
//               </p>
//               <button
//                 className="btn btn-reject"
//                 disabled={submitting || !!pendingVacate}
//                 onClick={submitVacateRequest}
//               >
//                 {submitting ? 'Submitting…' : (pendingVacate ? 'Vacate Request Pending' : 'Submit Vacate Request')}
//               </button>
//             </div>

//             <div className="card">
//               <h3>Your vacate requests</h3>
//               {loading ? (
//                 <p className="help-text">Loading…</p>
//               ) : vacateRequests.length === 0 ? (
//                 <div className="empty-state">No vacate requests yet.</div>
//               ) : (
//                 vacateRequests.map((v) => (
//                   <div className="request-row" key={v.id}>
//                     <div className="request-main">
//                       <div className="request-title">Vacate Request #{v.id}</div>
//                       <div className="request-meta">
//                         Submitted on {new Date(v.createdAt).toLocaleDateString()}
//                         {v.remarks && <> · Remarks: {v.remarks}</>}
//                       </div>
//                     </div>
//                     <StatusStamp status={v.status} />
//                   </div>
//                 ))
//               )}
//             </div>
//           </>
//         )}

//         {tab === 'outpass' && (
//           <>
//             <div className="card">
//               <h3>Request an outpass</h3>
//               <form onSubmit={submitOutpass}>
//                 <div className="field">
//                   <label htmlFor="reason">Reason</label>
//                   <input
//                     id="reason" required
//                     value={outpassForm.reason}
//                     onChange={(e) => setOutpassForm({ ...outpassForm, reason: e.target.value })}
//                   />
//                 </div>
//                 <div className="field">
//                   <label htmlFor="destination">Destination (optional)</label>
//                   <input
//                     id="destination"
//                     value={outpassForm.destination}
//                     onChange={(e) => setOutpassForm({ ...outpassForm, destination: e.target.value })}
//                   />
//                 </div>
//                 <div className="field">
//                   <label htmlFor="fromDate">From</label>
//                   <input
//                     id="fromDate" type="datetime-local" required
//                     value={outpassForm.fromDate}
//                     onChange={(e) => setOutpassForm({ ...outpassForm, fromDate: e.target.value })}
//                   />
//                 </div>
//                 <div className="field">
//                   <label htmlFor="toDate">To</label>
//                   <input
//                     id="toDate" type="datetime-local" required
//                     value={outpassForm.toDate}
//                     onChange={(e) => setOutpassForm({ ...outpassForm, toDate: e.target.value })}
//                   />
//                 </div>
//                 <button className="btn btn-primary" disabled={submitting}>
//                   {submitting ? 'Submitting…' : 'Submit request'}
//                 </button>
//               </form>
//             </div>

//             <div className="card">
//               <h3>Your outpasses</h3>
//               {loading ? (
//                 <p className="help-text">Loading…</p>
//               ) : outpasses.length === 0 ? (
//                 <div className="empty-state">No outpass requests yet.</div>
//               ) : (
//                 outpasses.map((o) => (
//                   <div className="request-row" key={o.id}>
//                     <div className="request-main">
//                       <div className="request-title">{o.reason}</div>
//                       <div className="request-meta">
//                         {new Date(o.fromDate).toLocaleString()} → {new Date(o.toDate).toLocaleString()}
//                         {o.destination && <> · {o.destination}</>}
//                         {o.guardVerified && (
//                           <div style={{ color: 'var(--stamp-green)', marginTop: 4 }}>
//                             ✓ Verified at gate by {o.verifiedBy?.name || 'guard'} at {new Date(o.verifiedAt).toLocaleString()}
//                           </div>
//                         )}
//                       </div>
//                     </div>
//                     <StatusStamp status={o.status} />
//                   </div>
//                 ))
//               )}
//             </div>
//           </>
//         )}
//       </div>
//     </>
//   );
// };

// export default StudentDashboard;













import { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import StatusStamp from '../../components/StatusStamp';
import StatCard from '../../components/StatCard';
import api from '../../services/api.js';

const statsFor = (list) => ({
  total: list.length,
  pending: list.filter((x) => x.status === 'pending').length,
  approved: list.filter((x) => x.status === 'approved').length,
  rejected: list.filter((x) => x.status === 'rejected').length,
});

const StatRow = ({ list }) => {
  const s = statsFor(list);
  return (
    <div className="stat-row">
      <StatCard icon="📄" label="Total requests" value={s.total} tone="blue" />
      <StatCard icon="⏳" label="Pending" value={s.pending} tone="amber" />
      <StatCard icon="✅" label="Approved" value={s.approved} tone="green" />
      <StatCard icon="✕" label="Rejected" value={s.rejected} tone="red" />
    </div>
  );
};

const StudentDashboard = () => {
  const [tab, setTab] = useState('room');

  const [roomRequests, setRoomRequests] = useState([]);
  const [vacateRequests, setVacateRequests] = useState([]);
  const [outpasses, setOutpasses] = useState([]);
  const [hostels, setHostels] = useState([]);
  const [availableRooms, setAvailableRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [roomForm, setRoomForm] = useState({ preferredHostelId: '', preferredRoomId: '' });
  const [outpassForm, setOutpassForm] = useState({ reason: '', destination: '', fromDate: '', toDate: '' });
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [roomRes, vacateRes, outpassRes, hostelsRes] = await Promise.all([
        api.get('/student/room-request'),
        api.get('/student/vacate-requests'),
        api.get('/student/outpass'),
        api.get('/student/hostels'),
      ]);
      setRoomRequests(roomRes.data);
      setVacateRequests(vacateRes.data);
      setOutpasses(outpassRes.data);
      setHostels(hostelsRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load your requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleHostelChange = async (hostelId) => {
    setRoomForm({ preferredHostelId: hostelId, preferredRoomId: '' });
    setAvailableRooms([]);
    if (!hostelId) return;
    try {
      const { data } = await api.get(`/student/rooms-by-hostel?hostelId=${hostelId}`);
      setAvailableRooms(data);
    } catch (err) {
      console.error('Could not fetch rooms for hostel', err);
    }
  };

  const submitRoomRequest = async (e) => {
    e.preventDefault();
    if (!roomForm.preferredHostelId) {
      setError('Please select a preferred hostel');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await api.post('/student/room-request', {
        preferredHostelId: Number(roomForm.preferredHostelId),
        preferredRoomId: roomForm.preferredRoomId ? Number(roomForm.preferredRoomId) : null
      });
      setRoomForm({ preferredHostelId: '', preferredRoomId: '' });
      setAvailableRooms([]);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not submit room request');
    } finally {
      setSubmitting(false);
    }
  };

  const submitVacateRequest = async () => {
    setSubmitting(true);
    setError('');
    try {
      await api.post('/student/vacate-request');
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not submit vacate request');
    } finally {
      setSubmitting(false);
    }
  };

  const submitOutpass = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await api.post('/student/outpass', outpassForm);
      setOutpassForm({ reason: '', destination: '', fromDate: '', toDate: '' });
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not submit outpass request');
    } finally {
      setSubmitting(false);
    }
  };

  const pendingVacate = vacateRequests.find((v) => v.status === 'pending');

  return (
    <>
      <Navbar />
      <div className="page">
        <h1>Student Dashboard</h1>

        <div className="tabs">
          <div className={`tab ${tab === 'room' ? 'active' : ''}`} onClick={() => setTab('room')}>Room allotment</div>
          <div className={`tab ${tab === 'vacate' ? 'active' : ''}`} onClick={() => setTab('vacate')}>Room vacate</div>
          <div className={`tab ${tab === 'outpass' ? 'active' : ''}`} onClick={() => setTab('outpass')}>Outpass</div>
        </div>

        {error && <p className="error-text">{error}</p>}

        {tab === 'room' && (
          <>
            <StatRow list={roomRequests} />
            <div className="card">
              <h3>Request a room</h3>
              <form onSubmit={submitRoomRequest}>
                <div className="field">
                  <label htmlFor="preferredHostel">Preferred Hostel</label>
                  <select
                    id="preferredHostel"
                    value={roomForm.preferredHostelId}
                    onChange={(e) => handleHostelChange(e.target.value)}
                    required
                  >
                    <option value="">Select Hostel...</option>
                    {hostels.map((h) => (
                      <option key={h.id} value={h.id}>{h.name}</option>
                    ))}
                  </select>
                </div>

                {roomForm.preferredHostelId && (
                  <div className="field">
                    <label htmlFor="preferredRoom">Preferred Room (Optional)</label>
                    <select
                      id="preferredRoom"
                      value={roomForm.preferredRoomId}
                      onChange={(e) => setRoomForm({ ...roomForm, preferredRoomId: e.target.value })}
                    >
                      <option value="">Any available room</option>
                      {availableRooms.map((r) => (
                        <option key={r.id} value={r.id}>
                          Room {r.roomNumber} ({r.occupancy}/{r.capacity} occupied)
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <button className="btn btn-accent" disabled={submitting}>
                  {submitting ? 'Submitting…' : 'Submit request'}
                </button>
              </form>
            </div>

            <div className="card">
              <h3>Your room requests</h3>
              {loading ? (
                <p className="help-text">Loading…</p>
              ) : roomRequests.length === 0 ? (
                <div className="empty-state">No room requests yet.</div>
              ) : (
                roomRequests.map((r) => (
                  <div className="request-row" key={r.id}>
                    <div className="request-main">
                      <span className="avatar-circle">🏠</span>
                      <div>
                        <div className="request-title">
                          {r.preferredHostel ? `Hostel: ${r.preferredHostel.name}` : (r.preferredBlock ? `Block: ${r.preferredBlock}` : 'No hostel preference')}
                          {r.preferredRoom && ` · Preferred Room: ${r.preferredRoom.roomNumber}`}
                        </div>
                        <div className="request-meta">
                          Submitted {new Date(r.createdAt).toLocaleDateString()}
                          {r.assignedRoom && <> · Assigned room <span className="mono">{r.assignedRoom.roomNumber} ({r.assignedRoom.hostel?.name || 'Hostel'})</span></>}
                        </div>
                      </div>
                    </div>
                    <StatusStamp status={r.status} />
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {tab === 'vacate' && (
          <>
            <StatRow list={vacateRequests} />
            <div className="card">
              <h3>Vacate Room Request</h3>
              <p className="help-text" style={{ marginBottom: 14 }}>
                Submit a request to vacate your current room allocation. Once approved by the warden, your room assignment will be cleared.
              </p>
              <button
                className="btn btn-reject"
                disabled={submitting || !!pendingVacate}
                onClick={submitVacateRequest}
              >
                {submitting ? 'Submitting…' : (pendingVacate ? 'Vacate Request Pending' : 'Submit Vacate Request')}
              </button>
            </div>

            <div className="card">
              <h3>Your vacate requests</h3>
              {loading ? (
                <p className="help-text">Loading…</p>
              ) : vacateRequests.length === 0 ? (
                <div className="empty-state">No vacate requests yet.</div>
              ) : (
                vacateRequests.map((v) => (
                  <div className="request-row" key={v.id}>
                    <div className="request-main">
                      <span className="avatar-circle">📦</span>
                      <div>
                        <div className="request-title">Vacate Request #{v.id}</div>
                        <div className="request-meta">
                          Submitted on {new Date(v.createdAt).toLocaleDateString()}
                          {v.remarks && <> · Remarks: {v.remarks}</>}
                        </div>
                      </div>
                    </div>
                    <StatusStamp status={v.status} />
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {tab === 'outpass' && (
          <>
            <StatRow list={outpasses} />
            <div className="card">
              <h3>Request an outpass</h3>
              <form onSubmit={submitOutpass}>
                <div className="field">
                  <label htmlFor="reason">Reason</label>
                  <input
                    id="reason" required
                    value={outpassForm.reason}
                    onChange={(e) => setOutpassForm({ ...outpassForm, reason: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="destination">Destination (optional)</label>
                  <input
                    id="destination"
                    value={outpassForm.destination}
                    onChange={(e) => setOutpassForm({ ...outpassForm, destination: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="fromDate">From</label>
                  <input
                    id="fromDate" type="datetime-local" required
                    value={outpassForm.fromDate}
                    onChange={(e) => setOutpassForm({ ...outpassForm, fromDate: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="toDate">To</label>
                  <input
                    id="toDate" type="datetime-local" required
                    value={outpassForm.toDate}
                    onChange={(e) => setOutpassForm({ ...outpassForm, toDate: e.target.value })}
                  />
                </div>
                <button className="btn btn-accent" disabled={submitting}>
                  {submitting ? 'Submitting…' : 'Submit request'}
                </button>
              </form>
            </div>

            <div className="card">
              <h3>Your outpasses</h3>
              {loading ? (
                <p className="help-text">Loading…</p>
              ) : outpasses.length === 0 ? (
                <div className="empty-state">No outpass requests yet.</div>
              ) : (
                outpasses.map((o) => (
                  <div className="request-row" key={o.id}>
                    <div className="request-main">
                      <span className="avatar-circle">🎫</span>
                      <div>
                        <div className="request-title">{o.reason}</div>
                        <div className="request-meta">
                          {new Date(o.fromDate).toLocaleString()} → {new Date(o.toDate).toLocaleString()}
                          {o.destination && <> · {o.destination}</>}
                          {o.guardVerified && (
                            <div style={{ color: 'var(--stamp-green)', marginTop: 4 }}>
                              ✓ Verified at gate by {o.verifiedBy?.name || 'guard'} at {new Date(o.verifiedAt).toLocaleString()}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <StatusStamp status={o.status} />
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default StudentDashboard;

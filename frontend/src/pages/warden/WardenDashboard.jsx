// import { useEffect, useState } from 'react';
// import { Link } from 'react-router-dom';
// import Navbar from '../../components/Navbar';
// import StatusStamp from '../../components/StatusStamp';
// import api from '../../services/api.js';

// const WardenDashboard = () => {
//   const [tab, setTab] = useState('room');

//   const [roomRequests, setRoomRequests] = useState([]);
//   const [vacateRequests, setVacateRequests] = useState([]);
//   const [outpasses, setOutpasses] = useState([]);
//   const [rooms, setRooms] = useState([]);
//   const [hostelsList, setHostelsList] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState('');
//   const [actingOn, setActingOn] = useState(null); // id of the row currently submitting

//   // Filters state
//   const [statusFilter, setStatusFilter] = useState('All');
//   const [hostelFilter, setHostelFilter] = useState('All');

//   // Input states for room approval
//   const [roomNumberInput, setRoomNumberInput] = useState({});
//   const [hostelInput, setHostelInput] = useState({});

//   // Room occupancy state
//   const [occupancySearchRoom, setOccupancySearchRoom] = useState('');
//   const [occupancySearchName, setOccupancySearchName] = useState('');
//   const [occupancyData, setOccupancyData] = useState([]);
//   const [loadingOccupancy, setLoadingOccupancy] = useState(false);

//   // Management tab forms
//   const [newHostelName, setNewHostelName] = useState('');
//   const [newRoomHostelId, setNewRoomHostelId] = useState('');
//   const [newRoomNumber, setNewRoomNumber] = useState('');
//   const [newRoomCapacity, setNewRoomCapacity] = useState('2');
//   const [submittingMgmt, setSubmittingMgmt] = useState(false);

//   const loadData = async (status = statusFilter, hostel = hostelFilter) => {
//     setLoading(true);
//     setError('');
//     try {
//       const roomParams = {};
//       const outpassParams = {};
//       const vacateParams = {};

//       if (status !== 'All') {
//         roomParams.status = status.toLowerCase();
//         outpassParams.status = status.toLowerCase();
//         vacateParams.status = status.toLowerCase();
//       }
//       if (hostel !== 'All') {
//         roomParams.hostel = hostel;
//         outpassParams.hostel = hostel;
//       }

//       const [roomReqRes, vacateRes, outpassRes, roomsRes, hostelsRes] = await Promise.all([
//         api.get('/warden/room-requests', { params: roomParams }),
//         api.get('/warden/vacate-requests', { params: vacateParams }),
//         api.get('/warden/outpasses', { params: outpassParams }),
//         api.get('/warden/rooms'),
//         api.get('/warden/hostels'),
//       ]);
//       setRoomRequests(roomReqRes.data);
//       setVacateRequests(vacateRes.data);
//       setOutpasses(outpassRes.data);
//       setRooms(roomsRes.data);
//       setHostelsList(hostelsRes.data);
//     } catch (err) {
//       setError(err.response?.data?.message || 'Could not load requests');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const loadOccupancy = async (room = occupancySearchRoom, name = occupancySearchName) => {
//     setLoadingOccupancy(true);
//     try {
//       const params = {};
//       if (room.trim()) params.roomNumber = room.trim();
//       if (name.trim()) params.studentName = name.trim();
//       const res = await api.get('/warden/occupancy', { params });
//       setOccupancyData(res.data);
//     } catch (err) {
//       console.error(err);
//       setError('Could not load occupancy data');
//     } finally {
//       setLoadingOccupancy(false);
//     }
//   };

//   useEffect(() => {
//     loadData();
//   }, []);

//   useEffect(() => {
//     if (tab === 'occupancy') {
//       loadOccupancy(occupancySearchRoom, occupancySearchName);
//     }
//   }, [tab]);

//   const decideRoomRequest = async (id, action) => {
//     setActingOn(id);
//     setError('');
//     try {
//       const payload = { action };
//       if (action === 'approve') {
//         const roomNum = roomNumberInput[id];
//         const reqItem = roomRequests.find((req) => req.id === id);
//         const preferredHostelName = reqItem?.preferredHostel?.name || reqItem?.preferredBlock;
//         const hst = hostelInput[id] !== undefined ? hostelInput[id] : (preferredHostelName || (hostelsList[0]?.name || 'GH1'));

//         if (!roomNum || !roomNum.trim()) {
//           setError('Enter room number before approving');
//           setActingOn(null);
//           return;
//         }
//         payload.roomNumber = roomNum.trim();
//         payload.hostel = hst;
//       }
//       await api.patch(`/warden/room-requests/${id}`, payload);
//       await loadData(statusFilter, hostelFilter);
//     } catch (err) {
//       setError(err.response?.data?.message || 'Could not process request');
//     } finally {
//       setActingOn(null);
//     }
//   };

//   const decideVacateRequest = async (id, action) => {
//     setActingOn(id);
//     setError('');
//     try {
//       await api.patch(`/warden/vacate-requests/${id}`, { action });
//       await loadData(statusFilter, hostelFilter);
//     } catch (err) {
//       setError(err.response?.data?.message || 'Could not process vacate request');
//     } finally {
//       setActingOn(null);
//     }
//   };

//   const decideOutpass = async (id, action) => {
//     setActingOn(id);
//     setError('');
//     try {
//       await api.patch(`/warden/outpasses/${id}`, { action });
//       await loadData(statusFilter, hostelFilter);
//     } catch (err) {
//       setError(err.response?.data?.message || 'Could not process outpass');
//     } finally {
//       setActingOn(null);
//     }
//   };

//   const handleCreateHostel = async (e) => {
//     e.preventDefault();
//     if (!newHostelName.trim()) return;
//     setSubmittingMgmt(true);
//     setError('');
//     try {
//       await api.post('/warden/hostels', { name: newHostelName.trim() });
//       setNewHostelName('');
//       await loadData(statusFilter, hostelFilter);
//     } catch (err) {
//       setError(err.response?.data?.message || 'Could not create hostel');
//     } finally {
//       setSubmittingMgmt(false);
//     }
//   };

//   const handleCreateRoom = async (e) => {
//     e.preventDefault();
//     if (!newRoomHostelId || !newRoomNumber.trim() || !newRoomCapacity) return;
//     setSubmittingMgmt(true);
//     setError('');
//     try {
//       await api.post('/warden/rooms', {
//         hostelId: Number(newRoomHostelId),
//         roomNumber: newRoomNumber.trim(),
//         capacity: Number(newRoomCapacity)
//       });
//       setNewRoomNumber('');
//       await loadData(statusFilter, hostelFilter);
//     } catch (err) {
//       setError(err.response?.data?.message || 'Could not create room');
//     } finally {
//       setSubmittingMgmt(false);
//     }
//   };

//   const handleEmptyRoom = async (studentId) => {
//     if (!window.confirm('Are you sure you want to remove this student from their room allocation?')) return;
//     setError('');
//     try {
//       await api.post(`/warden/empty-room/${studentId}`);
//       await loadData(statusFilter, hostelFilter);
//     } catch (err) {
//       setError(err.response?.data?.message || 'Could not empty room');
//     }
//   };

//   const pendingRoomRequests = roomRequests.filter((r) => r.status === 'pending');
//   const pendingVacateRequests = vacateRequests.filter((v) => v.status === 'pending');
//   const pendingOutpasses = outpasses.filter((o) => o.status === 'pending');

//   return (
//     <>
//       <Navbar />
//       <div className="page">
//         <h1>Warden Dashboard</h1>

//         {/* Dashboard Filters */}
//         <div style={{ display: 'flex', gap: 16, marginBottom: 20, alignItems: 'center', flexWrap: 'wrap' }}>
//           <div className="field" style={{ marginBottom: 0, minWidth: 150 }}>
//             <label htmlFor="statusFilter" style={{ marginBottom: 4, fontWeight: 'bold' }}>Status Filter</label>
//             <select
//               id="statusFilter"
//               value={statusFilter}
//               onChange={(e) => {
//                 setStatusFilter(e.target.value);
//                 loadData(e.target.value, hostelFilter);
//               }}
//             >
//               <option value="All">All Statuses</option>
//               <option value="pending">Pending</option>
//               <option value="approved">Approved</option>
//               <option value="rejected">Rejected</option>
//             </select>
//           </div>
//           <div className="field" style={{ marginBottom: 0, minWidth: 150 }}>
//             <label htmlFor="hostelFilter" style={{ marginBottom: 4, fontWeight: 'bold' }}>Hostel Filter</label>
//             <select
//               id="hostelFilter"
//               value={hostelFilter}
//               onChange={(e) => {
//                 setHostelFilter(e.target.value);
//                 loadData(statusFilter, e.target.value);
//               }}
//             >
//               <option value="All">All Hostels</option>
//               {hostelsList.map((h) => (
//                 <option key={h.id} value={h.name}>{h.name}</option>
//               ))}
//             </select>
//           </div>
//         </div>

//         {/* Tab Selection */}
//         <div className="tabs">
//           <div className={`tab ${tab === 'room' ? 'active' : ''}`} onClick={() => setTab('room')}>
//             Room requests {pendingRoomRequests.length > 0 && `(${pendingRoomRequests.length})`}
//           </div>
//           <div className={`tab ${tab === 'vacate' ? 'active' : ''}`} onClick={() => setTab('vacate')}>
//             Vacate requests {pendingVacateRequests.length > 0 && `(${pendingVacateRequests.length})`}
//           </div>
//           <div className={`tab ${tab === 'outpass' ? 'active' : ''}`} onClick={() => setTab('outpass')}>
//             Outpasses {pendingOutpasses.length > 0 && `(${pendingOutpasses.length})`}
//           </div>
//           <div className={`tab ${tab === 'occupancy' ? 'active' : ''}`} onClick={() => setTab('occupancy')}>
//             Room occupancy
//           </div>
//           <div className={`tab ${tab === 'management' ? 'active' : ''}`} onClick={() => setTab('management')}>
//             Hostels & Rooms
//           </div>
//         </div>

//         {error && <p className="error-text">{error}</p>}

//         {tab === 'room' && (
//           <div className="card">
//             <h3>Room requests</h3>
//             {loading ? (
//               <p className="help-text">Loading…</p>
//             ) : roomRequests.length === 0 ? (
//               <div className="empty-state">No room requests found.</div>
//             ) : (
//               roomRequests.map((r) => (
//                 <div className="request-row" key={r.id}>
//                   <div className="request-main">
//                     <div className="request-title">
//                       <Link to={`/profile/${r.studentId}`} style={{ color: 'var(--navy)', textDecoration: 'underline', fontWeight: 'bold' }}>
//                         {r.student.user.name}
//                       </Link>{' '}
//                       <span className="mono help-text">{r.student.regNo}</span>
//                     </div>
//                     <div className="request-meta">
//                       {r.preferredHostel ? `Preferred hostel: ${r.preferredHostel.name}` : (r.preferredBlock ? `Preferred block: ${r.preferredBlock}` : 'No hostel preference')}
//                       {r.preferredRoom && ` · Preferred room: ${r.preferredRoom.roomNumber}`}
//                       {r.assignedRoom && <> · Assigned <span className="mono">{r.assignedRoom.roomNumber} ({r.assignedRoom.hostel?.name || r.assignedRoom.block || 'Hostel'})</span></>}
//                     </div>
//                   </div>

//                   {r.status === 'pending' ? (
//                     <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
//                       <input
//                         type="text"
//                         placeholder="Room No."
//                         style={{ width: '100px', padding: '6px', borderRadius: '4px', border: '1px solid var(--line)' }}
//                         value={roomNumberInput[r.id] !== undefined ? roomNumberInput[r.id] : (r.preferredRoom?.roomNumber || '')}
//                         onChange={(e) => setRoomNumberInput({ ...roomNumberInput, [r.id]: e.target.value })}
//                       />
//                       <select
//                         style={{ width: '110px', padding: '6px', borderRadius: '4px', border: '1px solid var(--line)' }}
//                         value={hostelInput[r.id] !== undefined ? hostelInput[r.id] : (r.preferredHostel?.name || r.preferredBlock || (hostelsList[0]?.name || ''))}
//                         onChange={(e) => setHostelInput({ ...hostelInput, [r.id]: e.target.value })}
//                       >
//                         {hostelsList.map((h) => (
//                           <option key={h.id} value={h.name}>{h.name}</option>
//                         ))}
//                       </select>
//                       <button
//                         className="btn btn-approve"
//                         disabled={actingOn === r.id}
//                         onClick={() => decideRoomRequest(r.id, 'approve')}
//                       >
//                         Approve
//                       </button>
//                       <button
//                         className="btn btn-reject"
//                         disabled={actingOn === r.id}
//                         onClick={() => decideRoomRequest(r.id, 'reject')}
//                       >
//                         Reject
//                       </button>
//                     </div>
//                   ) : (
//                     <StatusStamp status={r.status} />
//                   )}
//                 </div>
//               ))
//             )}
//           </div>
//         )}

//         {tab === 'vacate' && (
//           <div className="card">
//             <h3>Vacate requests</h3>
//             {loading ? (
//               <p className="help-text">Loading…</p>
//             ) : vacateRequests.length === 0 ? (
//               <div className="empty-state">No vacate requests found.</div>
//             ) : (
//               vacateRequests.map((v) => (
//                 <div className="request-row" key={v.id}>
//                   <div className="request-main">
//                     <div className="request-title">
//                       <Link to={`/profile/${v.studentId}`} style={{ color: 'var(--navy)', textDecoration: 'underline', fontWeight: 'bold' }}>
//                         {v.student.user.name}
//                       </Link>{' '}
//                       <span className="mono help-text">{v.student.regNo}</span>
//                     </div>
//                     <div className="request-meta">
//                       Current Room: <span className="mono">{v.student.currentRoom ? `${v.student.currentRoom.roomNumber} (${v.student.currentRoom.hostel?.name || 'Hostel'})` : 'None'}</span>
//                       {' · '}Submitted {new Date(v.createdAt).toLocaleDateString()}
//                     </div>
//                   </div>

//                   {v.status === 'pending' ? (
//                     <div style={{ display: 'flex', gap: 8 }}>
//                       <button
//                         className="btn btn-approve"
//                         disabled={actingOn === v.id}
//                         onClick={() => decideVacateRequest(v.id, 'approve')}
//                       >
//                         Approve
//                       </button>
//                       <button
//                         className="btn btn-reject"
//                         disabled={actingOn === v.id}
//                         onClick={() => decideVacateRequest(v.id, 'reject')}
//                       >
//                         Reject
//                       </button>
//                     </div>
//                   ) : (
//                     <StatusStamp status={v.status} />
//                   )}
//                 </div>
//               ))
//             )}
//           </div>
//         )}

//         {tab === 'outpass' && (
//           <div className="card">
//             <h3>Outpass requests</h3>
//             {loading ? (
//               <p className="help-text">Loading…</p>
//             ) : outpasses.length === 0 ? (
//               <div className="empty-state">No outpass requests found.</div>
//             ) : (
//               outpasses.map((o) => (
//                 <div className="request-row" key={o.id}>
//                   <div className="request-main">
//                     <div className="request-title">
//                       <Link to={`/profile/${o.studentId}`} style={{ color: 'var(--navy)', textDecoration: 'underline', fontWeight: 'bold' }}>
//                         {o.student.user.name}
//                       </Link>{' '}
//                       <span className="mono help-text">{o.student.regNo}</span>
//                     </div>
//                     <div className="request-meta">
//                       {o.reason} · {new Date(o.fromDate).toLocaleString()} → {new Date(o.toDate).toLocaleString()}
//                       {o.guardVerified && (
//                         <div style={{ color: 'var(--stamp-green)', marginTop: 4 }}>
//                           ✓ Verified at gate by {o.verifiedBy?.name || 'guard'} at {new Date(o.verifiedAt).toLocaleString()}
//                         </div>
//                       )}
//                     </div>
//                   </div>

//                   {o.status === 'pending' ? (
//                     <div style={{ display: 'flex', gap: 8 }}>
//                       <button className="btn btn-approve" disabled={actingOn === o.id} onClick={() => decideOutpass(o.id, 'approve')}>
//                         Approve
//                       </button>
//                       <button className="btn btn-reject" disabled={actingOn === o.id} onClick={() => decideOutpass(o.id, 'reject')}>
//                         Reject
//                       </button>
//                     </div>
//                   ) : (
//                     <StatusStamp status={o.status} />
//                   )}
//                 </div>
//               ))
//             )}
//           </div>
//         )}

//         {tab === 'occupancy' && (
//           <div className="card">
//             <h3>Room Occupancy</h3>

//             <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
//               <div className="field" style={{ flex: 1, marginBottom: 0 }}>
//                 <label htmlFor="searchRoom">Search by Room Number</label>
//                 <input
//                   id="searchRoom"
//                   type="text"
//                   placeholder="e.g. 101"
//                   value={occupancySearchRoom}
//                   onChange={(e) => {
//                     setOccupancySearchRoom(e.target.value);
//                     loadOccupancy(e.target.value, occupancySearchName);
//                   }}
//                 />
//               </div>
//               <div className="field" style={{ flex: 1, marginBottom: 0 }}>
//                 <label htmlFor="searchName">Search by Student Name</label>
//                 <input
//                   id="searchName"
//                   type="text"
//                   placeholder="e.g. John"
//                   value={occupancySearchName}
//                   onChange={(e) => {
//                     setOccupancySearchName(e.target.value);
//                     loadOccupancy(occupancySearchRoom, e.target.value);
//                   }}
//                 />
//               </div>
//             </div>

//             {loadingOccupancy ? (
//               <p className="help-text">Loading Occupancy...</p>
//             ) : occupancyData.length === 0 ? (
//               <div className="empty-state">No occupancy details found.</div>
//             ) : (
//               <div style={{ overflowX: 'auto' }}>
//                 <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 12 }}>
//                   <thead>
//                     <tr style={{ borderBottom: '2px solid var(--line)', textAlign: 'left' }}>
//                       <th style={{ padding: '10px 8px' }}>Room Number</th>
//                       <th style={{ padding: '10px 8px' }}>Hostel</th>
//                       <th style={{ padding: '10px 8px' }}>Student Name</th>
//                       <th style={{ padding: '10px 8px' }}>Registration Number</th>
//                       <th style={{ padding: '10px 8px' }}>Branch</th>
//                       <th style={{ padding: '10px 8px' }}>Semester</th>
//                       <th style={{ padding: '10px 8px' }}>Action</th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {occupancyData.map((occ, idx) => (
//                       <tr key={idx} style={{ borderBottom: '1px solid var(--line)' }}>
//                         <td style={{ padding: '10px 8px' }} className="mono">{occ.roomNumber}</td>
//                         <td style={{ padding: '10px 8px' }}>{occ.hostel}</td>
//                         <td style={{ padding: '10px 8px' }}>
//                           {occ.studentId ? (
//                             <Link to={`/profile/${occ.studentId}`} style={{ color: 'var(--navy)', textDecoration: 'underline', fontWeight: 500 }}>
//                               {occ.studentName}
//                             </Link>
//                           ) : (
//                             <span style={{ color: 'var(--ink-soft)', fontStyle: 'italic' }}>{occ.studentName}</span>
//                           )}
//                         </td>
//                         <td style={{ padding: '10px 8px' }} className="mono">{occ.regNo}</td>
//                         <td style={{ padding: '10px 8px' }}>{occ.branch}</td>
//                         <td style={{ padding: '10px 8px' }}>{occ.semester}</td>
//                         <td style={{ padding: '10px 8px' }}>
//                           {occ.studentId && (
//                             <button
//                               className="btn btn-ghost"
//                               style={{ padding: '4px 8px', fontSize: '12px', color: 'var(--stamp-red)' }}
//                               onClick={() => handleEmptyRoom(occ.studentId)}
//                             >
//                               Empty
//                             </button>
//                           )}
//                         </td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>
//             )}
//           </div>
//         )}

//         {tab === 'management' && (
//           <>
//             <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
//               <div className="card">
//                 <h3>Add New Hostel</h3>
//                 <form onSubmit={handleCreateHostel}>
//                   <div className="field">
//                     <label htmlFor="newHostelName">Hostel Name</label>
//                     <input
//                       id="newHostelName"
//                       type="text"
//                       placeholder="e.g. GH1"
//                       required
//                       value={newHostelName}
//                       onChange={(e) => setNewHostelName(e.target.value)}
//                     />
//                   </div>
//                   <button className="btn btn-primary" disabled={submittingMgmt}>
//                     {submittingMgmt ? 'Saving...' : 'Add Hostel'}
//                   </button>
//                 </form>
//               </div>

//               <div className="card">
//                 <h3>Add New Room</h3>
//                 <form onSubmit={handleCreateRoom}>
//                   <div className="field">
//                     <label htmlFor="newRoomHostelId">Select Hostel</label>
//                     <select
//                       id="newRoomHostelId"
//                       required
//                       value={newRoomHostelId}
//                       onChange={(e) => setNewRoomHostelId(e.target.value)}
//                     >
//                       <option value="">Choose Hostel...</option>
//                       {hostelsList.map((h) => (
//                         <option key={h.id} value={h.id}>{h.name}</option>
//                       ))}
//                     </select>
//                   </div>
//                   <div className="field">
//                     <label htmlFor="newRoomNumber">Room Number</label>
//                     <input
//                       id="newRoomNumber"
//                       type="text"
//                       placeholder="e.g. 101"
//                       required
//                       value={newRoomNumber}
//                       onChange={(e) => setNewRoomNumber(e.target.value)}
//                     />
//                   </div>
//                   <div className="field">
//                     <label htmlFor="newRoomCapacity">Capacity</label>
//                     <input
//                       id="newRoomCapacity"
//                       type="number"
//                       min="1"
//                       max="10"
//                       required
//                       value={newRoomCapacity}
//                       onChange={(e) => setNewRoomCapacity(e.target.value)}
//                     />
//                   </div>
//                   <button className="btn btn-primary" disabled={submittingMgmt}>
//                     {submittingMgmt ? 'Saving...' : 'Add Room'}
//                   </button>
//                 </form>
//               </div>
//             </div>

//             <div className="card">
//               <h3>Hostel & Room List</h3>
//               {hostelsList.length === 0 ? (
//                 <div className="empty-state">No hostels created yet.</div>
//               ) : (
//                 hostelsList.map((h) => (
//                   <div key={h.id} style={{ marginBottom: 24 }}>
//                     <h4 style={{ margin: '0 0 8px 0', color: 'var(--navy)', borderBottom: '1px solid var(--line)', paddingBottom: 6 }}>
//                       {h.name} ({h.rooms ? h.rooms.length : 0} Rooms)
//                     </h4>
//                     {!h.rooms || h.rooms.length === 0 ? (
//                       <p className="help-text">No rooms in this hostel.</p>
//                     ) : (
//                       <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12, marginTop: 8 }}>
//                         {h.rooms.map((rm) => (
//                           <div key={rm.id} style={{ border: '1px solid var(--line)', borderRadius: 'var(--radius)', padding: '10px 12px', background: 'var(--bg)' }}>
//                             <div style={{ fontWeight: 'bold', display: 'flex', justifyContent: 'space-between' }}>
//                               <span>Room {rm.roomNumber}</span>
//                               <span className="mono help-text" style={{ fontSize: 12 }}>
//                                 {rm.occupants ? rm.occupants.length : 0}/{rm.capacity}
//                               </span>
//                             </div>
//                             <div style={{ fontSize: 12, marginTop: 6, color: 'var(--ink-soft)' }}>
//                               {rm.occupants && rm.occupants.length > 0 ? (
//                                 rm.occupants.map((occ) => (
//                                   <div key={occ.userId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 }}>
//                                     <span>{occ.regNo}</span>
//                                     <button
//                                       className="btn btn-ghost"
//                                       style={{ padding: '2px 6px', fontSize: '11px', color: 'var(--stamp-red)' }}
//                                       onClick={() => handleEmptyRoom(occ.userId)}
//                                     >
//                                       Remove
//                                     </button>
//                                   </div>
//                                 ))
//                               ) : (
//                                 <span style={{ fontStyle: 'italic' }}>Empty</span>
//                               )}
//                             </div>
//                           </div>
//                         ))}
//                       </div>
//                     )}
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

// export default WardenDashboard;


















import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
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

const WardenDashboard = () => {
  const [tab, setTab] = useState('room');

  const [roomRequests, setRoomRequests] = useState([]);
  const [vacateRequests, setVacateRequests] = useState([]);
  const [outpasses, setOutpasses] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [hostelsList, setHostelsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actingOn, setActingOn] = useState(null); // id of the row currently submitting

  // Filters state
  const [statusFilter, setStatusFilter] = useState('All');
  const [hostelFilter, setHostelFilter] = useState('All');

  // Input states for room approval
  const [roomNumberInput, setRoomNumberInput] = useState({});
  const [hostelInput, setHostelInput] = useState({});

  // Room occupancy state
  const [occupancySearchRoom, setOccupancySearchRoom] = useState('');
  const [occupancySearchName, setOccupancySearchName] = useState('');
  const [occupancyData, setOccupancyData] = useState([]);
  const [loadingOccupancy, setLoadingOccupancy] = useState(false);

  // Management tab forms
  const [newHostelName, setNewHostelName] = useState('');
  const [newRoomHostelId, setNewRoomHostelId] = useState('');
  const [newRoomNumber, setNewRoomNumber] = useState('');
  const [newRoomCapacity, setNewRoomCapacity] = useState('2');
  const [submittingMgmt, setSubmittingMgmt] = useState(false);

  const loadData = async (status = statusFilter, hostel = hostelFilter) => {
    setLoading(true);
    setError('');
    try {
      const roomParams = {};
      const outpassParams = {};
      const vacateParams = {};

      if (status !== 'All') {
        roomParams.status = status.toLowerCase();
        outpassParams.status = status.toLowerCase();
        vacateParams.status = status.toLowerCase();
      }
      if (hostel !== 'All') {
        roomParams.hostel = hostel;
        outpassParams.hostel = hostel;
      }

      const [roomReqRes, vacateRes, outpassRes, roomsRes, hostelsRes] = await Promise.all([
        api.get('/warden/room-requests', { params: roomParams }),
        api.get('/warden/vacate-requests', { params: vacateParams }),
        api.get('/warden/outpasses', { params: outpassParams }),
        api.get('/warden/rooms'),
        api.get('/warden/hostels'),
      ]);
      setRoomRequests(roomReqRes.data);
      setVacateRequests(vacateRes.data);
      setOutpasses(outpassRes.data);
      setRooms(roomsRes.data);
      setHostelsList(hostelsRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load requests');
    } finally {
      setLoading(false);
    }
  };

  const loadOccupancy = async (room = occupancySearchRoom, name = occupancySearchName) => {
    setLoadingOccupancy(true);
    try {
      const params = {};
      if (room.trim()) params.roomNumber = room.trim();
      if (name.trim()) params.studentName = name.trim();
      const res = await api.get('/warden/occupancy', { params });
      setOccupancyData(res.data);
    } catch (err) {
      console.error(err);
      setError('Could not load occupancy data');
    } finally {
      setLoadingOccupancy(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (tab === 'occupancy') {
      loadOccupancy(occupancySearchRoom, occupancySearchName);
    }
  }, [tab]);

  const decideRoomRequest = async (id, action) => {
    setActingOn(id);
    setError('');
    try {
      const payload = { action };
      if (action === 'approve') {
        const roomNum = roomNumberInput[id];
        const reqItem = roomRequests.find((req) => req.id === id);
        const preferredHostelName = reqItem?.preferredHostel?.name || reqItem?.preferredBlock;
        const hst = hostelInput[id] !== undefined ? hostelInput[id] : (preferredHostelName || (hostelsList[0]?.name || 'GH1'));

        if (!roomNum || !roomNum.trim()) {
          setError('Enter room number before approving');
          setActingOn(null);
          return;
        }
        payload.roomNumber = roomNum.trim();
        payload.hostel = hst;
      }
      await api.patch(`/warden/room-requests/${id}`, payload);
      await loadData(statusFilter, hostelFilter);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not process request');
    } finally {
      setActingOn(null);
    }
  };

  const decideVacateRequest = async (id, action) => {
    setActingOn(id);
    setError('');
    try {
      await api.patch(`/warden/vacate-requests/${id}`, { action });
      await loadData(statusFilter, hostelFilter);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not process vacate request');
    } finally {
      setActingOn(null);
    }
  };

  const decideOutpass = async (id, action) => {
    setActingOn(id);
    setError('');
    try {
      await api.patch(`/warden/outpasses/${id}`, { action });
      await loadData(statusFilter, hostelFilter);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not process outpass');
    } finally {
      setActingOn(null);
    }
  };

  const handleCreateHostel = async (e) => {
    e.preventDefault();
    if (!newHostelName.trim()) return;
    setSubmittingMgmt(true);
    setError('');
    try {
      await api.post('/warden/hostels', { name: newHostelName.trim() });
      setNewHostelName('');
      await loadData(statusFilter, hostelFilter);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create hostel');
    } finally {
      setSubmittingMgmt(false);
    }
  };

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    if (!newRoomHostelId || !newRoomNumber.trim() || !newRoomCapacity) return;
    setSubmittingMgmt(true);
    setError('');
    try {
      await api.post('/warden/rooms', {
        hostelId: Number(newRoomHostelId),
        roomNumber: newRoomNumber.trim(),
        capacity: Number(newRoomCapacity)
      });
      setNewRoomNumber('');
      await loadData(statusFilter, hostelFilter);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create room');
    } finally {
      setSubmittingMgmt(false);
    }
  };

  const handleEmptyRoom = async (studentId) => {
    if (!window.confirm('Are you sure you want to remove this student from their room allocation?')) return;
    setError('');
    try {
      await api.post(`/warden/empty-room/${studentId}`);
      await loadData(statusFilter, hostelFilter);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not empty room');
    }
  };

  const pendingRoomRequests = roomRequests.filter((r) => r.status === 'pending');
  const pendingVacateRequests = vacateRequests.filter((v) => v.status === 'pending');
  const pendingOutpasses = outpasses.filter((o) => o.status === 'pending');
  const totalRoomCount = rooms.length;
  const totalOccupied = rooms.reduce((sum, r) => sum + (r.occupants ? r.occupants.length : 0), 0);

  return (
    <>
      <Navbar />
      <div className="page">
        <h1>Warden Dashboard</h1>

        <div className="stat-row">
          <StatCard icon="🛏️" label="Total rooms" value={totalRoomCount} tone="blue" sub={`${totalOccupied} occupied`} />
          <StatCard icon="📥" label="Pending room requests" value={pendingRoomRequests.length} tone="amber" />
          <StatCard icon="🚪" label="Pending vacate requests" value={pendingVacateRequests.length} tone="purple" />
          <StatCard icon="🎫" label="Pending outpasses" value={pendingOutpasses.length} tone="red" />
        </div>

        {/* Dashboard Filters */}
        <div style={{ display: 'flex', gap: 16, marginBottom: 20, alignItems: 'center', flexWrap: 'wrap' }}>
          <div className="field" style={{ marginBottom: 0, minWidth: 150 }}>
            <label htmlFor="statusFilter" style={{ marginBottom: 4, fontWeight: 'bold' }}>Status Filter</label>
            <select
              id="statusFilter"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                loadData(e.target.value, hostelFilter);
              }}
            >
              <option value="All">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
          <div className="field" style={{ marginBottom: 0, minWidth: 150 }}>
            <label htmlFor="hostelFilter" style={{ marginBottom: 4, fontWeight: 'bold' }}>Hostel Filter</label>
            <select
              id="hostelFilter"
              value={hostelFilter}
              onChange={(e) => {
                setHostelFilter(e.target.value);
                loadData(statusFilter, e.target.value);
              }}
            >
              <option value="All">All Hostels</option>
              {hostelsList.map((h) => (
                <option key={h.id} value={h.name}>{h.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="tabs">
          <div className={`tab ${tab === 'room' ? 'active' : ''}`} onClick={() => setTab('room')}>
            Room requests {pendingRoomRequests.length > 0 && `(${pendingRoomRequests.length})`}
          </div>
          <div className={`tab ${tab === 'vacate' ? 'active' : ''}`} onClick={() => setTab('vacate')}>
            Vacate requests {pendingVacateRequests.length > 0 && `(${pendingVacateRequests.length})`}
          </div>
          <div className={`tab ${tab === 'outpass' ? 'active' : ''}`} onClick={() => setTab('outpass')}>
            Outpasses {pendingOutpasses.length > 0 && `(${pendingOutpasses.length})`}
          </div>
          <div className={`tab ${tab === 'occupancy' ? 'active' : ''}`} onClick={() => setTab('occupancy')}>
            Room occupancy
          </div>
          <div className={`tab ${tab === 'management' ? 'active' : ''}`} onClick={() => setTab('management')}>
            Hostels & Rooms
          </div>
        </div>

        {error && <p className="error-text">{error}</p>}

        {tab === 'room' && (
          <>
            <StatRow list={roomRequests} />
            <div className="card">
              <h3>Room requests</h3>
              {loading ? (
                <p className="help-text">Loading…</p>
              ) : roomRequests.length === 0 ? (
                <div className="empty-state">No room requests found.</div>
              ) : (
                roomRequests.map((r) => (
                  <div className="request-row" key={r.id}>
                    <div className="request-main">
                      <span className="avatar-circle">{r.student.user.name.charAt(0).toUpperCase()}</span>
                      <div>
                        <div className="request-title">
                          <Link to={`/profile/${r.studentId}`} style={{ color: 'var(--navy)', textDecoration: 'underline', fontWeight: 'bold' }}>
                            {r.student.user.name}
                          </Link>{' '}
                          <span className="mono help-text">{r.student.regNo}</span>
                        </div>
                        <div className="request-meta">
                          {r.preferredHostel ? `Preferred hostel: ${r.preferredHostel.name}` : (r.preferredBlock ? `Preferred block: ${r.preferredBlock}` : 'No hostel preference')}
                          {r.preferredRoom && ` · Preferred room: ${r.preferredRoom.roomNumber}`}
                          {r.assignedRoom && <> · Assigned <span className="mono">{r.assignedRoom.roomNumber} ({r.assignedRoom.hostel?.name || r.assignedRoom.block || 'Hostel'})</span></>}
                        </div>
                      </div>
                    </div>

                    {r.status === 'pending' ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <input
                          type="text"
                          placeholder="Room No."
                          style={{ width: '100px', padding: '8px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--line)' }}
                          value={roomNumberInput[r.id] !== undefined ? roomNumberInput[r.id] : (r.preferredRoom?.roomNumber || '')}
                          onChange={(e) => setRoomNumberInput({ ...roomNumberInput, [r.id]: e.target.value })}
                        />
                        <select
                          style={{ width: '110px', padding: '8px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--line)' }}
                          value={hostelInput[r.id] !== undefined ? hostelInput[r.id] : (r.preferredHostel?.name || r.preferredBlock || (hostelsList[0]?.name || ''))}
                          onChange={(e) => setHostelInput({ ...hostelInput, [r.id]: e.target.value })}
                        >
                          {hostelsList.map((h) => (
                            <option key={h.id} value={h.name}>{h.name}</option>
                          ))}
                        </select>
                        <button
                          className="btn btn-approve"
                          disabled={actingOn === r.id}
                          onClick={() => decideRoomRequest(r.id, 'approve')}
                        >
                          Approve
                        </button>
                        <button
                          className="btn btn-reject"
                          disabled={actingOn === r.id}
                          onClick={() => decideRoomRequest(r.id, 'reject')}
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <StatusStamp status={r.status} />
                    )}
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
              <h3>Vacate requests</h3>
              {loading ? (
                <p className="help-text">Loading…</p>
              ) : vacateRequests.length === 0 ? (
                <div className="empty-state">No vacate requests found.</div>
              ) : (
                vacateRequests.map((v) => (
                  <div className="request-row" key={v.id}>
                    <div className="request-main">
                      <span className="avatar-circle">{v.student.user.name.charAt(0).toUpperCase()}</span>
                      <div>
                        <div className="request-title">
                          <Link to={`/profile/${v.studentId}`} style={{ color: 'var(--navy)', textDecoration: 'underline', fontWeight: 'bold' }}>
                            {v.student.user.name}
                          </Link>{' '}
                          <span className="mono help-text">{v.student.regNo}</span>
                        </div>
                        <div className="request-meta">
                          Current Room: <span className="mono">{v.student.currentRoom ? `${v.student.currentRoom.roomNumber} (${v.student.currentRoom.hostel?.name || 'Hostel'})` : 'None'}</span>
                          {' · '}Submitted {new Date(v.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>

                    {v.status === 'pending' ? (
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          className="btn btn-approve"
                          disabled={actingOn === v.id}
                          onClick={() => decideVacateRequest(v.id, 'approve')}
                        >
                          Approve
                        </button>
                        <button
                          className="btn btn-reject"
                          disabled={actingOn === v.id}
                          onClick={() => decideVacateRequest(v.id, 'reject')}
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <StatusStamp status={v.status} />
                    )}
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
              <h3>Outpass requests</h3>
              {loading ? (
                <p className="help-text">Loading…</p>
              ) : outpasses.length === 0 ? (
                <div className="empty-state">No outpass requests found.</div>
              ) : (
                outpasses.map((o) => (
                  <div className="request-row" key={o.id}>
                    <div className="request-main">
                      <span className="avatar-circle">{o.student.user.name.charAt(0).toUpperCase()}</span>
                      <div>
                        <div className="request-title">
                          <Link to={`/profile/${o.studentId}`} style={{ color: 'var(--navy)', textDecoration: 'underline', fontWeight: 'bold' }}>
                            {o.student.user.name}
                          </Link>{' '}
                          <span className="mono help-text">{o.student.regNo}</span>
                        </div>
                        <div className="request-meta">
                          {o.reason} · {new Date(o.fromDate).toLocaleString()} → {new Date(o.toDate).toLocaleString()}
                          {o.guardVerified && (
                            <div style={{ color: 'var(--stamp-green)', marginTop: 4 }}>
                              ✓ Verified at gate by {o.verifiedBy?.name || 'guard'} at {new Date(o.verifiedAt).toLocaleString()}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {o.status === 'pending' ? (
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="btn btn-approve" disabled={actingOn === o.id} onClick={() => decideOutpass(o.id, 'approve')}>
                          Approve
                        </button>
                        <button className="btn btn-reject" disabled={actingOn === o.id} onClick={() => decideOutpass(o.id, 'reject')}>
                          Reject
                        </button>
                      </div>
                    ) : (
                      <StatusStamp status={o.status} />
                    )}
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {tab === 'occupancy' && (
          <div className="card">
            <h3>Room Occupancy</h3>

            <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
              <div className="field" style={{ flex: 1, marginBottom: 0 }}>
                <label htmlFor="searchRoom">Search by Room Number</label>
                <input
                  id="searchRoom"
                  type="text"
                  placeholder="e.g. 101"
                  value={occupancySearchRoom}
                  onChange={(e) => {
                    setOccupancySearchRoom(e.target.value);
                    loadOccupancy(e.target.value, occupancySearchName);
                  }}
                />
              </div>
              <div className="field" style={{ flex: 1, marginBottom: 0 }}>
                <label htmlFor="searchName">Search by Student Name</label>
                <input
                  id="searchName"
                  type="text"
                  placeholder="e.g. John"
                  value={occupancySearchName}
                  onChange={(e) => {
                    setOccupancySearchName(e.target.value);
                    loadOccupancy(occupancySearchRoom, e.target.value);
                  }}
                />
              </div>
            </div>

            {loadingOccupancy ? (
              <p className="help-text">Loading Occupancy...</p>
            ) : occupancyData.length === 0 ? (
              <div className="empty-state">No occupancy details found.</div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table>
                  <thead>
                    <tr>
                      <th>Room Number</th>
                      <th>Hostel</th>
                      <th>Student Name</th>
                      <th>Registration Number</th>
                      <th>Branch</th>
                      <th>Semester</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {occupancyData.map((occ, idx) => (
                      <tr key={idx}>
                        <td className="mono">{occ.roomNumber}</td>
                        <td>{occ.hostel}</td>
                        <td>
                          {occ.studentId ? (
                            <Link to={`/profile/${occ.studentId}`} style={{ color: 'var(--navy)', textDecoration: 'underline', fontWeight: 500 }}>
                              {occ.studentName}
                            </Link>
                          ) : (
                            <span style={{ color: 'var(--ink-soft)', fontStyle: 'italic' }}>{occ.studentName}</span>
                          )}
                        </td>
                        <td className="mono">{occ.regNo}</td>
                        <td>{occ.branch}</td>
                        <td>{occ.semester}</td>
                        <td>
                          {occ.studentId && (
                            <button
                              className="btn btn-ghost"
                              style={{ padding: '4px 8px', fontSize: '12px', color: 'var(--stamp-red)' }}
                              onClick={() => handleEmptyRoom(occ.studentId)}
                            >
                              Empty
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'management' && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
              <div className="card">
                <h3>Add New Hostel</h3>
                <form onSubmit={handleCreateHostel}>
                  <div className="field">
                    <label htmlFor="newHostelName">Hostel Name</label>
                    <input
                      id="newHostelName"
                      type="text"
                      placeholder="e.g. GH1"
                      required
                      value={newHostelName}
                      onChange={(e) => setNewHostelName(e.target.value)}
                    />
                  </div>
                  <button className="btn btn-accent" disabled={submittingMgmt}>
                    {submittingMgmt ? 'Saving...' : 'Add Hostel'}
                  </button>
                </form>
              </div>

              <div className="card">
                <h3>Add New Room</h3>
                <form onSubmit={handleCreateRoom}>
                  <div className="field">
                    <label htmlFor="newRoomHostelId">Select Hostel</label>
                    <select
                      id="newRoomHostelId"
                      required
                      value={newRoomHostelId}
                      onChange={(e) => setNewRoomHostelId(e.target.value)}
                    >
                      <option value="">Choose Hostel...</option>
                      {hostelsList.map((h) => (
                        <option key={h.id} value={h.id}>{h.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="newRoomNumber">Room Number</label>
                    <input
                      id="newRoomNumber"
                      type="text"
                      placeholder="e.g. 101"
                      required
                      value={newRoomNumber}
                      onChange={(e) => setNewRoomNumber(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="newRoomCapacity">Capacity</label>
                    <input
                      id="newRoomCapacity"
                      type="number"
                      min="1"
                      max="10"
                      required
                      value={newRoomCapacity}
                      onChange={(e) => setNewRoomCapacity(e.target.value)}
                    />
                  </div>
                  <button className="btn btn-accent" disabled={submittingMgmt}>
                    {submittingMgmt ? 'Saving...' : 'Add Room'}
                  </button>
                </form>
              </div>
            </div>

            <div className="card">
              <h3>Hostel & Room List</h3>
              {hostelsList.length === 0 ? (
                <div className="empty-state">No hostels created yet.</div>
              ) : (
                hostelsList.map((h) => (
                  <div key={h.id} style={{ marginBottom: 24 }}>
                    <h4 style={{ margin: '0 0 8px 0', color: 'var(--navy)', borderBottom: '1px solid var(--line)', paddingBottom: 6 }}>
                      {h.name} ({h.rooms ? h.rooms.length : 0} Rooms)
                    </h4>
                    {!h.rooms || h.rooms.length === 0 ? (
                      <p className="help-text">No rooms in this hostel.</p>
                    ) : (
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12, marginTop: 8 }}>
                        {h.rooms.map((rm) => (
                          <div key={rm.id} style={{ border: '1px solid var(--line)', borderRadius: 'var(--radius-sm)', padding: '10px 12px', background: 'var(--bg)' }}>
                            <div style={{ fontWeight: 'bold', display: 'flex', justifyContent: 'space-between' }}>
                              <span>Room {rm.roomNumber}</span>
                              <span className="mono help-text" style={{ fontSize: 12 }}>
                                {rm.occupants ? rm.occupants.length : 0}/{rm.capacity}
                              </span>
                            </div>
                            <div style={{ fontSize: 12, marginTop: 6, color: 'var(--ink-soft)' }}>
                              {rm.occupants && rm.occupants.length > 0 ? (
                                rm.occupants.map((occ) => (
                                  <div key={occ.userId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 }}>
                                    <span>{occ.regNo}</span>
                                    <button
                                      className="btn btn-ghost"
                                      style={{ padding: '2px 6px', fontSize: '11px', color: 'var(--stamp-red)' }}
                                      onClick={() => handleEmptyRoom(occ.userId)}
                                    >
                                      Remove
                                    </button>
                                  </div>
                                ))
                              ) : (
                                <span style={{ fontStyle: 'italic' }}>Empty</span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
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

export default WardenDashboard;

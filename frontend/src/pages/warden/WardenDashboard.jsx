import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import StatusStamp from '../../components/StatusStamp';
import api from '../../services/api.js';

const WardenDashboard = () => {
  const [tab, setTab] = useState('room');

  const [roomRequests, setRoomRequests] = useState([]);
  const [outpasses, setOutpasses] = useState([]);
  const [rooms, setRooms] = useState([]);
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

  const loadData = async (status = statusFilter, hostel = hostelFilter) => {
    setLoading(true);
    setError('');
    try {
      const roomParams = {};
      const outpassParams = {};

      if (status !== 'All') {
        roomParams.status = status.toLowerCase();
        outpassParams.status = status.toLowerCase();
      }
      if (hostel !== 'All') {
        roomParams.hostel = hostel;
        outpassParams.hostel = hostel;
      }

      const [roomReqRes, outpassRes, roomsRes] = await Promise.all([
        api.get('/warden/room-requests', { params: roomParams }),
        api.get('/warden/outpasses', { params: outpassParams }),
        api.get('/warden/rooms'),
      ]);
      setRoomRequests(roomReqRes.data);
      setOutpasses(outpassRes.data);
      setRooms(roomsRes.data);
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
        const preferredHostel = reqItem?.preferredBlock;
        const hst = hostelInput[id] !== undefined ? hostelInput[id] : (['GH1', 'GH2', 'GH3'].includes(preferredHostel) ? preferredHostel : 'GH1');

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

  const pendingRoomRequests = roomRequests.filter((r) => r.status === 'pending');
  const pendingOutpasses = outpasses.filter((o) => o.status === 'pending');

  return (
    <>
      <Navbar />
      <div className="page">
        <h1>Warden Dashboard</h1>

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
              <option value="GH1">GH1</option>
              <option value="GH2">GH2</option>
              <option value="GH3">GH3</option>
            </select>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="tabs">
          <div className={`tab ${tab === 'room' ? 'active' : ''}`} onClick={() => setTab('room')}>
            Room requests {pendingRoomRequests.length > 0 && `(${pendingRoomRequests.length})`}
          </div>
          <div className={`tab ${tab === 'outpass' ? 'active' : ''}`} onClick={() => setTab('outpass')}>
            Outpasses {pendingOutpasses.length > 0 && `(${pendingOutpasses.length})`}
          </div>
          <div className={`tab ${tab === 'occupancy' ? 'active' : ''}`} onClick={() => setTab('occupancy')}>
            Room occupancy
          </div>
        </div>

        {error && <p className="error-text">{error}</p>}

        {tab === 'room' && (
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
                    <div className="request-title">
                      <Link to={`/profile/${r.studentId}`} style={{ color: 'var(--navy)', textDecoration: 'underline', fontWeight: 'bold' }}>
                        {r.student.user.name}
                      </Link>{' '}
                      <span className="mono help-text">{r.student.regNo}</span>
                    </div>
                    <div className="request-meta">
                      {r.preferredBlock ? `Preferred block: ${r.preferredBlock}` : 'No block preference'}
                      {r.assignedRoom && <> · Assigned <span className="mono">{r.assignedRoom.roomNumber} ({r.assignedRoom.block || 'No block'})</span></>}
                    </div>
                  </div>

                  {r.status === 'pending' ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <input
                        type="text"
                        placeholder="Room No."
                        style={{ width: '100px', padding: '6px', borderRadius: '4px', border: '1px solid var(--line)' }}
                        value={roomNumberInput[r.id] || ''}
                        onChange={(e) => setRoomNumberInput({ ...roomNumberInput, [r.id]: e.target.value })}
                      />
                      <select
                        style={{ width: '90px', padding: '6px', borderRadius: '4px', border: '1px solid var(--line)' }}
                        value={hostelInput[r.id] !== undefined ? hostelInput[r.id] : (['GH1', 'GH2', 'GH3'].includes(r.preferredBlock) ? r.preferredBlock : 'GH1')}
                        onChange={(e) => setHostelInput({ ...hostelInput, [r.id]: e.target.value })}
                      >
                        <option value="GH1">GH1</option>
                        <option value="GH2">GH2</option>
                        <option value="GH3">GH3</option>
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
        )}

        {tab === 'outpass' && (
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
                <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 12 }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid var(--line)', textAlign: 'left' }}>
                      <th style={{ padding: '10px 8px' }}>Room Number</th>
                      <th style={{ padding: '10px 8px' }}>Hostel</th>
                      <th style={{ padding: '10px 8px' }}>Student Name</th>
                      <th style={{ padding: '10px 8px' }}>Registration Number</th>
                      <th style={{ padding: '10px 8px' }}>Branch</th>
                      <th style={{ padding: '10px 8px' }}>Semester</th>
                    </tr>
                  </thead>
                  <tbody>
                    {occupancyData.map((occ, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid var(--line)' }}>
                        <td style={{ padding: '10px 8px' }} className="mono">{occ.roomNumber}</td>
                        <td style={{ padding: '10px 8px' }}>{occ.hostel}</td>
                        <td style={{ padding: '10px 8px' }}>
                          {occ.studentId ? (
                            <Link to={`/profile/${occ.studentId}`} style={{ color: 'var(--navy)', textDecoration: 'underline', fontWeight: 500 }}>
                              {occ.studentName}
                            </Link>
                          ) : (
                            <span style={{ color: 'var(--ink-soft)', fontStyle: 'italic' }}>{occ.studentName}</span>
                          )}
                        </td>
                        <td style={{ padding: '10px 8px' }} className="mono">{occ.regNo}</td>
                        <td style={{ padding: '10px 8px' }}>{occ.branch}</td>
                        <td style={{ padding: '10px 8px' }}>{occ.semester}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
};

export default WardenDashboard;
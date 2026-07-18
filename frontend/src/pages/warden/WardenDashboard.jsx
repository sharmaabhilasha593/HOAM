import { useEffect, useState } from 'react';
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
  const [actingOn, setActingOn] = useState(null); // id of the row currently submitting, to disable just that row's buttons

  // Tracks which room is selected per pending room-request row, since
  // approving needs a roomId chosen from a dropdown.
  const [roomChoice, setRoomChoice] = useState({});

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [roomReqRes, outpassRes, roomsRes] = await Promise.all([
        api.get('/warden/room-requests'),
        api.get('/warden/outpasses'),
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

  useEffect(() => { loadData(); }, []);

  const decideRoomRequest = async (id, action) => {
    setActingOn(id);
    setError('');
    try {
      const payload = { action };
      if (action === 'approve') {
        const roomId = roomChoice[id];
        if (!roomId) {
          setError('Pick a room before approving');
          setActingOn(null);
          return;
        }
        payload.roomId = Number(roomId);
      }
      await api.patch(`/warden/room-requests/${id}`, payload);
      await loadData();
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
      await loadData();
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

        <div className="tabs">
          <div className={`tab ${tab === 'room' ? 'active' : ''}`} onClick={() => setTab('room')}>
            Room requests {pendingRoomRequests.length > 0 && `(${pendingRoomRequests.length})`}
          </div>
          <div className={`tab ${tab === 'outpass' ? 'active' : ''}`} onClick={() => setTab('outpass')}>
            Outpasses {pendingOutpasses.length > 0 && `(${pendingOutpasses.length})`}
          </div>
        </div>

        {error && <p className="error-text">{error}</p>}

        {tab === 'room' && (
          <div className="card">
            <h3>Room requests</h3>
            {loading ? (
              <p className="help-text">Loading…</p>
            ) : roomRequests.length === 0 ? (
              <div className="empty-state">No room requests yet.</div>
            ) : (
              roomRequests.map((r) => (
                <div className="request-row" key={r.id}>
                  <div className="request-main">
                    <div className="request-title">{r.student.user.name} <span className="mono help-text">{r.student.regNo}</span></div>
                    <div className="request-meta">
                      {r.preferredBlock ? `Preferred block: ${r.preferredBlock}` : 'No block preference'}
                      {r.assignedRoom && <> · Assigned <span className="mono">{r.assignedRoom.roomNumber}</span></>}
                    </div>
                  </div>

                  {r.status === 'pending' ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <select
                        value={roomChoice[r.id] || ''}
                        onChange={(e) => setRoomChoice({ ...roomChoice, [r.id]: e.target.value })}
                      >
                        <option value="">Select room…</option>
                        {rooms.map((room) => (
                          <option key={room.id} value={room.id} disabled={room.occupants.length >= room.capacity}>
                            {room.roomNumber} ({room.occupants.length}/{room.capacity})
                          </option>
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
        )}

        {tab === 'outpass' && (
          <div className="card">
            <h3>Outpass requests</h3>
            {loading ? (
              <p className="help-text">Loading…</p>
            ) : outpasses.length === 0 ? (
              <div className="empty-state">No outpass requests yet.</div>
            ) : (
              outpasses.map((o) => (
                <div className="request-row" key={o.id}>
                  <div className="request-main">
                    <div className="request-title">{o.student.user.name} <span className="mono help-text">{o.student.regNo}</span></div>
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
      </div>
    </>
  );
};

export default WardenDashboard;
import { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import StatusStamp from '../../components/StatusStamp';
import api from '../../services/api.js';

const StudentDashboard = () => {
  const [tab, setTab] = useState('room');

  const [roomRequests, setRoomRequests] = useState([]);
  const [outpasses, setOutpasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [roomForm, setRoomForm] = useState({ preferredBlock: '' });
  const [outpassForm, setOutpassForm] = useState({ reason: '', destination: '', fromDate: '', toDate: '' });
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [roomRes, outpassRes] = await Promise.all([
        api.get('/student/room-request'),
        api.get('/student/outpass'),
      ]);
      setRoomRequests(roomRes.data);
      setOutpasses(outpassRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load your requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const submitRoomRequest = async (e) => {
    e.preventDefault();
    if (!['GH1', 'GH2', 'GH3'].includes(roomForm.preferredBlock)) {
      setError('Please select a preferred block (GH1, GH2, or GH3)');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await api.post('/student/room-request', roomForm);
      setRoomForm({ preferredBlock: '' });
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not submit room request');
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

  return (
    <>
      <Navbar />
      <div className="page">
        <h1>Student Dashboard</h1>

        <div className="tabs">
          <div className={`tab ${tab === 'room' ? 'active' : ''}`} onClick={() => setTab('room')}>Room allotment</div>
          <div className={`tab ${tab === 'outpass' ? 'active' : ''}`} onClick={() => setTab('outpass')}>Outpass</div>
        </div>

        {error && <p className="error-text">{error}</p>}

        {tab === 'room' && (
          <>
            <div className="card">
              <h3>Request a room</h3>
              <form onSubmit={submitRoomRequest}>
                <div className="field">
                  <label htmlFor="preferredBlock">Preferred block</label>
                  <select
                    id="preferredBlock"
                    value={roomForm.preferredBlock}
                    onChange={(e) => setRoomForm({ preferredBlock: e.target.value })}
                    required
                  >
                    <option value="">Select Block...</option>
                    <option value="GH1">GH1</option>
                    <option value="GH2">GH2</option>
                    <option value="GH3">GH3</option>
                  </select>
                </div>
                <button className="btn btn-primary" disabled={submitting}>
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
                      <div className="request-title">{r.preferredBlock ? `Block: ${r.preferredBlock}` : 'No block preference'}</div>
                      <div className="request-meta">
                        Submitted {new Date(r.createdAt).toLocaleDateString()}
                        {r.assignedRoom && <> · Assigned room <span className="mono">{r.assignedRoom.roomNumber}</span></>}
                      </div>
                    </div>
                    <StatusStamp status={r.status} />
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {tab === 'outpass' && (
          <>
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
                <button className="btn btn-primary" disabled={submitting}>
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
import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import StatusStamp from '../../components/StatusStamp';
import StatCard from '../../components/StatCard';
import EmptyState from '../../components/EmptyState';
import LoadingSpinner from '../../components/LoadingSpinner';
import Modal from '../../components/Modal';
import api from '../../services/api.js';
import {
  Home,
  LogOut as LeaveIcon,
  FileText,
  Plus,
  Send,
  BedDouble,
  Building2,
  Calendar,
  MapPin,
  Clock,
  CheckCircle2,
} from 'lucide-react';

const StudentDashboard = () => {
  const [tab, setTab] = useState('room');

  const [roomRequests, setRoomRequests] = useState([]);
  const [vacateRequests, setVacateRequests] = useState([]);
  const [outpasses, setOutpasses] = useState([]);
  const [hostels, setHostels] = useState([]);
  const [availableRooms, setAvailableRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [roomForm, setRoomForm] = useState({ preferredHostelId: '', preferredRoomId: '' });
  const [outpassForm, setOutpassForm] = useState({ reason: '', destination: '', fromDate: '', toDate: '' });
  const [showOutpassModal, setShowOutpassModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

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

  useEffect(() => {
    loadData();
  }, []);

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
      notify('Please select a preferred hostel', true);
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/student/room-request', {
        preferredHostelId: Number(roomForm.preferredHostelId),
        preferredRoomId: roomForm.preferredRoomId ? Number(roomForm.preferredRoomId) : null,
      });
      notify('Room allotment request submitted successfully!');
      setRoomForm({ preferredHostelId: '', preferredRoomId: '' });
      setAvailableRooms([]);
      await loadData();
    } catch (err) {
      notify(err.response?.data?.message || 'Could not submit room request', true);
    } finally {
      setSubmitting(false);
    }
  };

  const submitVacateRequest = async () => {
    if (!window.confirm('Are you sure you want to submit a room vacate request?')) return;
    setSubmitting(true);
    try {
      await api.post('/student/vacate-request');
      notify('Room vacate request submitted successfully!');
      await loadData();
    } catch (err) {
      notify(err.response?.data?.message || 'Could not submit vacate request', true);
    } finally {
      setSubmitting(false);
    }
  };

  const submitOutpass = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/student/outpass', outpassForm);
      notify('Outpass request submitted successfully!');
      setOutpassForm({ reason: '', destination: '', fromDate: '', toDate: '' });
      setShowOutpassModal(false);
      await loadData();
    } catch (err) {
      notify(err.response?.data?.message || 'Could not submit outpass request', true);
    } finally {
      setSubmitting(false);
    }
  };

  const pendingVacate = vacateRequests.find((v) => v.status === 'pending');

  const getPageTitle = () => {
    switch (tab) {
      case 'room': return 'Room Allotment';
      case 'vacate': return 'Room Vacate';
      case 'outpass': return 'Outpass Requests';
      default: return 'Student Portal';
    }
  };

  return (
    <Layout activeTab={tab} onTabSelect={setTab} pageTitle={getPageTitle()} pageSubtitle="Request room allotment, submit vacate applications & apply for gate outpasses">
      {/* Notifications */}
      {error && <div className="card" style={{ borderLeft: '4px solid var(--danger)', color: 'var(--danger)', padding: 14, marginBottom: 20 }}>{error}</div>}
      {successMsg && <div className="card" style={{ borderLeft: '4px solid var(--success)', color: 'var(--success)', padding: 14, marginBottom: 20 }}>{successMsg}</div>}

      {/* Tabs */}
      <div className="tabs">
        <button className={`tab ${tab === 'room' ? 'active' : ''}`} onClick={() => setTab('room')}>
          Room Allotment
        </button>
        <button className={`tab ${tab === 'vacate' ? 'active' : ''}`} onClick={() => setTab('vacate')}>
          Room Vacate
        </button>
        <button className={`tab ${tab === 'outpass' ? 'active' : ''}`} onClick={() => setTab('outpass')}>
          Outpasses
        </button>
      </div>

      {/* 1. ROOM ALLOTMENT TAB */}
      {tab === 'room' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 24 }}>
          {/* Form Card */}
          <div className="card">
            <div className="card-title">
              <span>Request Room Allotment</span>
            </div>
            <form onSubmit={submitRoomRequest}>
              <div className="field">
                <label htmlFor="preferredHostel">
                  Preferred Hostel Block <span className="required-star">*</span>
                </label>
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
                        Room {r.roomNumber} ({r.availableCapacity} available / {r.capacity} beds)
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <button className="btn btn-primary btn-block" type="submit" disabled={submitting} style={{ marginTop: 8 }}>
                <Send size={16} /> {submitting ? 'Submitting Request...' : 'Submit Room Request'}
              </button>
            </form>
          </div>

          {/* History Card */}
          <div className="card">
            <div className="card-title">
              <span>Request History</span>
            </div>
            {loading ? (
              <LoadingSpinner label="Loading your room requests..." />
            ) : roomRequests.length === 0 ? (
              <EmptyState icon={Home} title="No requests submitted" description="You have not submitted any room allotment requests yet." />
            ) : (
              <div className="table-responsive">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Preferred Hostel</th>
                      <th>Preferred Room</th>
                      <th>Status</th>
                      <th>Assigned Room</th>
                    </tr>
                  </thead>
                  <tbody>
                    {roomRequests.map((r) => (
                      <tr key={r.id}>
                        <td><span className="badge badge-purple">{r.preferredHostel?.name || r.preferredBlock || '-'}</span></td>
                        <td>{r.preferredRoom?.roomNumber || 'Any'}</td>
                        <td><StatusStamp status={r.status} /></td>
                        <td>
                          {r.assignedRoom ? (
                            <span className="badge badge-green">
                              {r.assignedRoom.hostel?.name} - Room {r.assignedRoom.roomNumber}
                            </span>
                          ) : r.assignedRoomNumber ? (
                            <span className="badge badge-green">
                              {r.assignedHostel} - {r.assignedRoomNumber}
                            </span>
                          ) : (
                            '-'
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. ROOM VACATE TAB */}
      {tab === 'vacate' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 24 }}>
          <div className="card">
            <div className="card-title">
              <span>Vacate Current Room</span>
            </div>
            <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>
              Submit a formal request to vacate your allocated room. A warden will inspect and approve your request.
            </p>
            {pendingVacate ? (
              <div className="card" style={{ backgroundColor: 'var(--warning-bg)', borderColor: 'rgba(245, 158, 11, 0.3)' }}>
                <div style={{ fontWeight: 600, color: 'var(--warning-text)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Clock size={18} /> Request Pending Approval
                </div>
                <p style={{ fontSize: 13, color: 'var(--warning-text)', marginTop: 4 }}>
                  Submitted on {new Date(pendingVacate.createdAt).toLocaleDateString()}
                </p>
              </div>
            ) : (
              <button className="btn btn-danger btn-block" onClick={submitVacateRequest} disabled={submitting}>
                <LeaveIcon size={16} /> {submitting ? 'Submitting...' : 'Submit Vacate Request'}
              </button>
            )}
          </div>

          <div className="card">
            <div className="card-title">
              <span>Vacate Request Log</span>
            </div>
            {loading ? (
              <LoadingSpinner label="Loading vacate logs..." />
            ) : vacateRequests.length === 0 ? (
              <EmptyState icon={LeaveIcon} title="No vacate requests" description="No previous vacate requests found." />
            ) : (
              <div className="table-responsive">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Submitted Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {vacateRequests.map((v) => (
                      <tr key={v.id}>
                        <td>{new Date(v.createdAt).toLocaleString()}</td>
                        <td><StatusStamp status={v.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. OUTPASS TAB */}
      {tab === 'outpass' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>My Outpass Requests ({outpasses.length})</h3>
              <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text-muted)' }}>Apply for campus exit permissions and view verification status.</p>
            </div>
            <button className="btn btn-primary" onClick={() => setShowOutpassModal(true)}>
              <Plus size={16} /> Apply Outpass
            </button>
          </div>

          {loading ? (
            <LoadingSpinner label="Loading your outpass history..." />
          ) : outpasses.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No outpass requests"
              description="Click 'Apply Outpass' to request gate exit approval."
              actionLabel="Apply Outpass"
              onAction={() => setShowOutpassModal(true)}
            />
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Reason</th>
                    <th>Destination</th>
                    <th>From Date</th>
                    <th>To Date</th>
                    <th>Warden Approval</th>
                    <th>Guard Verification</th>
                  </tr>
                </thead>
                <tbody>
                  {outpasses.map((o) => (
                    <tr key={o.id}>
                      <td style={{ fontWeight: 600 }}>{o.reason}</td>
                      <td>{o.destination || '-'}</td>
                      <td>{new Date(o.fromDate).toLocaleDateString()}</td>
                      <td>{new Date(o.toDate).toLocaleDateString()}</td>
                      <td><StatusStamp status={o.status} /></td>
                      <td>
                        {o.guardVerified ? (
                          <span className="badge badge-green">&#10003; Verified</span>
                        ) : (
                          <span className="badge badge-amber">Unverified</span>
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

      {/* MODAL: Apply Outpass (Requirement #2) */}
      <Modal isOpen={showOutpassModal} onClose={() => setShowOutpassModal(false)} title="Apply for Outpass / Leave">
        <form onSubmit={submitOutpass}>
          <div className="field">
            <label htmlFor="reason">Reason for Leave <span className="required-star">*</span></label>
            <input
              id="reason"
              required
              placeholder="e.g. Home Visit / Medical / Internship"
              value={outpassForm.reason}
              onChange={(e) => setOutpassForm({ ...outpassForm, reason: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="destination">Destination Address</label>
            <input
              id="destination"
              placeholder="e.g. Hometown / City"
              value={outpassForm.destination}
              onChange={(e) => setOutpassForm({ ...outpassForm, destination: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="fromDate">Departure Date <span className="required-star">*</span></label>
            <input
              id="fromDate"
              type="date"
              required
              value={outpassForm.fromDate}
              onChange={(e) => setOutpassForm({ ...outpassForm, fromDate: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="toDate">Return Date <span className="required-star">*</span></label>
            <input
              id="toDate"
              type="date"
              required
              value={outpassForm.toDate}
              onChange={(e) => setOutpassForm({ ...outpassForm, toDate: e.target.value })}
            />
          </div>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 24 }}>
            <button className="btn btn-secondary" type="button" onClick={() => setShowOutpassModal(false)}>Cancel</button>
            <button className="btn btn-primary" type="submit" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Outpass'}
            </button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
};

export default StudentDashboard;

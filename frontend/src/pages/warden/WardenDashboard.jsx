import { useEffect, useState, useMemo } from 'react';
import Layout from '../../components/Layout';
import StatusStamp from '../../components/StatusStamp';
import StatCard from '../../components/StatCard';
import Modal from '../../components/Modal';
import EmptyState from '../../components/EmptyState';
import LoadingSpinner from '../../components/LoadingSpinner';
import StudentDetailsModal from '../../components/StudentDetailsModal';
import OutpassDetailsModal from '../../components/OutpassDetailsModal';
import api from '../../services/api.js';
import {
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  Building,
  BedDouble,
  Filter,
  Search,
  Plus,
  RefreshCw,
  UserCheck,
  Check,
  X,
  User,
  Home,
  LogOut as LeaveIcon,
  Eye,
} from 'lucide-react';

const WardenDashboard = () => {
  const [tab, setTab] = useState('dashboard');

  const [roomRequests, setRoomRequests] = useState([]);
  const [vacateRequests, setVacateRequests] = useState([]);
  const [outpasses, setOutpasses] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [hostelsList, setHostelsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [actingOn, setActingOn] = useState(null);

  // Filters state (Requirement #8: ONLY appear in Room Requests, Vacate Requests, Room Occupancy, Rooms)
  const [statusFilter, setStatusFilter] = useState('All');
  const [hostelFilter, setHostelFilter] = useState('All');

  // Input states for room approval
  const [roomNumberInput, setRoomNumberInput] = useState({});
  const [hostelInput, setHostelInput] = useState({});

  // Room occupancy state & pagination (Requirement #9: 20 per page, search room & student)
  const [occupancySearchRoom, setOccupancySearchRoom] = useState('');
  const [occupancySearchName, setOccupancySearchName] = useState('');
  const [occupancyData, setOccupancyData] = useState([]);
  const [loadingOccupancy, setLoadingOccupancy] = useState(false);
  const [occupancyPage, setOccupancyPage] = useState(1);
  const occupancyLimit = 20;

  // Management modals / forms (Requirement #2: Centered Modals)
  const [showHostelModal, setShowHostelModal] = useState(false);
  const [newHostelName, setNewHostelName] = useState('');

  const [showRoomModal, setShowRoomModal] = useState(false);
  const [newRoomHostelId, setNewRoomHostelId] = useState('');
  const [newRoomNumber, setNewRoomNumber] = useState('');
  const [newRoomCapacity, setNewRoomCapacity] = useState('2');
  const [submittingMgmt, setSubmittingMgmt] = useState(false);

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

  // Modal states for Student Details & Outpass Details
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [selectedOutpass, setSelectedOutpass] = useState(null);

  const loadOccupancy = async (room = occupancySearchRoom, name = occupancySearchName) => {
    setLoadingOccupancy(true);
    try {
      const params = {};
      if (room.trim()) params.roomNumber = room.trim();
      if (name.trim()) params.studentName = name.trim();
      const res = await api.get('/warden/occupancy', { params });
      setOccupancyData(Array.isArray(res.data) ? res.data : (res.data.occupancy || []));
      setOccupancyPage(1);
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
          notify('Enter room number before approving', true);
          setActingOn(null);
          return;
        }
        payload.roomNumber = roomNum.trim();
        payload.hostel = hst;
      }
      await api.patch(`/warden/room-requests/${id}`, payload);
      notify(`Room request ${action}d successfully!`);
      await loadData(statusFilter, hostelFilter);
    } catch (err) {
      notify(err.response?.data?.message || 'Could not process request', true);
    } finally {
      setActingOn(null);
    }
  };

  const decideVacateRequest = async (id, action) => {
    setActingOn(id);
    setError('');
    try {
      await api.patch(`/warden/vacate-requests/${id}`, { action });
      notify(`Vacate request ${action}d successfully!`);
      await loadData(statusFilter, hostelFilter);
    } catch (err) {
      notify(err.response?.data?.message || 'Could not process vacate request', true);
    } finally {
      setActingOn(null);
    }
  };

  const decideOutpass = async (id, action) => {
    setActingOn(id);
    setError('');
    try {
      await api.patch(`/warden/outpasses/${id}`, { action });
      notify(`Outpass request ${action}d successfully!`);
      await loadData(statusFilter, hostelFilter);
    } catch (err) {
      notify(err.response?.data?.message || 'Could not process outpass', true);
    } finally {
      setActingOn(null);
    }
  };

  const handleCreateHostel = async (e) => {
    e.preventDefault();
    if (!newHostelName.trim()) return;
    setSubmittingMgmt(true);
    try {
      await api.post('/warden/hostels', { name: newHostelName.trim() });
      setNewHostelName('');
      setShowHostelModal(false);
      notify('Hostel created successfully!');
      await loadData(statusFilter, hostelFilter);
    } catch (err) {
      notify(err.response?.data?.message || 'Could not create hostel', true);
    } finally {
      setSubmittingMgmt(false);
    }
  };

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    if (!newRoomHostelId || !newRoomNumber.trim() || !newRoomCapacity) return;
    setSubmittingMgmt(true);
    try {
      await api.post('/warden/rooms', {
        hostelId: Number(newRoomHostelId),
        roomNumber: newRoomNumber.trim(),
        capacity: Number(newRoomCapacity),
      });
      setNewRoomNumber('');
      setShowRoomModal(false);
      notify('Room created successfully!');
      await loadData(statusFilter, hostelFilter);
    } catch (err) {
      notify(err.response?.data?.message || 'Could not create room', true);
    } finally {
      setSubmittingMgmt(false);
    }
  };

  const handleEmptyRoom = async (studentId) => {
    if (!window.confirm('Are you sure you want to remove this student from their room allocation?')) return;
    try {
      await api.post(`/warden/empty-room/${studentId}`);
      notify('Student removed from room assignment.');
      await loadData(statusFilter, hostelFilter);
      if (tab === 'occupancy') loadOccupancy();
    } catch (err) {
      notify(err.response?.data?.message || 'Could not empty room', true);
    }
  };

  // Paginated Occupancy Calculation (Requirement #9: 20 per page)
  const paginatedOccupancy = useMemo(() => {
    const start = (occupancyPage - 1) * occupancyLimit;
    return occupancyData.slice(start, start + occupancyLimit);
  }, [occupancyData, occupancyPage, occupancyLimit]);

  const totalOccupancyPages = Math.ceil(occupancyData.length / occupancyLimit) || 1;

  // Overview stats
  const pendingRoomCount = roomRequests.filter((r) => r.status === 'pending').length;
  const pendingVacateCount = vacateRequests.filter((v) => v.status === 'pending').length;
  const pendingOutpassCount = outpasses.filter((o) => o.status === 'pending').length;

  const getPageTitle = () => {
    switch (tab) {
      case 'dashboard': return 'Warden Overview';
      case 'room-requests': return 'Room Allotment Requests';
      case 'vacate-requests': return 'Room Vacate Requests';
      case 'occupancy': return 'Room Occupancy';
      case 'rooms': return 'Rooms & Hostels Management';
      case 'outpasses': return 'Student Outpasses';
      default: return 'Warden Workspace';
    }
  };

  // Condition to show Hostel/Status filter controls (Requirement #8: ONLY in room-requests, vacate-requests, occupancy, rooms)
  const showFilters = ['room-requests', 'vacate-requests', 'occupancy', 'rooms'].includes(tab);

  return (
    <Layout activeTab={tab} onTabSelect={setTab} pageTitle={getPageTitle()} pageSubtitle="Review requests, manage room allocations & approve outpasses">
      {/* Notifications */}
      {error && <div className="card" style={{ borderLeft: '4px solid var(--danger)', color: 'var(--danger)', padding: 14, marginBottom: 20 }}>{error}</div>}
      {successMsg && <div className="card" style={{ borderLeft: '4px solid var(--success)', color: 'var(--success)', padding: 14, marginBottom: 20 }}>{successMsg}</div>}

      {/* Tabs Bar */}
      <div className="tabs">
        <button className={`tab ${tab === 'dashboard' ? 'active' : ''}`} onClick={() => setTab('dashboard')}>
          Overview
        </button>
        <button className={`tab ${tab === 'room-requests' ? 'active' : ''}`} onClick={() => setTab('room-requests')}>
          Room Requests {pendingRoomCount > 0 && <span className="badge badge-amber" style={{ marginLeft: 6 }}>{pendingRoomCount}</span>}
        </button>
        <button className={`tab ${tab === 'vacate-requests' ? 'active' : ''}`} onClick={() => setTab('vacate-requests')}>
          Vacate Requests {pendingVacateCount > 0 && <span className="badge badge-amber" style={{ marginLeft: 6 }}>{pendingVacateCount}</span>}
        </button>
        <button className={`tab ${tab === 'occupancy' ? 'active' : ''}`} onClick={() => setTab('occupancy')}>
          Room Occupancy
        </button>
        <button className={`tab ${tab === 'rooms' ? 'active' : ''}`} onClick={() => setTab('rooms')}>
          Rooms &amp; Hostels
        </button>
        <button className={`tab ${tab === 'outpasses' ? 'active' : ''}`} onClick={() => setTab('outpasses')}>
          Outpasses {pendingOutpassCount > 0 && <span className="badge badge-amber" style={{ marginLeft: 6 }}>{pendingOutpassCount}</span>}
        </button>
      </div>

      {/* Requirement #8: Global Filters for relevant tabs */}
      {showFilters && (
        <div className="filter-bar">
          <div className="filter-group">
            <Filter size={16} style={{ color: 'var(--text-muted)' }} />
            <span className="filter-label">Status Filter:</span>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                loadData(e.target.value, hostelFilter);
              }}
              style={{ width: 140 }}
            >
              <option value="All">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <div className="filter-group">
            <span className="filter-label">Hostel Filter:</span>
            <select
              value={hostelFilter}
              onChange={(e) => {
                setHostelFilter(e.target.value);
                loadData(statusFilter, e.target.value);
              }}
              style={{ width: 150 }}
            >
              <option value="All">All Hostels</option>
              {hostelsList.map((h) => (
                <option key={h.id} value={h.name}>{h.name}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* 1. OVERVIEW DASHBOARD */}
      {tab === 'dashboard' && (
        <div>
          <div className="stat-row">
            <StatCard icon={Home} label="Pending Room Requests" value={pendingRoomCount} tone="amber" sub="Awaiting allotment" />
            <StatCard icon={FileText} label="Pending Outpasses" value={pendingOutpassCount} tone="blue" sub="Awaiting approval" />
            <StatCard icon={LeaveIcon} label="Pending Vacate Requests" value={pendingVacateCount} tone="red" sub="Awaiting checkout" />
            <StatCard icon={BedDouble} label="Total Hostels" value={hostelsList.length} tone="purple" sub="Managed blocks" />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20, marginTop: 24 }}>
            {/* Summary Card: Pending Room Requests */}
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Pending Room Requests</h3>
                <span className="badge badge-amber">{pendingRoomCount} pending</span>
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 16 }}>
                Review student room allotment requests and assign room numbers.
              </p>
              <button className="btn btn-primary btn-sm" onClick={() => setTab('room-requests')}>
                Manage Room Requests ({pendingRoomCount})
              </button>
            </div>

            {/* Summary Card: Pending Outpass Requests */}
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Pending Outpass Requests</h3>
                <span className="badge badge-blue">{pendingOutpassCount} pending</span>
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 16 }}>
                Review and approve student gate passes and leave applications.
              </p>
              <button className="btn btn-primary btn-sm" onClick={() => setTab('outpasses')}>
                Manage Outpasses ({pendingOutpassCount})
              </button>
            </div>

            {/* Summary Card: Pending Vacate Requests */}
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Pending Vacate Requests</h3>
                <span className="badge badge-red">{pendingVacateCount} pending</span>
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 16 }}>
                Process student room checkout and vacate requests.
              </p>
              <button className="btn btn-primary btn-sm" onClick={() => setTab('vacate-requests')}>
                Manage Vacate Requests ({pendingVacateCount})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. ROOM REQUESTS TAB */}
      {tab === 'room-requests' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Room Allotment Requests ({roomRequests.length})</h3>
              <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text-muted)' }}>Enter room number &amp; approve student room requests.</p>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={() => loadData()}>
              <RefreshCw size={14} /> Refresh
            </button>
          </div>

          {loading ? (
            <LoadingSpinner label="Loading room requests..." />
          ) : roomRequests.length === 0 ? (
            <EmptyState icon={Home} title="No room requests" description="No student room requests match the filter criteria." />
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Reg No / Branch</th>
                    <th>Preferred Hostel</th>
                    <th>Preferred Room</th>
                    <th>Assign Hostel &amp; Room</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {roomRequests.map((req) => {
                    const isPending = req.status === 'pending';
                    const prefHostel = req.preferredHostel?.name || req.preferredBlock || hostelsList[0]?.name || 'GH1';
                    return (
                      <tr key={req.id}>
                        <td style={{ fontWeight: 600 }}>{req.student?.user?.name || '-'}</td>
                        <td>
                          <div><span className="badge badge-blue">{req.student?.regNo || '-'}</span></div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{req.student?.branch || '-'}</div>
                        </td>
                        <td><span className="badge badge-purple">{prefHostel}</span></td>
                        <td>{req.preferredRoom?.roomNumber || 'Any'}</td>
                        <td>
                          {isPending ? (
                            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                              <select
                                style={{ width: 110, fontSize: 12, padding: 6 }}
                                value={hostelInput[req.id] !== undefined ? hostelInput[req.id] : prefHostel}
                                onChange={(e) => setHostelInput({ ...hostelInput, [req.id]: e.target.value })}
                              >
                                {hostelsList.map((h) => (
                                  <option key={h.id} value={h.name}>{h.name}</option>
                                ))}
                              </select>
                              <input
                                type="text"
                                placeholder="Room #"
                                style={{ width: 80, fontSize: 12, padding: 6 }}
                                value={roomNumberInput[req.id] || ''}
                                onChange={(e) => setRoomNumberInput({ ...roomNumberInput, [req.id]: e.target.value })}
                              />
                            </div>
                          ) : (
                            <span className="badge badge-green">
                              {req.assignedHostel || prefHostel} - {req.assignedRoomNumber || '-'}
                            </span>
                          )}
                        </td>
                        <td>
                          <StatusStamp status={req.status} />
                        </td>
                        <td>
                          {isPending ? (
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button
                                className="btn btn-approve btn-sm"
                                disabled={actingOn === req.id}
                                onClick={() => decideRoomRequest(req.id, 'approve')}
                              >
                                <Check size={14} /> Approve
                              </button>
                              <button
                                className="btn btn-reject btn-sm"
                                disabled={actingOn === req.id}
                                onClick={() => decideRoomRequest(req.id, 'reject')}
                              >
                                <X size={14} /> Reject
                              </button>
                            </div>
                          ) : (
                            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Processed</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 3. VACATE REQUESTS TAB */}
      {tab === 'vacate-requests' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Room Vacate Requests ({vacateRequests.length})</h3>
              <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text-muted)' }}>Approve or reject student checkout requests.</p>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={() => loadData()}>
              <RefreshCw size={14} /> Refresh
            </button>
          </div>

          {loading ? (
            <LoadingSpinner label="Loading vacate requests..." />
          ) : vacateRequests.length === 0 ? (
            <EmptyState icon={LeaveIcon} title="No vacate requests" description="No vacate requests match your filter." />
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Reg No</th>
                    <th>Current Room</th>
                    <th>Request Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {vacateRequests.map((vac) => {
                    const isPending = vac.status === 'pending';
                    return (
                      <tr key={vac.id}>
                        <td style={{ fontWeight: 600 }}>{vac.student?.user?.name || '-'}</td>
                        <td><span className="badge badge-blue">{vac.student?.regNo || '-'}</span></td>
                        <td>
                          {vac.student?.currentRoom ? (
                            <span className="badge badge-green">
                              {vac.student.currentRoom.hostel?.name} - {vac.student.currentRoom.roomNumber}
                            </span>
                          ) : (
                            '-'
                          )}
                        </td>
                        <td style={{ fontSize: 12 }}>{new Date(vac.createdAt).toLocaleDateString()}</td>
                        <td>
                          <StatusStamp status={vac.status} />
                        </td>
                        <td>
                          {isPending ? (
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button
                                className="btn btn-approve btn-sm"
                                disabled={actingOn === vac.id}
                                onClick={() => decideVacateRequest(vac.id, 'approve')}
                              >
                                <Check size={14} /> Approve Vacate
                              </button>
                              <button
                                className="btn btn-reject btn-sm"
                                disabled={actingOn === vac.id}
                                onClick={() => decideVacateRequest(vac.id, 'reject')}
                              >
                                <X size={14} /> Reject
                              </button>
                            </div>
                          ) : (
                            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Processed</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 4. ROOM OCCUPANCY TAB (With Requirement #9: 20 per page, Prev/Next, Page numbers & Search) */}
      {tab === 'occupancy' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Hostel Room Occupancy</h3>
              <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text-muted)' }}>
                Total Records: <strong>{occupancyData.length}</strong> | Paginated 20 per page
              </p>
            </div>
          </div>

          {/* Search Controls (Requirement #9) */}
          <div className="filter-bar">
            <div className="filter-group" style={{ flex: 1, minWidth: 200 }}>
              <Search size={16} style={{ color: 'var(--text-muted)' }} />
              <input
                type="text"
                placeholder="Search Room Number..."
                value={occupancySearchRoom}
                onChange={(e) => {
                  setOccupancySearchRoom(e.target.value);
                  loadOccupancy(e.target.value, occupancySearchName);
                }}
                style={{ width: '100%' }}
              />
            </div>
            <div className="filter-group" style={{ flex: 1, minWidth: 200 }}>
              <User size={16} style={{ color: 'var(--text-muted)' }} />
              <input
                type="text"
                placeholder="Search Student Name..."
                value={occupancySearchName}
                onChange={(e) => {
                  setOccupancySearchName(e.target.value);
                  loadOccupancy(occupancySearchRoom, e.target.value);
                }}
                style={{ width: '100%' }}
              />
            </div>
          </div>

          {loadingOccupancy ? (
            <LoadingSpinner label="Loading room occupancy grid..." />
          ) : occupancyData.length === 0 ? (
            <EmptyState icon={BedDouble} title="No occupancy data found" description="No rooms match your search filters." />
          ) : (
            <>
              <div className="table-responsive">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Hostel</th>
                      <th>Room Number</th>
                      <th>Capacity</th>
                      <th>Occupancy</th>
                      <th>Student Name</th>
                      <th>Reg No</th>
                      <th>Branch</th>
                      <th>Semester</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedOccupancy.map((row, idx) => (
                      <tr key={`${row.roomId}-${row.studentId || idx}`}>
                        <td><span className="badge badge-purple">{row.hostel}</span></td>
                        <td style={{ fontWeight: 600 }}>{row.roomNumber}</td>
                        <td>{row.capacity} beds</td>
                        <td>
                          <span className={`badge ${row.occupantCount >= row.capacity ? 'badge-red' : 'badge-green'}`}>
                            {row.occupantCount || 0} / {row.capacity}
                          </span>
                        </td>
                        <td>
                          {row.studentId ? (
                            <button
                              style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontWeight: 600, padding: 0, textDecoration: 'underline' }}
                              onClick={() => setSelectedStudentId(row.studentId)}
                            >
                              {row.studentName}
                            </button>
                          ) : (
                            row.studentName
                          )}
                        </td>
                        <td>{row.regNo}</td>
                        <td>{row.branch}</td>
                        <td>{row.semester && row.semester !== '-' ? `Sem ${row.semester}` : '-'}</td>
                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            {row.studentId ? (
                              <>
                                <button
                                  className="btn btn-secondary btn-sm"
                                  onClick={() => setSelectedStudentId(row.studentId)}
                                >
                                  Student Details
                                </button>
                                <button
                                  className="btn btn-danger btn-sm"
                                  onClick={() => handleEmptyRoom(row.studentId)}
                                >
                                  Empty Room
                                </button>
                              </>
                            ) : (
                              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Vacant</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination Controls (Requirement #9) */}
              <div className="pagination-footer">
                <div className="pagination-info">
                  Page <strong>{occupancyPage}</strong> of <strong>{totalOccupancyPages}</strong> ({occupancyData.length} records)
                </div>
                <div className="pagination-controls">
                  <button
                    className="btn btn-secondary btn-sm"
                    disabled={occupancyPage <= 1}
                    onClick={() => setOccupancyPage((p) => Math.max(1, p - 1))}
                  >
                    &larr; Previous
                  </button>
                  <button
                    className="btn btn-secondary btn-sm"
                    disabled={occupancyPage >= totalOccupancyPages}
                    onClick={() => setOccupancyPage((p) => Math.min(totalOccupancyPages, p + 1))}
                  >
                    Next &rarr;
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* 5. ROOMS & HOSTELS MANAGEMENT TAB */}
      {tab === 'rooms' && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20, marginBottom: 24 }}>
            {/* Hostels List */}
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Hostel Blocks</h3>
                <button className="btn btn-primary btn-sm" onClick={() => setShowHostelModal(true)}>
                  <Plus size={14} /> Create Block
                </button>
              </div>
              <div className="table-responsive">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Hostel Name</th>
                      <th>Total Rooms</th>
                    </tr>
                  </thead>
                  <tbody>
                    {hostelsList.map((h) => (
                      <tr key={h.id}>
                        <td style={{ fontWeight: 600 }}>{h.name}</td>
                        <td><span className="badge badge-blue">{h.rooms?.length || 0} rooms</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Create Actions Card */}
            <div className="card">
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, marginBottom: 12 }}>Room Management</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 20 }}>
                Click below to launch modal dialogs for building hostel capacity.
              </p>
              <div style={{ display: 'flex', gap: 12, flexDirection: 'column' }}>
                <button className="btn btn-primary btn-block" onClick={() => setShowRoomModal(true)}>
                  <Plus size={16} /> Create New Room
                </button>
                <button className="btn btn-secondary btn-block" onClick={() => setShowHostelModal(true)}>
                  <Plus size={16} /> Create New Hostel Block
                </button>
              </div>
            </div>
          </div>

          {/* Rooms List */}
          <div className="card">
            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Rooms Inventory</h3>
            {rooms.length === 0 ? (
              <EmptyState icon={BedDouble} title="No rooms created" description="Create a room to start assigning students." />
            ) : (
              <div className="table-responsive">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Hostel</th>
                      <th>Room Number</th>
                      <th>Capacity</th>
                      <th>Current Occupants</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rooms.map((r) => (
                      <tr key={r.id}>
                        <td>#{r.id}</td>
                        <td><span className="badge badge-purple">{r.hostel?.name}</span></td>
                        <td style={{ fontWeight: 600 }}>{r.roomNumber}</td>
                        <td>{r.capacity} beds</td>
                        <td>
                          <span className={`badge ${r.occupants?.length >= r.capacity ? 'badge-red' : 'badge-green'}`}>
                            {r.occupants?.length || 0} / {r.capacity}
                          </span>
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

      {/* 6. OUTPASSES TAB */}
      {tab === 'outpasses' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Student Outpasses ({outpasses.length})</h3>
              <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text-muted)' }}>Approve or reject leave &amp; outpass requests.</p>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={() => loadData()}>
              <RefreshCw size={14} /> Refresh
            </button>
          </div>

          {loading ? (
            <LoadingSpinner label="Loading outpasses..." />
          ) : outpasses.length === 0 ? (
            <EmptyState icon={FileText} title="No outpass requests" description="No student outpasses match your filters." />
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Reg No</th>
                    <th>Reason &amp; Destination</th>
                    <th>From &rarr; To</th>
                    <th>Status</th>
                    <th>Guard Verified</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {outpasses.map((op) => {
                    const isPending = op.status === 'pending';
                    return (
                      <tr key={op.id}>
                        <td style={{ fontWeight: 600 }}>{op.student?.user?.name || '-'}</td>
                        <td><span className="badge badge-blue">{op.student?.regNo || '-'}</span></td>
                        <td>
                          <div style={{ fontWeight: 500 }}>{op.reason}</div>
                          {op.destination && <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>To: {op.destination}</div>}
                        </td>
                        <td style={{ fontSize: 12 }}>
                          {new Date(op.fromDate).toLocaleDateString()} &rarr; {new Date(op.toDate).toLocaleDateString()}
                        </td>
                        <td>
                          <StatusStamp status={op.status} />
                        </td>
                        <td>
                          {op.guardVerified ? (
                            <span className="badge badge-green">&#10003; Verified</span>
                          ) : (
                            <span className="badge badge-amber">Unverified</span>
                          )}
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                            {isPending && (
                              <>
                                <button
                                  className="btn btn-approve btn-sm"
                                  disabled={actingOn === op.id}
                                  onClick={() => decideOutpass(op.id, 'approve')}
                                >
                                  <Check size={14} /> Approve
                                </button>
                                <button
                                  className="btn btn-reject btn-sm"
                                  disabled={actingOn === op.id}
                                  onClick={() => decideOutpass(op.id, 'reject')}
                                >
                                  <X size={14} /> Reject
                                </button>
                              </>
                            )}
                            <button
                              className="btn btn-secondary btn-sm"
                              onClick={() => setSelectedOutpass(op)}
                            >
                              <Eye size={14} /> Details
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ============================================================
         CENTERED MODALS
         ============================================================ */}

      {/* MODAL: Student Details */}
      <StudentDetailsModal
        isOpen={Boolean(selectedStudentId)}
        onClose={() => setSelectedStudentId(null)}
        studentId={selectedStudentId}
      />

      {/* MODAL: Outpass Details */}
      <OutpassDetailsModal
        isOpen={Boolean(selectedOutpass)}
        onClose={() => setSelectedOutpass(null)}
        outpass={selectedOutpass}
      />

      {/* MODAL: Create Hostel Block */}
      <Modal isOpen={showHostelModal} onClose={() => setShowHostelModal(false)} title="Create Hostel Block">
        <form onSubmit={handleCreateHostel}>
          <div className="field">
            <label htmlFor="hName">Hostel Block Name <span className="required-star">*</span></label>
            <input
              id="hName"
              required
              placeholder="e.g. Block C / GH2"
              value={newHostelName}
              onChange={(e) => setNewHostelName(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 24 }}>
            <button className="btn btn-secondary" type="button" onClick={() => setShowHostelModal(false)}>Cancel</button>
            <button className="btn btn-primary" type="submit" disabled={submittingMgmt}>
              {submittingMgmt ? 'Creating...' : 'Create Block'}
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL: Create Room */}
      <Modal isOpen={showRoomModal} onClose={() => setShowRoomModal(false)} title="Create Hostel Room">
        <form onSubmit={handleCreateRoom}>
          <div className="field">
            <label htmlFor="rHostel">Target Hostel <span className="required-star">*</span></label>
            <select
              id="rHostel"
              required
              value={newRoomHostelId}
              onChange={(e) => setNewRoomHostelId(e.target.value)}
            >
              <option value="">Select Hostel...</option>
              {hostelsList.map((h) => (
                <option key={h.id} value={h.id}>{h.name}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="rNum">Room Number <span className="required-star">*</span></label>
            <input
              id="rNum"
              required
              placeholder="e.g. A204"
              value={newRoomNumber}
              onChange={(e) => setNewRoomNumber(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="rCap">Capacity (Beds) <span className="required-star">*</span></label>
            <input
              id="rCap"
              type="number"
              min="1"
              max="10"
              required
              value={newRoomCapacity}
              onChange={(e) => setNewRoomCapacity(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 24 }}>
            <button className="btn btn-secondary" type="button" onClick={() => setShowRoomModal(false)}>Cancel</button>
            <button className="btn btn-primary" type="submit" disabled={submittingMgmt}>
              {submittingMgmt ? 'Creating...' : 'Create Room'}
            </button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
};

export default WardenDashboard;

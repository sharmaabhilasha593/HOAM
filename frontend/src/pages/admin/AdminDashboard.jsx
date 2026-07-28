import { useState, useEffect, useCallback, useMemo } from 'react';
import Layout from '../../components/Layout';
import StatCard from '../../components/StatCard';
import StatusStamp from '../../components/StatusStamp';
import Modal from '../../components/Modal';
import EmptyState from '../../components/EmptyState';
import LoadingSpinner from '../../components/LoadingSpinner';
import StudentDetailsModal from '../../components/StudentDetailsModal';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import {
  Users,
  ShieldCheck,
  Shield,
  Building,
  Building2,
  BedDouble,
  FileText,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Edit,
  Filter,
  CheckCircle2,
  User,
  Eye,
} from 'lucide-react';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState('dashboard');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Modal for Student Details
  const [selectedStudentId, setSelectedStudentId] = useState(null);

  // Stats / Reports state
  const [reports, setReports] = useState({
    totalStudents: 0,
    totalWardens: 0,
    totalGuards: 0,
    totalHostels: 0,
    totalRooms: 0,
    occupiedRooms: 0,
    availableRooms: 0,
    pendingRoomRequests: 0,
    pendingOutpasses: 0,
  });

  // Data lists state
  const [students, setStudents] = useState([]);
  const [wardens, setWardens] = useState([]);
  const [guards, setGuards] = useState([]);
  const [hostels, setHostels] = useState([]);
  const [outpasses, setOutpasses] = useState([]);

  // Filters for Students tab (Requirement #8 & Admin 1)
  const [studentNameFilter, setStudentNameFilter] = useState('');
  const [studentHostelFilter, setStudentHostelFilter] = useState('All');
  const [studentRoomFilter, setStudentRoomFilter] = useState('');

  // Server-side paginated rooms & occupancy state (Requirement #9)
  const [occupancy, setOccupancy] = useState([]);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRoomsCount, setTotalRoomsCount] = useState(0);
  const [searchRoom, setSearchRoom] = useState('');
  const [searchStudent, setSearchStudent] = useState('');

  // Modals / Forms state (Requirement #2: Centered Modals)
  const [showWardenModal, setShowWardenModal] = useState(false);
  const [wardenForm, setWardenForm] = useState({ name: '', email: '', phone: '', password: '' });

  const [showGuardModal, setShowGuardModal] = useState(false);
  const [guardForm, setGuardForm] = useState({ name: '', email: '', phone: '', password: '' });

  const [showHostelModal, setShowHostelModal] = useState(false);
  const [hostelForm, setHostelForm] = useState({ name: '' });

  const [showRoomModal, setShowRoomModal] = useState(false);
  const [roomForm, setRoomForm] = useState({ hostelId: '', roomNumber: '', capacity: 2 });

  const [editRoomModal, setEditRoomModal] = useState(null);
  const [editRoomForm, setEditRoomForm] = useState({ roomNumber: '', capacity: 2 });

  const [submitting, setSubmitting] = useState(false);

  // Clear notifications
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

  // Data Loaders
  const loadReports = useCallback(async () => {
    try {
      const res = await api.get('/admin/reports');
      setReports(res.data);
    } catch (err) {
      console.error(err);
    }
  }, []);

  const loadWardens = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/wardens');
      setWardens(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadGuards = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/guards');
      setGuards(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/students');
      setStudents(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadHostels = useCallback(async () => {
    try {
      const res = await api.get('/admin/hostels');
      setHostels(res.data);
    } catch (err) {
      console.error(err);
    }
  }, []);

  const loadOccupancy = useCallback(
    async (currentPage = page, roomQuery = searchRoom, studentQuery = searchStudent) => {
      setLoading(true);
      try {
        const res = await api.get('/admin/occupancy', {
          params: {
            page: currentPage,
            limit,
            roomNumber: roomQuery,
            studentName: studentQuery,
          },
        });
        setOccupancy(res.data.occupancy || []);
        setPage(res.data.pagination.page || 1);
        setTotalPages(res.data.pagination.totalPages || 1);
        setTotalRoomsCount(res.data.pagination.totalRooms || 0);
      } catch (err) {
        console.error(err);
        setError('Could not load room occupancy data');
      } finally {
        setLoading(false);
      }
    },
    [limit, page, searchRoom, searchStudent]
  );

  const loadOutpasses = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/outpasses');
      setOutpasses(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    loadReports();
    loadHostels();
    if (tab === 'wardens') loadWardens();
    if (tab === 'guards') loadGuards();
    if (tab === 'students') loadStudents();
    if (tab === 'hostels') loadHostels();
    if (tab === 'rooms') {
      loadOccupancy(page, searchRoom, searchStudent);
    }
    if (tab === 'outpasses' || tab === 'reports' || tab === 'dashboard') {
      loadOutpasses();
    }
  }, [tab, page, loadReports, loadWardens, loadGuards, loadStudents, loadHostels, loadOccupancy, loadOutpasses, searchRoom, searchStudent]);

  // Handlers: Create Warden
  const handleCreateWarden = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/admin/wardens', wardenForm);
      notify('Warden created successfully!');
      setShowWardenModal(false);
      setWardenForm({ name: '', email: '', phone: '', password: '' });
      loadWardens();
      loadReports();
    } catch (err) {
      notify(err.response?.data?.message || 'Failed to create warden', true);
    } finally {
      setSubmitting(false);
    }
  };

  // Handlers: Create Guard
  const handleCreateGuard = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/admin/guards', guardForm);
      notify('Guard created successfully!');
      setShowGuardModal(false);
      setGuardForm({ name: '', email: '', phone: '', password: '' });
      loadGuards();
      loadReports();
    } catch (err) {
      notify(err.response?.data?.message || 'Failed to create guard', true);
    } finally {
      setSubmitting(false);
    }
  };

  // Handlers: Delete User (Warden / Guard)
  const handleDeleteUser = async (userId, roleName) => {
    if (!window.confirm(`Are you sure you want to delete this ${roleName}?`)) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      notify(`${roleName} deleted successfully!`);
      if (roleName === 'warden') loadWardens();
      if (roleName === 'guard') loadGuards();
      loadReports();
    } catch (err) {
      notify(err.response?.data?.message || `Failed to delete ${roleName}`, true);
    }
  };

  // Handlers: Create Hostel
  const handleCreateHostel = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/admin/hostels', hostelForm);
      notify('Hostel created successfully!');
      setShowHostelModal(false);
      setHostelForm({ name: '' });
      loadHostels();
      loadReports();
    } catch (err) {
      notify(err.response?.data?.message || 'Failed to create hostel', true);
    } finally {
      setSubmitting(false);
    }
  };

  // Handlers: Delete Hostel
  const handleDeleteHostel = async (hostelId) => {
    if (!window.confirm('Deleting a hostel will remove all its associated rooms. Continue?')) return;
    try {
      await api.delete(`/admin/hostels/${hostelId}`);
      notify('Hostel deleted successfully!');
      loadHostels();
      loadReports();
    } catch (err) {
      notify(err.response?.data?.message || 'Failed to delete hostel', true);
    }
  };

  // Handlers: Create Room
  const handleCreateRoom = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/admin/rooms', roomForm);
      notify('Room created successfully!');
      setShowRoomModal(false);
      setRoomForm({ hostelId: '', roomNumber: '', capacity: 2 });
      loadHostels();
      loadOccupancy(page, searchRoom, searchStudent);
      loadReports();
    } catch (err) {
      notify(err.response?.data?.message || 'Failed to create room', true);
    } finally {
      setSubmitting(false);
    }
  };

  // Handlers: Delete Room
  const handleDeleteRoom = async (roomId) => {
    if (!window.confirm('Are you sure you want to delete this room?')) return;
    try {
      await api.delete(`/admin/rooms/${roomId}`);
      notify('Room deleted successfully!');
      loadOccupancy(page, searchRoom, searchStudent);
      loadReports();
    } catch (err) {
      notify(err.response?.data?.message || 'Failed to delete room', true);
    }
  };

  // Handlers: Update Room
  const handleUpdateRoom = async (e) => {
    e.preventDefault();
    if (!editRoomModal) return;
    setSubmitting(true);
    try {
      await api.patch(`/admin/rooms/${editRoomModal.id}`, editRoomForm);
      notify('Room updated successfully!');
      setEditRoomModal(null);
      loadOccupancy(page, searchRoom, searchStudent);
      loadReports();
    } catch (err) {
      notify(err.response?.data?.message || 'Failed to update room', true);
    } finally {
      setSubmitting(false);
    }
  };

  // Handlers: Pagination & Search for Room Occupancy
  const handleSearchRoomChange = (e) => {
    const val = e.target.value;
    setSearchRoom(val);
    setPage(1);
    loadOccupancy(1, val, searchStudent);
  };

  const handleSearchStudentChange = (e) => {
    const val = e.target.value;
    setSearchStudent(val);
    setPage(1);
    loadOccupancy(1, searchRoom, val);
  };

  const handlePrevPage = () => {
    if (page > 1) {
      const p = page - 1;
      setPage(p);
      loadOccupancy(p, searchRoom, searchStudent);
    }
  };

  const handleNextPage = () => {
    if (page < totalPages) {
      const p = page + 1;
      setPage(p);
      loadOccupancy(p, searchRoom, searchStudent);
    }
  };

  // Filtered Students list (Requirement #8 & Admin 1)
  const filteredStudents = useMemo(() => {
    return students.filter((st) => {
      const nameMatch =
        !studentNameFilter.trim() ||
        (st.name || '').toLowerCase().includes(studentNameFilter.toLowerCase().trim());
      const hostelMatch =
        studentHostelFilter === 'All' ||
        st.student?.currentRoom?.hostel?.name === studentHostelFilter;
      const roomMatch =
        !studentRoomFilter ||
        (st.student?.currentRoom?.roomNumber || '').toLowerCase().includes(studentRoomFilter.toLowerCase());
      return nameMatch && hostelMatch && roomMatch;
    });
  }, [students, studentNameFilter, studentHostelFilter, studentRoomFilter]);

  const getPageTitle = () => {
    switch (tab) {
      case 'dashboard': return 'Overview Dashboard';
      case 'students': return 'Student Management';
      case 'wardens': return 'Warden Administration';
      case 'guards': return 'Security Guard Roster';
      case 'hostels': return 'Hostel Blocks';
      case 'rooms': return 'Rooms & Occupancy';
      case 'outpasses': return 'Outpasses & Audit';
      case 'reports': return 'System Reports';
      default: return 'Admin Control Center';
    }
  };

  return (
    <Layout activeTab={tab} onTabSelect={setTab} pageTitle={getPageTitle()} pageSubtitle="Manage hostel infrastructure, staff provisioning & system audits">
      {/* Notifications */}
      {error && <div className="card" style={{ borderLeft: '4px solid var(--danger)', color: 'var(--danger)', padding: 14, marginBottom: 20 }}>{error}</div>}
      {successMsg && <div className="card" style={{ borderLeft: '4px solid var(--success)', color: 'var(--success)', padding: 14, marginBottom: 20 }}>{successMsg}</div>}

      {/* Navigation Segmented Tabs */}
      <div className="tabs">
        <button className={`tab ${tab === 'dashboard' ? 'active' : ''}`} onClick={() => setTab('dashboard')}>
          Dashboard
        </button>
        <button className={`tab ${tab === 'students' ? 'active' : ''}`} onClick={() => setTab('students')}>
          Students
        </button>
        <button className={`tab ${tab === 'wardens' ? 'active' : ''}`} onClick={() => setTab('wardens')}>
          Wardens
        </button>
        <button className={`tab ${tab === 'guards' ? 'active' : ''}`} onClick={() => setTab('guards')}>
          Guards
        </button>
        <button className={`tab ${tab === 'hostels' ? 'active' : ''}`} onClick={() => setTab('hostels')}>
          Hostels
        </button>
        <button className={`tab ${tab === 'rooms' ? 'active' : ''}`} onClick={() => setTab('rooms')}>
          Rooms &amp; Occupancy
        </button>
        <button className={`tab ${tab === 'outpasses' ? 'active' : ''}`} onClick={() => setTab('outpasses')}>
          Outpasses &amp; Audit
        </button>
      </div>

      {/* 1. DASHBOARD OVERVIEW TAB */}
      {tab === 'dashboard' && (
        <div>
          <div className="stat-row">
            <StatCard icon={Users} label="Total Students" value={reports.totalStudents} tone="blue" sub="Registered accounts" />
            <StatCard icon={ShieldCheck} label="System Wardens" value={reports.totalWardens} tone="purple" sub="Hostel supervisors" />
            <StatCard icon={Shield} label="Security Guards" value={reports.totalGuards} tone="green" sub="Gatekeepers" />
            <StatCard icon={Building2} label="Hostel Blocks" value={reports.totalHostels} tone="amber" sub="Infrastructure" />
          </div>

          <div className="stat-row">
            <StatCard icon={BedDouble} label="Total Rooms" value={reports.totalRooms} tone="blue" />
            <StatCard icon={CheckCircle2} label="Occupied Rooms" value={reports.occupiedRooms} tone="green" />
            <StatCard icon={Building} label="Available Rooms" value={reports.availableRooms} tone="amber" />
            <StatCard icon={FileText} label="Pending Outpasses" value={reports.pendingOutpasses} tone="red" />
          </div>

          <div className="card" style={{ marginTop: 24 }}>
            <div className="card-title">
              <span>Quick Staff &amp; Hostel Actions</span>
            </div>
            <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>
              Use the shortcuts below to provision new Wardens, Guards, or Hostel blocks instantly.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <button className="btn btn-primary" onClick={() => { setTab('wardens'); setShowWardenModal(true); }}>
                <Plus size={16} /> Create Warden
              </button>
              <button className="btn btn-primary" onClick={() => { setTab('guards'); setShowGuardModal(true); }}>
                <Plus size={16} /> Create Guard
              </button>
              <button className="btn btn-secondary" onClick={() => { setTab('hostels'); setShowHostelModal(true); }}>
                <Plus size={16} /> Create Hostel Block
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. STUDENTS TAB (With Requirement #8 Hostel & Room Filters) */}
      {tab === 'students' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Registered Students ({filteredStudents.length})</h3>
              <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text-muted)' }}>View and filter student records and current room assignments.</p>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={loadStudents}>
              <RefreshCw size={14} /> Refresh
            </button>
          </div>

          {/* Filters Bar (Requirement #8 & Admin 1) */}
          <div className="filter-bar">
            <div className="filter-group">
              <Search size={16} style={{ color: 'var(--text-muted)' }} />
              <span className="filter-label">Student Name:</span>
              <input
                type="text"
                placeholder="Search by name..."
                value={studentNameFilter}
                onChange={(e) => setStudentNameFilter(e.target.value)}
                style={{ width: 180 }}
              />
            </div>

            <div className="filter-group">
              <Filter size={16} style={{ color: 'var(--text-muted)' }} />
              <span className="filter-label">Hostel:</span>
              <select
                value={studentHostelFilter}
                onChange={(e) => setStudentHostelFilter(e.target.value)}
                style={{ width: 160 }}
              >
                <option value="All">All Hostels</option>
                {hostels.map((h) => (
                  <option key={h.id} value={h.name}>{h.name}</option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <span className="filter-label">Room Number:</span>
              <input
                type="text"
                placeholder="Search room..."
                value={studentRoomFilter}
                onChange={(e) => setStudentRoomFilter(e.target.value)}
                style={{ width: 160 }}
              />
            </div>
          </div>

          {loading ? (
            <LoadingSpinner label="Fetching student roster..." />
          ) : filteredStudents.length === 0 ? (
            <EmptyState icon={Users} title="No students found" description="No student records match the active filter criteria." />
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Student Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Reg No</th>
                    <th>Branch</th>
                    <th>Semester</th>
                    <th>Current Room</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((st) => (
                    <tr key={st.id}>
                      <td>
                        <button
                          style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontWeight: 600, padding: 0, textDecoration: 'underline' }}
                          onClick={() => setSelectedStudentId(st.id)}
                        >
                          {st.name}
                        </button>
                      </td>
                      <td>{st.email}</td>
                      <td>{st.phone || '-'}</td>
                      <td><span className="badge badge-blue">{st.student?.regNo || '-'}</span></td>
                      <td>{st.student?.branch || '-'}</td>
                      <td>Sem {st.student?.semester || '-'}</td>
                      <td>
                        {st.student?.currentRoom ? (
                          <span className="badge badge-green">
                            {st.student.currentRoom.hostel?.name} - {st.student.currentRoom.roomNumber}
                          </span>
                        ) : (
                          <span className="badge badge-amber">Unassigned</span>
                        )}
                      </td>
                      <td>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => setSelectedStudentId(st.id)}
                        >
                          <Eye size={14} /> Student Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 3. WARDENS TAB */}
      {tab === 'wardens' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>System Wardens ({wardens.length})</h3>
              <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text-muted)' }}>Manage hostel warden staff access.</p>
            </div>
            <button className="btn btn-primary" onClick={() => setShowWardenModal(true)}>
              <Plus size={16} /> Add Warden
            </button>
          </div>

          {loading ? (
            <LoadingSpinner label="Loading warden roster..." />
          ) : wardens.length === 0 ? (
            <EmptyState
              icon={ShieldCheck}
              title="No wardens registered"
              description="Click 'Add Warden' to create your first warden account."
              actionLabel="Add Warden"
              onAction={() => setShowWardenModal(true)}
            />
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Role</th>
                    <th>Created At</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {wardens.map((w) => (
                    <tr key={w.id}>
                      <td>#{w.id}</td>
                      <td style={{ fontWeight: 600 }}>{w.name}</td>
                      <td>{w.email}</td>
                      <td>{w.phone || '-'}</td>
                      <td><span className="badge badge-purple">{w.role}</span></td>
                      <td>{new Date(w.createdAt).toLocaleDateString()}</td>
                      <td>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDeleteUser(w.id, 'warden')}>
                          <Trash2 size={14} /> Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 4. GUARDS TAB */}
      {tab === 'guards' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Security Guards ({guards.length})</h3>
              <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text-muted)' }}>Manage gatekeeper staff accounts.</p>
            </div>
            <button className="btn btn-primary" onClick={() => setShowGuardModal(true)}>
              <Plus size={16} /> Add Guard
            </button>
          </div>

          {loading ? (
            <LoadingSpinner label="Loading security guard roster..." />
          ) : guards.length === 0 ? (
            <EmptyState
              icon={Shield}
              title="No security guards registered"
              description="Click 'Add Guard' to provision your first gatekeeper account."
              actionLabel="Add Guard"
              onAction={() => setShowGuardModal(true)}
            />
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Role</th>
                    <th>Created At</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {guards.map((g) => (
                    <tr key={g.id}>
                      <td>#{g.id}</td>
                      <td style={{ fontWeight: 600 }}>{g.name}</td>
                      <td>{g.email}</td>
                      <td>{g.phone || '-'}</td>
                      <td><span className="badge badge-green">{g.role}</span></td>
                      <td>{new Date(g.createdAt).toLocaleDateString()}</td>
                      <td>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDeleteUser(g.id, 'guard')}>
                          <Trash2 size={14} /> Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 5. HOSTELS TAB */}
      {tab === 'hostels' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Hostel Blocks ({hostels.length})</h3>
              <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text-muted)' }}>Manage residential hostel buildings and blocks.</p>
            </div>
            <button className="btn btn-primary" onClick={() => setShowHostelModal(true)}>
              <Plus size={16} /> Add Hostel Block
            </button>
          </div>

          {hostels.length === 0 ? (
            <EmptyState
              icon={Building2}
              title="No hostel blocks created"
              description="Create a hostel block first to start assigning rooms."
              actionLabel="Add Hostel Block"
              onAction={() => setShowHostelModal(true)}
            />
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Hostel Name</th>
                    <th>Rooms Count</th>
                    <th>Occupied Rooms</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {hostels.map((h) => {
                    const roomCount = h.rooms?.length || 0;
                    const occupiedCount = h.rooms?.filter((r) => r.occupants?.length > 0).length || 0;
                    return (
                      <tr key={h.id}>
                        <td>#{h.id}</td>
                        <td style={{ fontWeight: 600 }}>{h.name}</td>
                        <td><span className="badge badge-blue">{roomCount} rooms</span></td>
                        <td><span className="badge badge-green">{occupiedCount} occupied</span></td>
                        <td>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDeleteHostel(h.id)}>
                            <Trash2 size={14} /> Delete Block
                          </button>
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

      {/* 6. ROOMS & OCCUPANCY TAB (With Requirement #9 Server-Side Pagination) */}
      {tab === 'rooms' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Rooms &amp; Occupancy</h3>
              <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text-muted)' }}>
                Total Rooms: <strong>{totalRoomsCount}</strong> | Showing max 20 rooms per page
              </p>
            </div>
            <button className="btn btn-primary" onClick={() => setShowRoomModal(true)}>
              <Plus size={16} /> Add Room
            </button>
          </div>

          {/* Search Controls (Requirement #9) */}
          <div className="filter-bar">
            <div className="filter-group" style={{ flex: 1, minWidth: 200 }}>
              <Search size={16} style={{ color: 'var(--text-muted)' }} />
              <input
                type="text"
                placeholder="Search Room Number (e.g. 101)..."
                value={searchRoom}
                onChange={handleSearchRoomChange}
                style={{ width: '100%' }}
              />
            </div>
            <div className="filter-group" style={{ flex: 1, minWidth: 200 }}>
              <User size={16} style={{ color: 'var(--text-muted)' }} />
              <input
                type="text"
                placeholder="Search Student Name..."
                value={searchStudent}
                onChange={handleSearchStudentChange}
                style={{ width: '100%' }}
              />
            </div>
          </div>

          {loading ? (
            <LoadingSpinner label="Loading room occupancy grid..." />
          ) : occupancy.length === 0 ? (
            <EmptyState icon={BedDouble} title="No rooms found" description="No rooms match your search query." />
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
                    {occupancy.map((row, idx) => (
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
                            <button
                              className="btn btn-secondary btn-sm"
                              onClick={() => {
                                setEditRoomModal({ id: row.roomId });
                                setEditRoomForm({ roomNumber: row.roomNumber, capacity: row.capacity });
                              }}
                            >
                              <Edit size={14} /> Edit
                            </button>
                            <button className="btn btn-danger btn-sm" onClick={() => handleDeleteRoom(row.roomId)}>
                              <Trash2 size={14} /> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Server-side Pagination Footer (Requirement #9) */}
              <div className="pagination-footer">
                <div className="pagination-info">
                  Page <strong>{page}</strong> of <strong>{totalPages}</strong> ({totalRoomsCount} total rooms)
                </div>
                <div className="pagination-controls">
                  <button className="btn btn-secondary btn-sm" disabled={page <= 1 || loading} onClick={handlePrevPage}>
                    &larr; Previous
                  </button>
                  <button className="btn btn-secondary btn-sm" disabled={page >= totalPages || loading} onClick={handleNextPage}>
                    Next &rarr;
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* 7. OUTPASSES & AUDIT TAB */}
      {tab === 'outpasses' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Outpass Verification &amp; Audit Trail</h3>
              <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text-muted)' }}>System-wide outpass history and security guard verification states.</p>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={loadOutpasses}>
              <RefreshCw size={14} /> Refresh Logs
            </button>
          </div>

          {loading ? (
            <LoadingSpinner label="Loading outpass audit log..." />
          ) : outpasses.length === 0 ? (
            <EmptyState icon={FileText} title="No outpasses found" description="No outpass records have been created yet." />
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Reg No</th>
                    <th>Reason &amp; Destination</th>
                    <th>Dates</th>
                    <th>Warden Status</th>
                    <th>Guard Verified</th>
                    <th>Verified By</th>
                    <th>Verified At</th>
                  </tr>
                </thead>
                <tbody>
                  {outpasses.map((op) => (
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
                      <td>{op.verifiedBy?.name || '-'}</td>
                      <td style={{ fontSize: 12 }}>{op.verifiedAt ? new Date(op.verifiedAt).toLocaleString() : '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ============================================================
         CENTERED MODALS (Requirement #2)
         ============================================================ */}

      {/* MODAL: Create Warden */}
      <Modal isOpen={showWardenModal} onClose={() => setShowWardenModal(false)} title="Create Warden Account">
        <form onSubmit={handleCreateWarden}>
          <div className="field">
            <label htmlFor="wName">Full Name <span className="required-star">*</span></label>
            <input id="wName" required value={wardenForm.name} onChange={(e) => setWardenForm({ ...wardenForm, name: e.target.value })} placeholder="Enter warden name" />
          </div>
          <div className="field">
            <label htmlFor="wEmail">Email Address <span className="required-star">*</span></label>
            <input id="wEmail" type="email" required value={wardenForm.email} onChange={(e) => setWardenForm({ ...wardenForm, email: e.target.value })} placeholder="warden@institution.edu" />
          </div>
          <div className="field">
            <label htmlFor="wPhone">Phone Number <span className="required-star">*</span></label>
            <input id="wPhone" required value={wardenForm.phone} onChange={(e) => setWardenForm({ ...wardenForm, phone: e.target.value })} placeholder="Enter phone number" />
          </div>
          <div className="field">
            <label htmlFor="wPass">Password <span className="required-star">*</span></label>
            <input id="wPass" type="password" required minLength={6} value={wardenForm.password} onChange={(e) => setWardenForm({ ...wardenForm, password: e.target.value })} placeholder="At least 6 characters" />
          </div>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 24 }}>
            <button className="btn btn-secondary" type="button" onClick={() => setShowWardenModal(false)}>Cancel</button>
            <button className="btn btn-primary" type="submit" disabled={submitting}>
              {submitting ? 'Creating...' : 'Create Warden'}
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL: Create Guard */}
      <Modal isOpen={showGuardModal} onClose={() => setShowGuardModal(false)} title="Create Security Guard Account">
        <form onSubmit={handleCreateGuard}>
          <div className="field">
            <label htmlFor="gName">Full Name <span className="required-star">*</span></label>
            <input id="gName" required value={guardForm.name} onChange={(e) => setGuardForm({ ...guardForm, name: e.target.value })} placeholder="Enter guard name" />
          </div>
          <div className="field">
            <label htmlFor="gEmail">Email Address <span className="required-star">*</span></label>
            <input id="gEmail" type="email" required value={guardForm.email} onChange={(e) => setGuardForm({ ...guardForm, email: e.target.value })} placeholder="guard@institution.edu" />
          </div>
          <div className="field">
            <label htmlFor="gPhone">Phone Number <span className="required-star">*</span></label>
            <input id="gPhone" required value={guardForm.phone} onChange={(e) => setGuardForm({ ...guardForm, phone: e.target.value })} placeholder="Enter phone number" />
          </div>
          <div className="field">
            <label htmlFor="gPass">Password <span className="required-star">*</span></label>
            <input id="gPass" type="password" required minLength={6} value={guardForm.password} onChange={(e) => setGuardForm({ ...guardForm, password: e.target.value })} placeholder="At least 6 characters" />
          </div>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 24 }}>
            <button className="btn btn-secondary" type="button" onClick={() => setShowGuardModal(false)}>Cancel</button>
            <button className="btn btn-primary" type="submit" disabled={submitting}>
              {submitting ? 'Creating...' : 'Create Guard'}
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL: Create Hostel */}
      <Modal isOpen={showHostelModal} onClose={() => setShowHostelModal(false)} title="Create Hostel Block">
        <form onSubmit={handleCreateHostel}>
          <div className="field">
            <label htmlFor="hName">Hostel Block Name <span className="required-star">*</span></label>
            <input id="hName" required placeholder="e.g. Block A / GH1" value={hostelForm.name} onChange={(e) => setHostelForm({ name: e.target.value })} />
          </div>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 24 }}>
            <button className="btn btn-secondary" type="button" onClick={() => setShowHostelModal(false)}>Cancel</button>
            <button className="btn btn-primary" type="submit" disabled={submitting}>
              {submitting ? 'Creating...' : 'Create Block'}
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
              value={roomForm.hostelId}
              onChange={(e) => setRoomForm({ ...roomForm, hostelId: e.target.value })}
            >
              <option value="">Select Hostel Block...</option>
              {hostels.map((h) => (
                <option key={h.id} value={h.id}>{h.name}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="rNum">Room Number <span className="required-star">*</span></label>
            <input
              id="rNum"
              required
              placeholder="e.g. 101"
              value={roomForm.roomNumber}
              onChange={(e) => setRoomForm({ ...roomForm, roomNumber: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="rCap">Bed Capacity <span className="required-star">*</span></label>
            <input
              id="rCap"
              type="number"
              min="1"
              max="10"
              required
              value={roomForm.capacity}
              onChange={(e) => setRoomForm({ ...roomForm, capacity: e.target.value })}
            />
          </div>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 24 }}>
            <button className="btn btn-secondary" type="button" onClick={() => setShowRoomModal(false)}>Cancel</button>
            <button className="btn btn-primary" type="submit" disabled={submitting}>
              {submitting ? 'Creating...' : 'Create Room'}
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL: Edit Room */}
      <Modal isOpen={!!editRoomModal} onClose={() => setEditRoomModal(null)} title="Edit Room Details">
        <form onSubmit={handleUpdateRoom}>
          <div className="field">
            <label htmlFor="eNum">Room Number <span className="required-star">*</span></label>
            <input
              id="eNum"
              required
              value={editRoomForm.roomNumber}
              onChange={(e) => setEditRoomForm({ ...editRoomForm, roomNumber: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="eCap">Bed Capacity <span className="required-star">*</span></label>
            <input
              id="eCap"
              type="number"
              min="1"
              max="10"
              required
              value={editRoomForm.capacity}
              onChange={(e) => setEditRoomForm({ ...editRoomForm, capacity: e.target.value })}
            />
          </div>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 24 }}>
            <button className="btn btn-secondary" type="button" onClick={() => setEditRoomModal(null)}>Cancel</button>
            <button className="btn btn-primary" type="submit" disabled={submitting}>
              {submitting ? 'Updating...' : 'Update Room'}
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL: Student Details */}
      <StudentDetailsModal
        isOpen={Boolean(selectedStudentId)}
        onClose={() => setSelectedStudentId(null)}
        studentId={selectedStudentId}
      />
    </Layout>
  );
};

export default AdminDashboard;

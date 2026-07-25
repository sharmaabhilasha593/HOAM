import { useEffect, useState, useMemo } from 'react';
import Layout from '../../components/Layout';
import StatusStamp from '../../components/StatusStamp';
import StatCard from '../../components/StatCard';
import EmptyState from '../../components/EmptyState';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../services/api.js';
import {
  Shield,
  Search,
  CheckCircle2,
  Clock,
  RefreshCw,
  FileText,
  UserCheck,
  Building,
} from 'lucide-react';

const GuardDashboard = () => {
  const [outpasses, setOutpasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [verifyingId, setVerifyingId] = useState(null);

  // Search filter
  const [searchQuery, setSearchQuery] = useState('');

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

  const loadOutpasses = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/guard/outpasses');
      setOutpasses(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load outpasses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOutpasses();
  }, []);

  const handleVerify = async (outpassId) => {
    setVerifyingId(outpassId);
    try {
      await api.patch(`/guard/verify-outpass/${outpassId}`);
      notify('Student exit verified successfully at main gate!');
      await loadOutpasses();
    } catch (err) {
      notify(err.response?.data?.message || 'Failed to verify outpass', true);
    } finally {
      setVerifyingId(null);
    }
  };

  // Filtered outpasses by search query (Student name, Reg No, or Reason)
  const filteredOutpasses = useMemo(() => {
    if (!searchQuery.trim()) return outpasses;
    const q = searchQuery.toLowerCase();
    return outpasses.filter((op) => {
      const name = (op.student?.user?.name || '').toLowerCase();
      const reg = (op.student?.regNo || '').toLowerCase();
      const reason = (op.reason || '').toLowerCase();
      return name.includes(q) || reg.includes(q) || reason.includes(q);
    });
  }, [outpasses, searchQuery]);

  const verifiedCount = outpasses.filter((o) => o.guardVerified).length;
  const pendingVerificationCount = outpasses.filter((o) => o.status === 'approved' && !o.guardVerified).length;

  return (
    <Layout activeTab="outpasses" pageTitle="Security Gatekeeper Portal" pageSubtitle="Verify warden-approved student outpasses at the main entrance gate">
      {/* Notifications */}
      {error && <div className="card" style={{ borderLeft: '4px solid var(--danger)', color: 'var(--danger)', padding: 14, marginBottom: 20 }}>{error}</div>}
      {successMsg && <div className="card" style={{ borderLeft: '4px solid var(--success)', color: 'var(--success)', padding: 14, marginBottom: 20 }}>{successMsg}</div>}

      {/* KPI Stats */}
      <div className="stat-row">
        <StatCard icon={FileText} label="Total Outpasses" value={outpasses.length} tone="blue" sub="Warden approved" />
        <StatCard icon={Clock} label="Awaiting Gate Exit" value={pendingVerificationCount} tone="amber" sub="Ready for verification" />
        <StatCard icon={CheckCircle2} label="Verified Exits" value={verifiedCount} tone="green" sub="Gate logs stamped" />
      </div>

      {/* Outpass Roster Card */}
      <div className="card" style={{ marginTop: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Approved Gate Passes ({filteredOutpasses.length})</h3>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text-muted)' }}>Scan or search student registration details before granting exit.</p>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={loadOutpasses}>
            <RefreshCw size={14} /> Refresh Gate List
          </button>
        </div>

        {/* Search Bar */}
        <div className="filter-bar">
          <div className="filter-group" style={{ flex: 1 }}>
            <Search size={16} style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Search Student Name, Reg No, or Destination..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ width: '100%' }}
            />
          </div>
        </div>

        {loading ? (
          <LoadingSpinner label="Fetching approved gate passes..." />
        ) : filteredOutpasses.length === 0 ? (
          <EmptyState
            icon={Shield}
            title="No gate passes found"
            description="No outpasses match your search query."
          />
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Reg No</th>
                  <th>Reason &amp; Destination</th>
                  <th>Valid Dates</th>
                  <th>Warden Approval</th>
                  <th>Gate Verification Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredOutpasses.map((op) => (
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
                        <span className="badge badge-green">&#10003; Exit Verified</span>
                      ) : (
                        <span className="badge badge-amber">Pending Gate Verification</span>
                      )}
                    </td>
                    <td>
                      {op.guardVerified ? (
                        <span style={{ fontSize: 12, color: 'var(--success-text)', fontWeight: 600 }}>
                          Verified by {op.verifiedBy?.name || 'Guard'}
                        </span>
                      ) : (
                        <button
                          className="btn btn-primary btn-sm"
                          disabled={verifyingId === op.id}
                          onClick={() => handleVerify(op.id)}
                        >
                          <UserCheck size={14} /> {verifyingId === op.id ? 'Verifying...' : 'Verify Exit'}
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
    </Layout>
  );
};

export default GuardDashboard;

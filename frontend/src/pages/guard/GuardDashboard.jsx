import { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import api from '../../services/api.js';

const GuardDashboard = () => {
  const [outpasses, setOutpasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [regNo, setRegNo] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [result, setResult] = useState(null);

  const loadApproved = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/guard/outpasses');
      setOutpasses(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load outpasses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadApproved(); }, []);

  const handleVerify = async (e) => {
    e.preventDefault();
    setVerifying(true);
    setResult(null);
    try {
      const { data } = await api.get(`/guard/outpasses/verify/${encodeURIComponent(regNo)}`);
      setResult(data);
    } catch (err) {
      // 404 still carries a useful body from the backend
      setResult(err.response?.data || { valid: false, message: 'Verification failed' });
    } finally {
      setVerifying(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="page">
        <h1>Guard Dashboard</h1>
        <p className="help-text" style={{ marginTop: -8, marginBottom: 20 }}>
          Read-only — guards can view and verify outpasses but cannot approve, reject, or edit anything.
        </p>

        <div className="card">
          <h3>Verify a student</h3>
          <form onSubmit={handleVerify} style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
            <div className="field" style={{ flex: 1, marginBottom: 0 }}>
              <label htmlFor="regNo">Registration number</label>
              <input id="regNo" required value={regNo} onChange={(e) => setRegNo(e.target.value)} placeholder="e.g. 21CS01" />
            </div>
            <button className="btn btn-primary" disabled={verifying}>{verifying ? 'Checking…' : 'Verify'}</button>
          </form>

          {result && (
            <div
              style={{
                marginTop: 14,
                padding: '12px 14px',
                borderRadius: 4,
                background: result.valid ? 'rgba(47,122,79,0.08)' : 'rgba(166,54,44,0.08)',
                color: result.valid ? 'var(--stamp-green)' : 'var(--stamp-red)',
                fontWeight: 500,
              }}
            >
              {result.valid
                ? `Valid outpass — ${result.outpass.student.user.name} (${result.outpass.student.regNo}) may exit until ${new Date(result.outpass.toDate).toLocaleString()}.`
                : result.message}
            </div>
          )}
        </div>

        <div className="card">
          <h3>Currently approved outpasses</h3>
          {loading ? (
            <p className="help-text">Loading…</p>
          ) : error ? (
            <p className="error-text">{error}</p>
          ) : outpasses.length === 0 ? (
            <div className="empty-state">No approved outpasses right now.</div>
          ) : (
            outpasses.map((o) => (
              <div className="request-row" key={o.id}>
                <div className="request-main">
                  <div className="request-title">{o.student.user.name} <span className="mono help-text">{o.student.regNo}</span></div>
                  <div className="request-meta">
                    {o.reason} · {new Date(o.fromDate).toLocaleString()} → {new Date(o.toDate).toLocaleString()}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
};

export default GuardDashboard;
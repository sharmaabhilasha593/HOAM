// import { useEffect, useState } from 'react';
// import Navbar from '../../components/Navbar';
// import api from '../../services/api.js';

// const GuardDashboard = () => {
//   const [outpasses, setOutpasses] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState('');

//   const [regNo, setRegNo] = useState('');
//   const [verifying, setVerifying] = useState(false);
//   const [result, setResult] = useState(null);
//   const [verifyingId, setVerifyingId] = useState(null);

//   const loadApproved = async () => {
//     setLoading(true);
//     setError('');
//     try {
//       const { data } = await api.get('/guard/outpasses');
//       setOutpasses(data);
//     } catch (err) {
//       setError(err.response?.data?.message || 'Could not load outpasses');
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => { loadApproved(); }, []);

//   const handleVerify = async (e) => {
//     e.preventDefault();
//     setVerifying(true);
//     setResult(null);
//     try {
//       const { data } = await api.get(`/guard/outpasses/verify/${encodeURIComponent(regNo)}`);
//       setResult(data);
//     } catch (err) {
//       // 404 still carries a useful body from the backend
//       setResult(err.response?.data || { valid: false, message: 'Verification failed' });
//     } finally {
//       setVerifying(false);
//     }
//   };

//   const handleVerifyById = async (id) => {
//     setVerifyingId(id);
//     try {
//       const { data } = await api.patch(`/guard/outpasses/${id}/verify`);
//       await loadApproved();
//       if (result && result.outpass && result.outpass.id === id) {
//         setResult({
//           valid: true,
//           outpass: data.outpass,
//         });
//       }
//     } catch (err) {
//       alert(err.response?.data?.message || 'Verification failed');
//     } finally {
//       setVerifyingId(null);
//     }
//   };

//   return (
//     <>
//       <Navbar />
//       <div className="page">
//         <h1>Guard Dashboard</h1>
//         <p className="help-text" style={{ marginTop: -8, marginBottom: 20 }}>
//           Read-only — guards can view and verify outpasses but cannot approve, reject, or edit anything.
//         </p>

//         <div className="card">
//           <h3>Verify a student</h3>
//           <form onSubmit={handleVerify} style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
//             <div className="field" style={{ flex: 1, marginBottom: 0 }}>
//               <label htmlFor="regNo">Registration number</label>
//               <input id="regNo" required value={regNo} onChange={(e) => setRegNo(e.target.value)} placeholder="e.g. 21CS01" />
//             </div>
//             <button className="btn btn-primary" disabled={verifying}>{verifying ? 'Checking…' : 'Verify'}</button>
//           </form>

//           {result && (
//             <div
//               style={{
//                 marginTop: 14,
//                 padding: '12px 14px',
//                 borderRadius: 4,
//                 background: result.valid ? 'rgba(47,122,79,0.08)' : 'rgba(166,54,44,0.08)',
//                 color: result.valid ? 'var(--stamp-green)' : 'var(--stamp-red)',
//                 fontWeight: 500,
//               }}
//             >
//               {result.valid ? (
//                 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
//                   <div>
//                     <div>
//                       Valid outpass — {result.outpass.student.user.name} ({result.outpass.student.regNo}) may exit until {new Date(result.outpass.toDate).toLocaleString()}.
//                     </div>
//                     {result.outpass.guardVerified ? (
//                       <div style={{ fontSize: '13px', marginTop: 4, color: 'var(--stamp-green)' }}>
//                         ✓ Already verified at gate by {result.outpass.verifiedBy?.name || 'guard'} at {new Date(result.outpass.verifiedAt).toLocaleString()}
//                       </div>
//                     ) : (
//                       <div style={{ fontSize: '13px', marginTop: 4, color: 'var(--ink-soft)' }}>
//                         Pending gate verification
//                       </div>
//                     )}
//                   </div>
//                   {!result.outpass.guardVerified && (
//                     <button
//                       className="btn btn-primary"
//                       style={{ padding: '6px 12px', fontSize: '13px' }}
//                       disabled={verifyingId === result.outpass.id || new Date() > new Date(result.outpass.toDate)}
//                       onClick={() => handleVerifyById(result.outpass.id)}
//                     >
//                       {new Date() > new Date(result.outpass.toDate) ? 'Expired' : (verifyingId === result.outpass.id ? 'Verifying...' : 'Verify Exit')}
//                     </button>
//                   )}
//                 </div>
//               ) : (
//                 result.message
//               )}
//             </div>
//           )}
//         </div>

//         <div className="card">
//           <h3>Currently approved outpasses</h3>
//           {loading ? (
//             <p className="help-text">Loading…</p>
//           ) : error ? (
//             <p className="error-text">{error}</p>
//           ) : outpasses.length === 0 ? (
//             <div className="empty-state">No approved outpasses right now.</div>
//           ) : (
//             outpasses.map((o) => (
//               <div className="request-row" key={o.id}>
//                 <div className="request-main">
//                   <div className="request-title">{o.student.user.name} <span className="mono help-text">{o.student.regNo}</span></div>
//                   <div className="request-meta">
//                     {o.reason} · {new Date(o.fromDate).toLocaleString()} → {new Date(o.toDate).toLocaleString()}
//                     {o.guardVerified && (
//                       <div style={{ color: 'var(--stamp-green)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
//                         ✓ Verified at gate by {o.verifiedBy?.name || 'guard'} at {new Date(o.verifiedAt).toLocaleString()}
//                       </div>
//                     )}
//                   </div>
//                 </div>
//                 {!o.guardVerified && (
//                   <button
//                     className="btn btn-primary"
//                     disabled={verifyingId === o.id || new Date() > new Date(o.toDate)}
//                     onClick={() => handleVerifyById(o.id)}
//                   >
//                     {new Date() > new Date(o.toDate) ? 'Expired' : (verifyingId === o.id ? 'Verifying...' : 'Verify Exit')}
//                   </button>
//                 )}
//               </div>
//             ))
//           )}
//         </div>
//       </div>
//     </>
//   );
// };

// export default GuardDashboard;
















import { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import StatCard from '../../components/StatCard';
import api from '../../services/api.js';

const GuardDashboard = () => {
  const [outpasses, setOutpasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [regNo, setRegNo] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [result, setResult] = useState(null);
  const [verifyingId, setVerifyingId] = useState(null);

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

  const handleVerifyById = async (id) => {
    setVerifyingId(id);
    try {
      const { data } = await api.patch(`/guard/outpasses/${id}/verify`);
      await loadApproved();
      if (result && result.outpass && result.outpass.id === id) {
        setResult({
          valid: true,
          outpass: data.outpass,
        });
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Verification failed');
    } finally {
      setVerifyingId(null);
    }
  };

  const verifiedCount = outpasses.filter((o) => o.guardVerified).length;
  const pendingCount = outpasses.length - verifiedCount;
  const expiredCount = outpasses.filter((o) => !o.guardVerified && new Date() > new Date(o.toDate)).length;

  return (
    <>
      <Navbar />
      <div className="page">
        <h1>Guard Dashboard</h1>
        <p className="help-text" style={{ marginTop: -8, marginBottom: 20 }}>
          Read-only — guards can view and verify outpasses but cannot approve, reject, or edit anything.
        </p>

        <div className="stat-row">
          <StatCard icon="🎫" label="Approved outpasses" value={outpasses.length} tone="blue" />
          <StatCard icon="⏳" label="Awaiting gate check" value={pendingCount} tone="amber" />
          <StatCard icon="✅" label="Verified at gate" value={verifiedCount} tone="green" />
          <StatCard icon="⌛" label="Expired, unverified" value={expiredCount} tone="red" />
        </div>

        <div className="card">
          <h3>Verify a student</h3>
          <form onSubmit={handleVerify} style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
            <div className="field" style={{ flex: 1, marginBottom: 0 }}>
              <label htmlFor="regNo">Registration number</label>
              <input id="regNo" required value={regNo} onChange={(e) => setRegNo(e.target.value)} placeholder="e.g. 21CS01" />
            </div>
            <button className="btn btn-accent" disabled={verifying}>{verifying ? 'Checking…' : 'Verify'}</button>
          </form>

          {result && (
            <div
              style={{
                marginTop: 14,
                padding: '12px 14px',
                borderRadius: 'var(--radius-sm)',
                background: result.valid ? 'var(--stamp-green-bg)' : 'var(--stamp-red-bg)',
                color: result.valid ? 'var(--stamp-green)' : 'var(--stamp-red)',
                fontWeight: 500,
              }}
            >
              {result.valid ? (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                  <div>
                    <div>
                      Valid outpass — {result.outpass.student.user.name} ({result.outpass.student.regNo}) may exit until {new Date(result.outpass.toDate).toLocaleString()}.
                    </div>
                    {result.outpass.guardVerified ? (
                      <div style={{ fontSize: '13px', marginTop: 4, color: 'var(--stamp-green)' }}>
                        ✓ Already verified at gate by {result.outpass.verifiedBy?.name || 'guard'} at {new Date(result.outpass.verifiedAt).toLocaleString()}
                      </div>
                    ) : (
                      <div style={{ fontSize: '13px', marginTop: 4, color: 'var(--ink-soft)' }}>
                        Pending gate verification
                      </div>
                    )}
                  </div>
                  {!result.outpass.guardVerified && (
                    <button
                      className="btn btn-primary"
                      style={{ padding: '6px 12px', fontSize: '13px' }}
                      disabled={verifyingId === result.outpass.id || new Date() > new Date(result.outpass.toDate)}
                      onClick={() => handleVerifyById(result.outpass.id)}
                    >
                      {new Date() > new Date(result.outpass.toDate) ? 'Expired' : (verifyingId === result.outpass.id ? 'Verifying...' : 'Verify Exit')}
                    </button>
                  )}
                </div>
              ) : (
                result.message
              )}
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
                  <span className="avatar-circle">{o.student.user.name.charAt(0).toUpperCase()}</span>
                  <div>
                    <div className="request-title">{o.student.user.name} <span className="mono help-text">{o.student.regNo}</span></div>
                    <div className="request-meta">
                      {o.reason} · {new Date(o.fromDate).toLocaleString()} → {new Date(o.toDate).toLocaleString()}
                      {o.guardVerified && (
                        <div style={{ color: 'var(--stamp-green)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                          ✓ Verified at gate by {o.verifiedBy?.name || 'guard'} at {new Date(o.verifiedAt).toLocaleString()}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                {!o.guardVerified && (
                  <button
                    className="btn btn-primary"
                    disabled={verifyingId === o.id || new Date() > new Date(o.toDate)}
                    onClick={() => handleVerifyById(o.id)}
                  >
                    {new Date() > new Date(o.toDate) ? 'Expired' : (verifyingId === o.id ? 'Verifying...' : 'Verify Exit')}
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
};

export default GuardDashboard;

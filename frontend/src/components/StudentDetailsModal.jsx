import { useState, useEffect } from 'react';
import Modal from './Modal';
import LoadingSpinner from './LoadingSpinner';
import StatusStamp from './StatusStamp';
import api from '../services/api';

const StudentDetailsModal = ({ isOpen, onClose, studentId }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen || !studentId) {
      setData(null);
      return;
    }

    const fetchDetails = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get(`/profile/${studentId}`);
        setData(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load student details');
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [isOpen, studentId]);

  const user = data?.user || data;
  const student = data?.student;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Student Details & History">
      {error && <div className="card" style={{ borderLeft: '4px solid var(--danger)', color: 'var(--danger)', padding: 12, marginBottom: 16 }}>{error}</div>}

      {loading ? (
        <LoadingSpinner label="Fetching complete student records..." />
      ) : !data ? (
        <p style={{ color: 'var(--text-muted)' }}>No student details found.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxHeight: '75vh', overflowY: 'auto', paddingRight: 4 }}>
          {/* Profile Information */}
          <div style={{ padding: 16, border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', backgroundColor: '#fafafa' }}>
            <h4 style={{ margin: '0 0 12px', fontSize: 16, fontWeight: 700, color: 'var(--text-heading)' }}>
              Profile Information
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
              <div>
                <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, display: 'block' }}>NAME</span>
                <span style={{ fontSize: 14, fontWeight: 600 }}>{user?.name || '-'}</span>
              </div>
              <div>
                <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, display: 'block' }}>REGISTRATION NUMBER</span>
                <span className="badge badge-blue">{student?.regNo || '-'}</span>
              </div>
              <div>
                <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, display: 'block' }}>EMAIL</span>
                <span style={{ fontSize: 13 }}>{user?.email || '-'}</span>
              </div>
              <div>
                <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, display: 'block' }}>PHONE</span>
                <span style={{ fontSize: 13 }}>{user?.phone || '-'}</span>
              </div>
              <div>
                <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, display: 'block' }}>BRANCH</span>
                <span style={{ fontSize: 13 }}>{student?.branch || '-'}</span>
              </div>
              <div>
                <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, display: 'block' }}>SEMESTER</span>
                <span style={{ fontSize: 13 }}>Semester {student?.semester || '-'}</span>
              </div>
              <div>
                <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, display: 'block' }}>CURRENT HOSTEL</span>
                <span className="badge badge-purple">{student?.currentRoom?.hostel?.name || 'Unassigned'}</span>
              </div>
              <div>
                <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, display: 'block' }}>CURRENT ROOM</span>
                <span className="badge badge-green">{student?.currentRoom?.roomNumber || 'Unassigned'}</span>
              </div>
            </div>
          </div>

          {/* Complete History */}
          <h4 style={{ margin: '8px 0 0', fontSize: 16, fontWeight: 700, color: 'var(--text-heading)' }}>
            Complete History
          </h4>

          {/* Room Requests */}
          <div>
            <h5 style={{ margin: '0 0 8px', fontSize: 14, fontWeight: 600 }}>Room Requests</h5>
            {!student?.roomRequests || student.roomRequests.length === 0 ? (
              <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>No room requests.</p>
            ) : (
              <div className="table-responsive">
                <table className="data-table" style={{ fontSize: 12 }}>
                  <thead>
                    <tr>
                      <th>Status</th>
                      <th>Assigned Room</th>
                      <th>Approved By</th>
                      <th>Approved At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {student.roomRequests.map((req) => (
                      <tr key={req.id}>
                        <td><StatusStamp status={req.status} /></td>
                        <td>
                          {req.assignedRoom ? (
                            <span className="badge badge-green">
                              {req.assignedRoom.hostel?.name} - {req.assignedRoom.roomNumber}
                            </span>
                          ) : (
                            '-'
                          )}
                        </td>
                        <td>{req.processedBy?.user?.name || req.processedBy?.name || '-'}</td>
                        <td>{new Date(req.updatedAt || req.createdAt).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Vacate Requests */}
          <div>
            <h5 style={{ margin: '0 0 8px', fontSize: 14, fontWeight: 600 }}>Vacate Requests</h5>
            {!student?.vacateRequests || student.vacateRequests.length === 0 ? (
              <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>No vacate requests.</p>
            ) : (
              <div className="table-responsive">
                <table className="data-table" style={{ fontSize: 12 }}>
                  <thead>
                    <tr>
                      <th>Status</th>
                      <th>Processed By</th>
                      <th>Timestamp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {student.vacateRequests.map((vac) => (
                      <tr key={vac.id}>
                        <td><StatusStamp status={vac.status} /></td>
                        <td>{vac.processedBy?.user?.name || vac.processedBy?.name || '-'}</td>
                        <td>{new Date(vac.updatedAt || vac.createdAt).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Outpasses */}
          <div>
            <h5 style={{ margin: '0 0 8px', fontSize: 14, fontWeight: 600 }}>Outpasses</h5>
            {!student?.outpasses || student.outpasses.length === 0 ? (
              <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>No outpass records.</p>
            ) : (
              <div className="table-responsive">
                <table className="data-table" style={{ fontSize: 12 }}>
                  <thead>
                    <tr>
                      <th>Status</th>
                      <th>Approved By</th>
                      <th>Approved At</th>
                      <th>Verified By</th>
                      <th>Verified At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {student.outpasses.map((op) => (
                      <tr key={op.id}>
                        <td><StatusStamp status={op.status} /></td>
                        <td>{op.approvedBy?.user?.name || op.approvedBy?.name || '-'}</td>
                        <td>{op.status === 'approved' ? new Date(op.updatedAt).toLocaleString() : '-'}</td>
                        <td>{op.verifiedBy?.name || '-'}</td>
                        <td>{op.verifiedAt ? new Date(op.verifiedAt).toLocaleString() : '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
};

export default StudentDetailsModal;

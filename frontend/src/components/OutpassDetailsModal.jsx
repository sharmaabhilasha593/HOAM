import Modal from './Modal';
import StatusStamp from './StatusStamp';

const OutpassDetailsModal = ({ isOpen, onClose, outpass }) => {
  if (!outpass) return null;

  const student = outpass.student;
  const user = student?.user;
  const room = student?.currentRoom;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Outpass Request Details">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxHeight: '75vh', overflowY: 'auto', paddingRight: 4 }}>
        {/* Student Details */}
        <div style={{ padding: 16, border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', backgroundColor: '#fafafa' }}>
          <h4 style={{ margin: '0 0 12px', fontSize: 15, fontWeight: 700, color: 'var(--primary)' }}>
            Student Details
          </h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
            <div>
              <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, display: 'block' }}>NAME</span>
              <span style={{ fontSize: 14, fontWeight: 600 }}>{user?.name || '-'}</span>
            </div>
            <div>
              <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, display: 'block' }}>REGISTRATION NUMBER</span>
              <span className="badge badge-blue">{student?.regNo || '-'}</span>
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
              <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, display: 'block' }}>HOSTEL</span>
              <span className="badge badge-purple">{room?.hostel?.name || 'Unassigned'}</span>
            </div>
            <div>
              <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, display: 'block' }}>ROOM</span>
              <span className="badge badge-green">{room?.roomNumber || 'Unassigned'}</span>
            </div>
          </div>
        </div>

        {/* Outpass Details */}
        <div style={{ padding: 16, border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', backgroundColor: '#fafafa' }}>
          <h4 style={{ margin: '0 0 12px', fontSize: 15, fontWeight: 700, color: 'var(--purple)' }}>
            Outpass Details
          </h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
            <div style={{ gridColumn: '1 / -1' }}>
              <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, display: 'block' }}>REASON</span>
              <span style={{ fontSize: 14, fontWeight: 500 }}>{outpass.reason || '-'}</span>
            </div>
            <div>
              <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, display: 'block' }}>DESTINATION</span>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{outpass.destination || 'Not specified'}</span>
            </div>
            <div>
              <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, display: 'block' }}>FROM DATE</span>
              <span style={{ fontSize: 13 }}>{new Date(outpass.fromDate).toLocaleDateString()}</span>
            </div>
            <div>
              <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, display: 'block' }}>TO DATE</span>
              <span style={{ fontSize: 13 }}>{new Date(outpass.toDate).toLocaleDateString()}</span>
            </div>
            <div>
              <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, display: 'block' }}>CREATED AT</span>
              <span style={{ fontSize: 13 }}>{new Date(outpass.createdAt).toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Approval Details */}
        <div style={{ padding: 16, border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', backgroundColor: '#fafafa' }}>
          <h4 style={{ margin: '0 0 12px', fontSize: 15, fontWeight: 700, color: 'var(--success)' }}>
            Approval Details
          </h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
            <div>
              <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, display: 'block' }}>STATUS</span>
              <StatusStamp status={outpass.status} />
            </div>
            <div>
              <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, display: 'block' }}>APPROVED BY (WARDEN)</span>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{outpass.approvedBy?.user?.name || outpass.approvedBy?.name || '-'}</span>
            </div>
            <div>
              <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, display: 'block' }}>APPROVED AT</span>
              <span style={{ fontSize: 13 }}>{outpass.status === 'approved' ? new Date(outpass.updatedAt).toLocaleString() : '-'}</span>
            </div>
            <div>
              <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, display: 'block' }}>REMARKS</span>
              <span style={{ fontSize: 13 }}>{outpass.remarks || 'None'}</span>
            </div>
          </div>
        </div>

        {/* Guard Verification Details */}
        <div style={{ padding: 16, border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', backgroundColor: '#fafafa' }}>
          <h4 style={{ margin: '0 0 12px', fontSize: 15, fontWeight: 700, color: 'var(--amber)' }}>
            Guard Verification
          </h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
            <div>
              <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, display: 'block' }}>VERIFICATION STATUS</span>
              {outpass.guardVerified ? (
                <span className="badge badge-green">&#10003; Verified Exit</span>
              ) : (
                <span className="badge badge-amber">Unverified / Pending Exit</span>
              )}
            </div>
            <div>
              <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, display: 'block' }}>VERIFIED BY</span>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{outpass.verifiedBy?.name || '-'}</span>
            </div>
            <div>
              <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, display: 'block' }}>VERIFIED AT</span>
              <span style={{ fontSize: 13 }}>{outpass.verifiedAt ? new Date(outpass.verifiedAt).toLocaleString() : '-'}</span>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default OutpassDetailsModal;

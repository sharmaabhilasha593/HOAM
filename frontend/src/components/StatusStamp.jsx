// The "signature" visual element of the app: a rotated rubber-stamp badge
// for request status, instead of a generic colored pill — fits the domain
// (a gate pass that literally gets stamped) rather than decorating it.
const StatusStamp = ({ status }) => {
  const label = { pending: 'Pending', approved: 'Approved', rejected: 'Rejected' }[status] || status;
  return <span className={`stamp stamp-${status}`}>{label}</span>;
};

export default StatusStamp;

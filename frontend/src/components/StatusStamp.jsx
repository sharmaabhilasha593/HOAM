import { Clock, CheckCircle2, XCircle, LogOut as OutIcon, Home } from 'lucide-react';

const StatusStamp = ({ status }) => {
  const normalized = (status || '').toLowerCase();

  let label = status || 'Unknown';
  let className = 'stamp stamp-neutral';
  let Icon = Clock;

  if (normalized === 'pending') {
    label = 'Pending';
    className = 'stamp stamp-pending';
    Icon = Clock;
  } else if (normalized === 'approved') {
    label = 'Approved';
    className = 'stamp stamp-approved';
    Icon = CheckCircle2;
  } else if (normalized === 'rejected') {
    label = 'Rejected';
    className = 'stamp stamp-rejected';
    Icon = XCircle;
  } else if (normalized === 'out') {
    label = 'Checked Out';
    className = 'stamp stamp-info';
    Icon = OutIcon;
  } else if (normalized === 'returned') {
    label = 'Returned';
    className = 'stamp stamp-approved';
    Icon = Home;
  }

  return (
    <span className={className}>
      <Icon size={13} style={{ flexShrink: 0 }} />
      <span>{label}</span>
    </span>
  );
};

export default StatusStamp;

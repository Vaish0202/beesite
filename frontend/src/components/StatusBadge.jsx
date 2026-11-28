const styles = {
  ACTIVE: 'bg-green-100 text-green-700',
  SUCCESS: 'bg-green-100 text-green-700',
  APPROVED: 'bg-green-100 text-green-700',
  PENDING: 'bg-yellow-100 text-yellow-700',
  SUBMITTED: 'bg-yellow-100 text-yellow-700',
  MFA_REQUIRED: 'bg-yellow-100 text-yellow-700',
  UNDER_REVIEW: 'bg-yellow-100 text-yellow-700',
  HELD_FOR_REVIEW: 'bg-orange-100 text-orange-700',
  REVOKED: 'bg-red-100 text-red-700',
  REJECTED: 'bg-red-100 text-red-700',
  FAILED: 'bg-red-100 text-red-700',
  EXPIRED: 'bg-slate-200 text-slate-600',
  CLOSED: 'bg-slate-200 text-slate-600',
  REMOVED: 'bg-slate-200 text-slate-600',
};

export default function StatusBadge({ status }) {
  const style = styles[status] || 'bg-slate-100 text-slate-600';
  return (
    <span className={`text-xs font-medium px-2 py-1 rounded-full ${style}`}>
      {status}
    </span>
  );
}
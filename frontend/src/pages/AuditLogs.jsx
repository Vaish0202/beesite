import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import ErrorBanner from '../components/ErrorBanner';
import { extractErrorMessage } from '../utils/errorMessage';
import { listAuditLogs } from '../api/auditApi';

const ACTION_STYLES = {
  USER_REGISTERED: 'bg-blue-100 text-blue-700',
  USER_LOGIN: 'bg-blue-100 text-blue-700',
  ACCOUNT_LINKED: 'bg-indigo-100 text-indigo-700',
  CONSENT_CREATED: 'bg-green-100 text-green-700',
  CONSENT_REVOKED: 'bg-red-100 text-red-700',
  BALANCE_VIEWED: 'bg-slate-100 text-slate-600',
  TRANSACTIONS_VIEWED: 'bg-slate-100 text-slate-600',
  PAYMENT_CREATED: 'bg-purple-100 text-purple-700',
  PAYMENT_HELD: 'bg-orange-100 text-orange-700',
  FD_CLOSURE_REQUESTED: 'bg-yellow-100 text-yellow-700',
  ACCOUNT_CLOSURE_REQUESTED: 'bg-yellow-100 text-yellow-700',
};

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionFilter, setActionFilter] = useState('');
  const [userFilter, setUserFilter] = useState('');

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      setLogs(await listAuditLogs());
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load audit logs.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const uniqueActions = [...new Set(logs.map((l) => l.action))].sort();

  const filtered = logs.filter((l) => {
    if (actionFilter && l.action !== actionFilter) return false;
    if (userFilter && String(l.userId) !== userFilter.trim()) return false;
    return true;
  });

  return (
    <Layout>
      <div className="flex justify-between items-center mb-2">
        <h1 className="text-2xl font-semibold text-slate-800">Audit Logs</h1>
        <button
          onClick={load}
          className="text-sm text-blue-600 hover:underline"
        >
          Refresh
        </button>
      </div>
      <p className="text-sm text-amber-600 bg-amber-50 border border-amber-200 rounded p-2 mb-6 inline-block">
        Demo note: most services don't call audit-service automatically yet, so this list may be sparse.
        Entries only appear where logging has been explicitly wired in.
      </p>

      <div className="flex gap-3 mb-4">
        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="border border-slate-300 rounded px-3 py-2 text-sm"
        >
          <option value="">All actions</option>
          {uniqueActions.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
        <input
          type="text"
          placeholder="Filter by user ID"
          value={userFilter}
          onChange={(e) => setUserFilter(e.target.value)}
          className="border border-slate-300 rounded px-3 py-2 text-sm w-40"
        />
      </div>

      <ErrorBanner message={error} />

      {loading ? (
        <p className="text-slate-500">Loading...</p>
      ) : filtered.length === 0 ? (
        <p className="text-slate-500">No audit log entries match.</p>
      ) : (
        <div className="bg-white rounded-lg shadow-sm divide-y divide-slate-100">
          {filtered.map((log) => (
            <div key={log.id} className="p-4 flex justify-between items-center">
              <div>
                <span className={`text-xs font-medium px-2 py-1 rounded-full ${ACTION_STYLES[log.action] || 'bg-slate-100 text-slate-600'}`}>
                  {log.action}
                </span>
                <p className="text-sm text-slate-600 mt-1">
                  {log.resourceType && `${log.resourceType} #${log.resourceId}`}
                  {log.userId != null && ` · User #${log.userId}`}
                </p>
              </div>
              <div className="text-right text-xs text-slate-400">
                <p>{new Date(log.createdAt).toLocaleString()}</p>
                {log.ipAddress && <p>{log.ipAddress}</p>}
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}
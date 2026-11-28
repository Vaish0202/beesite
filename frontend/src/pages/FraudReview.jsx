import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import StatusBadge from '../components/StatusBadge';
import ErrorBanner from '../components/ErrorBanner';
import { extractErrorMessage } from '../utils/errorMessage';
import { listHeldPayments, approvePayment, rejectPayment } from '../api/adminApi';

const RISK_STYLES = {
  HIGH: 'text-orange-600',
  CRITICAL: 'text-red-600',
};

export default function FraudReview() {
  const { user } = useAuth();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      setPayments(await listHeldPayments());
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load flagged payments.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleApprove = async (id) => {
    setBusyId(id);
    setActionError(null);
    try {
      await approvePayment(id, user.id);
      await load();
    } catch (err) {
      setActionError(extractErrorMessage(err, 'Failed to approve payment.'));
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async (id) => {
    setBusyId(id);
    setActionError(null);
    try {
      await rejectPayment(id, user.id);
      await load();
    } catch (err) {
      setActionError(extractErrorMessage(err, 'Failed to reject payment.'));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-800">Fraud Review</h1>
        <p className="text-sm text-amber-600 bg-amber-50 border border-amber-200 rounded p-2 mt-2 inline-block">
          Demo note: this page has no role restriction yet — any logged-in user can reach it.
          Real access control comes in a later security-hardening pass.
        </p>
      </div>

      <ErrorBanner message={error} />
      <ErrorBanner message={actionError} />

      {loading ? (
        <p className="text-slate-500">Loading...</p>
      ) : payments.length === 0 ? (
        <p className="text-slate-500">No payments currently held for review.</p>
      ) : (
        <div className="bg-white rounded-lg shadow-sm divide-y divide-slate-100">
          {payments.map((p) => (
            <div key={p.id} className="p-4">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-medium text-slate-800">
                    Payment #{p.id} · ₹{Number(p.amount).toLocaleString('en-IN')}
                  </p>
                  <p className="text-sm text-slate-500">
                    Account #{p.fromAccountId} → Beneficiary #{p.beneficiaryId}
                  </p>
                  <p className="text-sm text-slate-500">{p.remarks || 'No remarks'}</p>
                  <p className={`text-sm mt-1 font-medium ${RISK_STYLES[p.riskLevel] || ''}`}>
                    {p.riskLevel} risk · score {p.fraudScore}
                  </p>
                </div>
                <StatusBadge status={p.status} />
              </div>

              <div className="flex gap-2 mt-3 pt-3 border-t border-slate-100">
                <button
                  onClick={() => handleApprove(p.id)}
                  disabled={busyId === p.id}
                  className="bg-green-600 text-white text-sm px-4 py-1.5 rounded hover:bg-green-700 disabled:opacity-50"
                >
                  {busyId === p.id ? 'Working...' : 'Approve'}
                </button>
                <button
                  onClick={() => handleReject(p.id)}
                  disabled={busyId === p.id}
                  className="bg-red-600 text-white text-sm px-4 py-1.5 rounded hover:bg-red-700 disabled:opacity-50"
                >
                  {busyId === p.id ? 'Working...' : 'Reject'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}
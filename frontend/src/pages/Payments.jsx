import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import StatusBadge from '../components/StatusBadge';
import ErrorBanner from '../components/ErrorBanner';
import { extractErrorMessage } from '../utils/errorMessage';
import { listAccounts } from '../api/accountsApi';
import { listBeneficiaries } from '../api/beneficiariesApi';
import { listPayments, createPayment, confirmMfa } from '../api/paymentsApi';

const RISK_STYLES = {
  LOW: 'text-green-600',
  MEDIUM: 'text-yellow-600',
  HIGH: 'text-orange-600',
  CRITICAL: 'text-red-600',
};

export default function Payments() {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [form, setForm] = useState({ fromAccountId: '', beneficiaryId: '', amount: '', remarks: '' });
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState(null);
  const [lastResult, setLastResult] = useState(null);

  const [otpDrafts, setOtpDrafts] = useState({});
  const [confirmingId, setConfirmingId] = useState(null);
  const [mfaError, setMfaError] = useState({});

  const loadAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const [accs, bens, pays] = await Promise.all([
        listAccounts(user.id),
        listBeneficiaries(user.id),
        listPayments(user.id),
      ]);
      setAccounts(accs);
      setBeneficiaries(bens);
      setPayments(pays);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load payment data.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAll(); }, []);

  const handlePay = async (e) => {
    e.preventDefault();
    setPaying(true);
    setPayError(null);
    setLastResult(null);
    try {
      const result = await createPayment(user.id, {
        fromAccountId: Number(form.fromAccountId),
        beneficiaryId: Number(form.beneficiaryId),
        amount: Number(form.amount),
        remarks: form.remarks,
      });
      setLastResult(result);
      setForm({ fromAccountId: '', beneficiaryId: '', amount: '', remarks: '' });
      await loadAll();
    } catch (err) {
      setPayError(extractErrorMessage(err, 'Payment failed.'));
    } finally {
      setPaying(false);
    }
  };

  const handleConfirmOtp = async (paymentId) => {
    setConfirmingId(paymentId);
    setMfaError((prev) => ({ ...prev, [paymentId]: null }));
    try {
      await confirmMfa(paymentId, user.id, otpDrafts[paymentId] || '');
      setOtpDrafts((prev) => ({ ...prev, [paymentId]: '' }));
      await loadAll();
    } catch (err) {
      setMfaError((prev) => ({ ...prev, [paymentId]: extractErrorMessage(err, 'OTP confirmation failed.') }));
    } finally {
      setConfirmingId(null);
    }
  };

  return (
    <Layout>
      <h1 className="text-2xl font-semibold text-slate-800 mb-6">Payments</h1>
      <ErrorBanner message={error} />

      <form onSubmit={handlePay} className="bg-white p-4 rounded-lg shadow-sm mb-6 max-w-lg">
        <ErrorBanner message={payError} />

        {lastResult && (
          <div className="mb-4 text-sm bg-blue-50 border border-blue-200 rounded p-3">
            <p className="font-medium text-slate-800">
              Payment {lastResult.status === 'SUCCESS' ? 'completed' : 'submitted'} — status: <StatusBadge status={lastResult.status} />
            </p>
            {lastResult.riskLevel && (
              <p className={`mt-1 ${RISK_STYLES[lastResult.riskLevel] || ''}`}>
                Risk level: {lastResult.riskLevel} (score: {lastResult.fraudScore})
              </p>
            )}
            {lastResult.status === 'MFA_REQUIRED' && (
              <p className="mt-1 text-slate-600">This payment needs OTP confirmation below.</p>
            )}
            {lastResult.status === 'HELD_FOR_REVIEW' && (
              <p className="mt-1 text-slate-600">This payment has been flagged for manual review.</p>
            )}
          </div>
        )}

        <label className="block text-sm font-medium text-slate-700 mb-1">From Account</label>
        <select
          required value={form.fromAccountId}
          onChange={(e) => setForm({ ...form, fromAccountId: e.target.value })}
          className="w-full border border-slate-300 rounded px-3 py-2 mb-3"
        >
          <option value="">Select account</option>
          {accounts.map((a) => (
            <option key={a.id} value={a.id}>{a.bankName} · {a.maskedAccountNumber}</option>
          ))}
        </select>

        <label className="block text-sm font-medium text-slate-700 mb-1">Beneficiary</label>
        <select
          required value={form.beneficiaryId}
          onChange={(e) => setForm({ ...form, beneficiaryId: e.target.value })}
          className="w-full border border-slate-300 rounded px-3 py-2 mb-3"
        >
          <option value="">Select beneficiary</option>
          {beneficiaries.map((b) => (
            <option key={b.id} value={b.id}>{b.beneficiaryName} · {b.bankName}</option>
          ))}
        </select>

        <label className="block text-sm font-medium text-slate-700 mb-1">Amount (₹)</label>
        <input
          type="number" required min="1" step="0.01" value={form.amount}
          onChange={(e) => setForm({ ...form, amount: e.target.value })}
          className="w-full border border-slate-300 rounded px-3 py-2 mb-3"
        />

        <label className="block text-sm font-medium text-slate-700 mb-1">Remarks (optional)</label>
        <input
          type="text" value={form.remarks}
          onChange={(e) => setForm({ ...form, remarks: e.target.value })}
          className="w-full border border-slate-300 rounded px-3 py-2 mb-4"
        />

        <button
          type="submit" disabled={paying}
          className="bg-blue-600 text-white text-sm px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {paying ? 'Processing...' : 'Send Payment'}
        </button>
      </form>

      <h2 className="text-lg font-medium text-slate-800 mb-3">Payment History</h2>

      {loading ? (
        <p className="text-slate-500">Loading...</p>
      ) : payments.length === 0 ? (
        <p className="text-slate-500">No payments yet.</p>
      ) : (
        <div className="bg-white rounded-lg shadow-sm divide-y divide-slate-100">
          {payments.map((p) => (
            <div key={p.id} className="p-4">
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-medium text-slate-800">₹{Number(p.amount).toLocaleString('en-IN')}</p>
                  <p className="text-sm text-slate-500">{p.remarks || 'No remarks'}</p>
                </div>
                <div className="text-right">
                  <StatusBadge status={p.status} />
                  {p.riskLevel && (
                    <p className={`text-xs mt-1 ${RISK_STYLES[p.riskLevel] || ''}`}>
                      {p.riskLevel} risk (score {p.fraudScore})
                    </p>
                  )}
                </div>
              </div>

              {p.status === 'MFA_REQUIRED' && (
                <div className="mt-3 pt-3 border-t border-slate-100">
                  <ErrorBanner message={mfaError[p.id]} />
                  <div className="flex gap-2 items-center">
                    <input
                      type="text"
                      placeholder="Enter OTP"
                      value={otpDrafts[p.id] || ''}
                      onChange={(e) => setOtpDrafts((prev) => ({ ...prev, [p.id]: e.target.value }))}
                      className="border border-slate-300 rounded px-3 py-1.5 text-sm flex-1 max-w-[160px]"
                    />
                    <button
                      onClick={() => handleConfirmOtp(p.id)}
                      disabled={confirmingId === p.id}
                      className="bg-blue-600 text-white text-sm px-3 py-1.5 rounded hover:bg-blue-700 disabled:opacity-50"
                    >
                      {confirmingId === p.id ? 'Confirming...' : 'Confirm OTP'}
                    </button>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">Demo OTP: 123456</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}
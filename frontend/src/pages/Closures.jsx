import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import StatusBadge from '../components/StatusBadge';
import ErrorBanner from '../components/ErrorBanner';
import { extractErrorMessage } from '../utils/errorMessage';
import { listAccounts } from '../api/accountsApi';
import {
  listFdClosures, createFdClosure,
  listAccountClosures, createAccountClosure,
} from '../api/closuresApi';

export default function Closures() {
  const { user } = useAuth();
  const [tab, setTab] = useState('fd');
  const [accounts, setAccounts] = useState([]);

  const [fdClosures, setFdClosures] = useState([]);
  const [fdLoading, setFdLoading] = useState(true);
  const [fdError, setFdError] = useState(null);
  const [showFdForm, setShowFdForm] = useState(false);
  const [fdForm, setFdForm] = useState({ linkedAccountId: '', fdNumber: '', reason: '' });
  const [fdSaving, setFdSaving] = useState(false);
  const [fdFormError, setFdFormError] = useState(null);

  const [accClosures, setAccClosures] = useState([]);
  const [accLoading, setAccLoading] = useState(true);
  const [accError, setAccError] = useState(null);
  const [showAccForm, setShowAccForm] = useState(false);
  const [accForm, setAccForm] = useState({ linkedAccountId: '', reason: '', transferBalanceTo: '' });
  const [accSaving, setAccSaving] = useState(false);
  const [accFormError, setAccFormError] = useState(null);

  const loadAccounts = () => listAccounts(user.id).then(setAccounts).catch(() => {});

  const loadFd = async () => {
    setFdLoading(true);
    setFdError(null);
    try {
      setFdClosures(await listFdClosures(user.id));
    } catch (err) {
      setFdError(extractErrorMessage(err, 'Failed to load FD closure requests.'));
    } finally {
      setFdLoading(false);
    }
  };

  const loadAcc = async () => {
    setAccLoading(true);
    setAccError(null);
    try {
      setAccClosures(await listAccountClosures(user.id));
    } catch (err) {
      setAccError(extractErrorMessage(err, 'Failed to load account closure requests.'));
    } finally {
      setAccLoading(false);
    }
  };

  useEffect(() => {
    loadAccounts();
    loadFd();
    loadAcc();
  }, []);

  const handleFdSubmit = async (e) => {
    e.preventDefault();
    setFdSaving(true);
    setFdFormError(null);
    try {
      await createFdClosure(user.id, {
        linkedAccountId: Number(fdForm.linkedAccountId),
        fdNumber: fdForm.fdNumber,
        reason: fdForm.reason,
      });
      setFdForm({ linkedAccountId: '', fdNumber: '', reason: '' });
      setShowFdForm(false);
      await loadFd();
    } catch (err) {
      setFdFormError(extractErrorMessage(err, 'Failed to submit FD closure request.'));
    } finally {
      setFdSaving(false);
    }
  };

  const handleAccSubmit = async (e) => {
    e.preventDefault();
    setAccSaving(true);
    setAccFormError(null);
    try {
      await createAccountClosure(user.id, {
        linkedAccountId: Number(accForm.linkedAccountId),
        reason: accForm.reason,
        transferBalanceTo: accForm.transferBalanceTo,
      });
      setAccForm({ linkedAccountId: '', reason: '', transferBalanceTo: '' });
      setShowAccForm(false);
      await loadAcc();
    } catch (err) {
      setAccFormError(extractErrorMessage(err, 'Failed to submit account closure request.'));
    } finally {
      setAccSaving(false);
    }
  };

  return (
    <Layout>
      <h1 className="text-2xl font-semibold text-slate-800 mb-6">Closure Requests</h1>

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setTab('fd')}
          className={`text-sm px-4 py-2 rounded ${tab === 'fd' ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 border border-slate-200'}`}
        >
          FD Closures
        </button>
        <button
          onClick={() => setTab('account')}
          className={`text-sm px-4 py-2 rounded ${tab === 'account' ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 border border-slate-200'}`}
        >
          Account Closures
        </button>
      </div>

      {tab === 'fd' && (
        <div>
          <div className="flex justify-end mb-4">
            <button
              onClick={() => setShowFdForm((s) => !s)}
              className="bg-blue-600 text-white text-sm px-4 py-2 rounded hover:bg-blue-700"
            >
              {showFdForm ? 'Cancel' : '+ Request FD Closure'}
            </button>
          </div>

          {showFdForm && (
            <form onSubmit={handleFdSubmit} className="bg-white p-4 rounded-lg shadow-sm mb-6 max-w-md">
              <ErrorBanner message={fdFormError} />
              <label className="block text-sm font-medium text-slate-700 mb-1">Linked Account</label>
              <select
                required value={fdForm.linkedAccountId}
                onChange={(e) => setFdForm({ ...fdForm, linkedAccountId: e.target.value })}
                className="w-full border border-slate-300 rounded px-3 py-2 mb-3"
              >
                <option value="">Select account</option>
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>{a.bankName} · {a.maskedAccountNumber}</option>
                ))}
              </select>
              <label className="block text-sm font-medium text-slate-700 mb-1">FD Number</label>
              <input
                type="text" required value={fdForm.fdNumber}
                onChange={(e) => setFdForm({ ...fdForm, fdNumber: e.target.value })}
                className="w-full border border-slate-300 rounded px-3 py-2 mb-3"
              />
              <label className="block text-sm font-medium text-slate-700 mb-1">Reason</label>
              <input
                type="text" value={fdForm.reason}
                onChange={(e) => setFdForm({ ...fdForm, reason: e.target.value })}
                className="w-full border border-slate-300 rounded px-3 py-2 mb-4"
              />
              <button
                type="submit" disabled={fdSaving}
                className="bg-blue-600 text-white text-sm px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
              >
                {fdSaving ? 'Submitting...' : 'Submit Request'}
              </button>
            </form>
          )}

          <ErrorBanner message={fdError} />

          {fdLoading ? (
            <p className="text-slate-500">Loading...</p>
          ) : fdClosures.length === 0 ? (
            <p className="text-slate-500">No FD closure requests yet.</p>
          ) : (
            <div className="bg-white rounded-lg shadow-sm divide-y divide-slate-100">
              {fdClosures.map((fd) => (
                <div key={fd.id} className="p-4 flex justify-between items-center">
                  <div>
                    <p className="font-medium text-slate-800">FD {fd.fdNumberMasked}</p>
                    <p className="text-sm text-slate-500">{fd.reason || 'No reason given'}</p>
                  </div>
                  <StatusBadge status={fd.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'account' && (
        <div>
          <div className="flex justify-end mb-4">
            <button
              onClick={() => setShowAccForm((s) => !s)}
              className="bg-blue-600 text-white text-sm px-4 py-2 rounded hover:bg-blue-700"
            >
              {showAccForm ? 'Cancel' : '+ Request Account Closure'}
            </button>
          </div>

          {showAccForm && (
            <form onSubmit={handleAccSubmit} className="bg-white p-4 rounded-lg shadow-sm mb-6 max-w-md">
              <ErrorBanner message={accFormError} />
              <label className="block text-sm font-medium text-slate-700 mb-1">Linked Account</label>
              <select
                required value={accForm.linkedAccountId}
                onChange={(e) => setAccForm({ ...accForm, linkedAccountId: e.target.value })}
                className="w-full border border-slate-300 rounded px-3 py-2 mb-3"
              >
                <option value="">Select account</option>
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>{a.bankName} · {a.maskedAccountNumber}</option>
                ))}
              </select>
              <label className="block text-sm font-medium text-slate-700 mb-1">Reason</label>
              <input
                type="text" value={accForm.reason}
                onChange={(e) => setAccForm({ ...accForm, reason: e.target.value })}
                className="w-full border border-slate-300 rounded px-3 py-2 mb-3"
              />
              <label className="block text-sm font-medium text-slate-700 mb-1">Transfer Balance To (optional)</label>
              <input
                type="text" value={accForm.transferBalanceTo}
                onChange={(e) => setAccForm({ ...accForm, transferBalanceTo: e.target.value })}
                placeholder="e.g. HDFC XXXXXXXXX1234"
                className="w-full border border-slate-300 rounded px-3 py-2 mb-4"
              />
              <button
                type="submit" disabled={accSaving}
                className="bg-blue-600 text-white text-sm px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
              >
                {accSaving ? 'Submitting...' : 'Submit Request'}
              </button>
            </form>
          )}

          <ErrorBanner message={accError} />

          {accLoading ? (
            <p className="text-slate-500">Loading...</p>
          ) : accClosures.length === 0 ? (
            <p className="text-slate-500">No account closure requests yet.</p>
          ) : (
            <div className="bg-white rounded-lg shadow-sm divide-y divide-slate-100">
              {accClosures.map((c) => (
                <div key={c.id} className="p-4 flex justify-between items-center">
                  <div>
                    <p className="font-medium text-slate-800">Account #{c.linkedAccountId}</p>
                    <p className="text-sm text-slate-500">{c.reason || 'No reason given'}</p>
                  </div>
                  <StatusBadge status={c.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </Layout>
  );
}
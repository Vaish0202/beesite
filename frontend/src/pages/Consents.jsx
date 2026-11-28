import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import StatusBadge from '../components/StatusBadge';
import ErrorBanner from '../components/ErrorBanner';
import { extractErrorMessage } from '../utils/errorMessage';
import { listConsents, revokeConsent, renewConsent } from '../api/consentApi';

export default function Consents() {
  const { user } = useAuth();
  const [consents, setConsents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      setConsents(await listConsents(user.id));
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load consents.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleRevoke = async (id) => {
    setBusyId(id);
    setActionError(null);
    try {
      await revokeConsent(id, user.id);
      await load();
    } catch (err) {
      setActionError(extractErrorMessage(err, 'Failed to revoke consent.'));
    } finally {
      setBusyId(null);
    }
  };

  const handleRenew = async (id) => {
    setBusyId(id);
    setActionError(null);
    try {
      await renewConsent(id, user.id, 90);
      await load();
    } catch (err) {
      setActionError(extractErrorMessage(err, 'Failed to renew consent.'));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Layout>
      <h1 className="text-2xl font-semibold text-slate-800 mb-6">Consent Management</h1>
      <ErrorBanner message={error} />
      <ErrorBanner message={actionError} />

      {loading ? (
        <p className="text-slate-500">Loading...</p>
      ) : consents.length === 0 ? (
        <p className="text-slate-500">No consents yet. Consent is created automatically when you first access an account's balance or transactions.</p>
      ) : (
        <div className="bg-white rounded-lg shadow-sm divide-y divide-slate-100">
          {consents.map((c) => (
            <div key={c.id} className="p-4 flex justify-between items-center">
              <div>
                <p className="font-medium text-slate-800">
                  Account #{c.linkedAccountId} · {c.purpose}
                </p>
                <p className="text-sm text-slate-500">
                  Scope: {c.dataScope} · Expires {new Date(c.expiresAt).toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={c.status} />
                {c.status === 'ACTIVE' && (
                  <button
                    onClick={() => handleRevoke(c.id)}
                    disabled={busyId === c.id}
                    className="text-sm text-red-600 hover:underline disabled:opacity-50"
                  >
                    Revoke
                  </button>
                )}
                {(c.status === 'ACTIVE' || c.status === 'EXPIRED') && (
                  <button
                    onClick={() => handleRenew(c.id)}
                    disabled={busyId === c.id}
                    className="text-sm text-blue-600 hover:underline disabled:opacity-50"
                  >
                    Renew
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}
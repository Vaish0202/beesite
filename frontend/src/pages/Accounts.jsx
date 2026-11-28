import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import StatusBadge from '../components/StatusBadge';
import ErrorBanner from '../components/ErrorBanner';
import { extractErrorMessage } from '../utils/errorMessage';
import { listAccounts, listBanks, linkAccount, getAccountBalance, getAccountTransactions } from '../api/accountsApi';

export default function Accounts() {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [banks, setBanks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showLinkForm, setShowLinkForm] = useState(false);
  const [bankCode, setBankCode] = useState('');
  const [customerRef, setCustomerRef] = useState('');
  const [linking, setLinking] = useState(false);
  const [linkError, setLinkError] = useState(null);

  const [expandedId, setExpandedId] = useState(null);
  const [balanceData, setBalanceData] = useState({});
  const [transactionData, setTransactionData] = useState({});
  const [expandError, setExpandError] = useState({});

  const loadAccounts = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listAccounts(user.id);
      setAccounts(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load accounts.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAccounts();
    listBanks().then(setBanks).catch(() => {});
  }, []);

  const handleLink = async (e) => {
    e.preventDefault();
    setLinking(true);
    setLinkError(null);
    try {
      await linkAccount(user.id, bankCode, customerRef);
      setShowLinkForm(false);
      setBankCode('');
      setCustomerRef('');
      await loadAccounts();
    } catch (err) {
      setLinkError(extractErrorMessage(err, 'Failed to link account.'));
    } finally {
      setLinking(false);
    }
  };

  const toggleExpand = async (accountId) => {
    if (expandedId === accountId) {
      setExpandedId(null);
      return;
    }
    setExpandedId(accountId);
    setExpandError((prev) => ({ ...prev, [accountId]: null }));

    try {
      const [balance, transactions] = await Promise.all([
        getAccountBalance(accountId, user.id),
        getAccountTransactions(accountId, user.id),
      ]);
      setBalanceData((prev) => ({ ...prev, [accountId]: balance }));
      setTransactionData((prev) => ({ ...prev, [accountId]: transactions }));
    } catch (err) {
      // Most common cause: no active consent for this account yet.
      setExpandError((prev) => ({
        ...prev,
        [accountId]: extractErrorMessage(err, 'Unable to load balance/transactions.'),
      }));
    }
  };

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-slate-800">Linked Accounts</h1>
        <button
          onClick={() => setShowLinkForm((s) => !s)}
          className="bg-blue-600 text-white text-sm px-4 py-2 rounded hover:bg-blue-700"
        >
          {showLinkForm ? 'Cancel' : '+ Link Account'}
        </button>
      </div>

      {showLinkForm && (
        <form onSubmit={handleLink} className="bg-white p-4 rounded-lg shadow-sm mb-6 max-w-md">
          <ErrorBanner message={linkError} />
          <label className="block text-sm font-medium text-slate-700 mb-1">Bank</label>
          <select
            value={bankCode}
            onChange={(e) => setBankCode(e.target.value)}
            required
            className="w-full border border-slate-300 rounded px-3 py-2 mb-3"
          >
            <option value="">Select a bank</option>
            {banks.map((b) => (
              <option key={b.bankCode} value={b.bankCode}>{b.name}</option>
            ))}
          </select>

          <label className="block text-sm font-medium text-slate-700 mb-1">Customer Reference</label>
          <input
            type="text"
            value={customerRef}
            onChange={(e) => setCustomerRef(e.target.value)}
            required
            placeholder="e.g. CUST001"
            className="w-full border border-slate-300 rounded px-3 py-2 mb-4"
          />

          <button
            type="submit"
            disabled={linking}
            className="bg-blue-600 text-white text-sm px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {linking ? 'Linking...' : 'Link Account'}
          </button>
        </form>
      )}

      <ErrorBanner message={error} />

      {loading ? (
        <p className="text-slate-500">Loading...</p>
      ) : accounts.length === 0 ? (
        <p className="text-slate-500">No accounts linked yet.</p>
      ) : (
        <div className="space-y-3">
          {accounts.map((acc) => (
            <div key={acc.id} className="bg-white rounded-lg shadow-sm overflow-hidden">
              <button
                onClick={() => toggleExpand(acc.id)}
                className="w-full flex justify-between items-center p-4 text-left hover:bg-slate-50"
              >
                <div>
                  <p className="font-medium text-slate-800">{acc.bankName} · {acc.accountType}</p>
                  <p className="text-sm text-slate-500">{acc.maskedAccountNumber}</p>
                </div>
                <div className="flex items-center gap-3">
                  <p className="text-sm text-slate-600">₹{Number(acc.balanceSnapshot).toLocaleString('en-IN')}</p>
                  <StatusBadge status={acc.status} />
                </div>
              </button>

              {expandedId === acc.id && (
                <div className="border-t border-slate-100 p-4 bg-slate-50">
                  <ErrorBanner message={expandError[acc.id]} />
                  {balanceData[acc.id] && (
                    <p className="text-sm text-slate-700 mb-3">
                      Live balance: <span className="font-medium">
                        ₹{Number(balanceData[acc.id].balance).toLocaleString('en-IN')} {balanceData[acc.id].currency}
                      </span>
                    </p>
                  )}
                  {transactionData[acc.id] && (
                    <div>
                      <p className="text-sm font-medium text-slate-700 mb-2">Recent transactions</p>
                      <div className="space-y-1">
                        {transactionData[acc.id].length === 0 ? (
                          <p className="text-sm text-slate-400">No transactions yet.</p>
                        ) : (
                          transactionData[acc.id].map((tx) => (
                            <div key={tx.id} className="flex justify-between text-sm py-1 border-b border-slate-100 last:border-0">
                              <span className="text-slate-600">{tx.description || tx.transactionType}</span>
                              <span className={tx.transactionType === 'CREDIT' ? 'text-green-600' : 'text-slate-800'}>
                                {tx.transactionType === 'CREDIT' ? '+' : '-'}₹{Number(tx.amount).toLocaleString('en-IN')}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}
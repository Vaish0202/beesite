import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import StatusBadge from '../components/StatusBadge';
import ErrorBanner from '../components/ErrorBanner';
import { extractErrorMessage } from '../utils/errorMessage';
import { listBeneficiaries, addBeneficiary, deleteBeneficiary } from '../api/beneficiariesApi';

export default function Beneficiaries() {
  const { user } = useAuth();
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ beneficiaryName: '', bankName: '', accountNumber: '', ifscCode: '' });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      setBeneficiaries(await listBeneficiaries(user.id));
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load beneficiaries.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      await addBeneficiary(user.id, form);
      setForm({ beneficiaryName: '', bankName: '', accountNumber: '', ifscCode: '' });
      setShowForm(false);
      await load();
    } catch (err) {
      setFormError(extractErrorMessage(err, 'Failed to add beneficiary.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await deleteBeneficiary(id, user.id);
      await load();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to remove beneficiary.'));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-slate-800">Beneficiaries</h1>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="bg-blue-600 text-white text-sm px-4 py-2 rounded hover:bg-blue-700"
        >
          {showForm ? 'Cancel' : '+ Add Beneficiary'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAdd} className="bg-white p-4 rounded-lg shadow-sm mb-6 max-w-md">
          <ErrorBanner message={formError} />
          <label className="block text-sm font-medium text-slate-700 mb-1">Beneficiary Name</label>
          <input
            type="text" required value={form.beneficiaryName}
            onChange={(e) => setForm({ ...form, beneficiaryName: e.target.value })}
            className="w-full border border-slate-300 rounded px-3 py-2 mb-3"
          />
          <label className="block text-sm font-medium text-slate-700 mb-1">Bank Name</label>
          <input
            type="text" required value={form.bankName}
            onChange={(e) => setForm({ ...form, bankName: e.target.value })}
            className="w-full border border-slate-300 rounded px-3 py-2 mb-3"
          />
          <label className="block text-sm font-medium text-slate-700 mb-1">Account Number</label>
          <input
            type="text" required value={form.accountNumber}
            onChange={(e) => setForm({ ...form, accountNumber: e.target.value })}
            className="w-full border border-slate-300 rounded px-3 py-2 mb-3"
          />
          <label className="block text-sm font-medium text-slate-700 mb-1">IFSC Code</label>
          <input
            type="text" required value={form.ifscCode}
            onChange={(e) => setForm({ ...form, ifscCode: e.target.value })}
            className="w-full border border-slate-300 rounded px-3 py-2 mb-4"
          />
          <button
            type="submit" disabled={saving}
            className="bg-blue-600 text-white text-sm px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? 'Adding...' : 'Add Beneficiary'}
          </button>
        </form>
      )}

      <ErrorBanner message={error} />

      {loading ? (
        <p className="text-slate-500">Loading...</p>
      ) : beneficiaries.length === 0 ? (
        <p className="text-slate-500">No beneficiaries added yet.</p>
      ) : (
        <div className="bg-white rounded-lg shadow-sm divide-y divide-slate-100">
          {beneficiaries.map((b) => (
            <div key={b.id} className="p-4 flex justify-between items-center">
              <div>
                <p className="font-medium text-slate-800">{b.beneficiaryName}</p>
                <p className="text-sm text-slate-500">{b.bankName} · {b.accountNumberMasked} · {b.ifscCode}</p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={b.status} />
                <button
                  onClick={() => handleDelete(b.id)}
                  disabled={deletingId === b.id}
                  className="text-sm text-red-600 hover:underline disabled:opacity-50"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}
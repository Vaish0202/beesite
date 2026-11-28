import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import StatusBadge from '../components/StatusBadge';
import ErrorBanner from '../components/ErrorBanner';
import { extractErrorMessage } from '../utils/errorMessage';
import { uploadDocument } from '../api/documentsApi';

const DOCUMENT_TYPES = ['PAN_CARD', 'AADHAAR', 'CANCELLED_CHEQUE', 'ADDRESS_PROOF', 'OTHER'];
const REQUEST_TYPES = ['', 'FD_CLOSURE', 'ACCOUNT_CLOSURE', 'KYC'];

export default function Documents() {
  const { user } = useAuth();
  const [documentType, setDocumentType] = useState('');
  const [requestType, setRequestType] = useState('');
  const [requestId, setRequestId] = useState('');
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  // Session-only list — see note above about no GET-all endpoint on document-service yet.
  const [uploaded, setUploaded] = useState([]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a file.');
      return;
    }
    setUploading(true);
    setError(null);
    try {
      const result = await uploadDocument(user.id, { requestType, requestId, documentType, file });
      setUploaded((prev) => [result, ...prev]);
      setDocumentType('');
      setRequestType('');
      setRequestId('');
      setFile(null);
      e.target.reset();
    } catch (err) {
      setError(extractErrorMessage(err, 'Upload failed. Please check the file type and size (max 5MB, PDF/JPG/PNG only).'));
    } finally {
      setUploading(false);
    }
  };

  return (
    <Layout>
      <h1 className="text-2xl font-semibold text-slate-800 mb-6">Documents</h1>

      <form onSubmit={handleUpload} className="bg-white p-4 rounded-lg shadow-sm mb-6 max-w-md">
        <ErrorBanner message={error} />

        <label className="block text-sm font-medium text-slate-700 mb-1">Document Type</label>
        <select
          required value={documentType}
          onChange={(e) => setDocumentType(e.target.value)}
          className="w-full border border-slate-300 rounded px-3 py-2 mb-3"
        >
          <option value="">Select type</option>
          {DOCUMENT_TYPES.map((t) => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}
        </select>

        <label className="block text-sm font-medium text-slate-700 mb-1">Related to (optional)</label>
        <select
          value={requestType}
          onChange={(e) => setRequestType(e.target.value)}
          className="w-full border border-slate-300 rounded px-3 py-2 mb-3"
        >
          {REQUEST_TYPES.map((t) => <option key={t} value={t}>{t || 'None'}</option>)}
        </select>

        {requestType && (
          <>
            <label className="block text-sm font-medium text-slate-700 mb-1">Related Request ID</label>
            <input
              type="text" value={requestId}
              onChange={(e) => setRequestId(e.target.value)}
              placeholder="e.g. the FD/account closure request ID"
              className="w-full border border-slate-300 rounded px-3 py-2 mb-3"
            />
          </>
        )}

        <label className="block text-sm font-medium text-slate-700 mb-1">File (PDF, JPG, PNG — max 5MB)</label>
        <input
          type="file" required accept=".pdf,.jpg,.jpeg,.png"
          onChange={(e) => setFile(e.target.files[0])}
          className="w-full border border-slate-300 rounded px-3 py-2 mb-4 text-sm"
        />

        <button
          type="submit" disabled={uploading}
          className="bg-blue-600 text-white text-sm px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {uploading ? 'Uploading...' : 'Upload Document'}
        </button>
      </form>

      <h2 className="text-lg font-medium text-slate-800 mb-3">Uploaded This Session</h2>
      <p className="text-xs text-slate-400 mb-3">
        Note: this list resets on page refresh — document-service doesn't yet have a "list all" endpoint.
      </p>

      {uploaded.length === 0 ? (
        <p className="text-slate-500">No documents uploaded yet.</p>
      ) : (
        <div className="bg-white rounded-lg shadow-sm divide-y divide-slate-100">
          {uploaded.map((d) => (
            <div key={d.id} className="p-4 flex justify-between items-center">
              <div>
                <p className="font-medium text-slate-800">{d.fileName}</p>
                <p className="text-sm text-slate-500">
                  {d.documentType} {d.requestType ? `· ${d.requestType} #${d.requestId}` : ''}
                </p>
              </div>
              <StatusBadge status={d.status} />
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}
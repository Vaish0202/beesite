export default function ErrorBanner({ message }) {
  if (!message) return null;
  return (
    <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded p-3">
      {message}
    </div>
  );
}
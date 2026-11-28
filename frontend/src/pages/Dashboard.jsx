import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <Layout>
      <h1 className="text-2xl font-semibold text-slate-800 mb-2">Welcome, {user?.fullName}</h1>
      <p className="text-slate-500">Use the sidebar to manage your linked accounts, consents, beneficiaries, and payments.</p>
    </Layout>
  );
}
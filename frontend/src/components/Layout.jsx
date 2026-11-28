import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/accounts', label: 'Linked Accounts' },
  { to: '/consents', label: 'Consents' },
  { to: '/beneficiaries', label: 'Beneficiaries' },
  { to: '/payments', label: 'Payments' },
  { to: '/closures', label: 'Closure Requests' },
    { to: '/documents', label: 'Documents' },
    { to: '/fraud-review', label: 'Fraud Review' },
    { to: '/audit-logs', label: 'Audit Logs' },
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-100 flex">
      <aside className="w-56 bg-white border-r border-slate-200 flex flex-col">
        <div className="p-4 border-b border-slate-200">
          <h2 className="font-semibold text-slate-800">UniBank</h2>
          <p className="text-xs text-slate-500 truncate">{user?.fullName}</p>
        </div>
        <nav className="flex-1 p-2">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `block px-3 py-2 rounded text-sm mb-1 ${
                  isActive ? 'bg-blue-50 text-blue-700 font-medium' : 'text-slate-600 hover:bg-slate-50'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <button
          onClick={handleLogout}
          className="m-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded text-left"
        >
          Logout
        </button>
      </aside>
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
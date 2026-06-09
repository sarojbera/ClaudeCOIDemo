import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ROLE_BADGE = {
  EMPLOYEE: 'bg-blue-500',
  LEGAL: 'bg-purple-600',
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const home = user?.role === 'LEGAL' ? '/legal' : '/dashboard';

  return (
    <nav className="bg-slate-900 text-white px-6 py-3 flex justify-between items-center shadow-lg">
      <div className="flex items-center gap-6">
        <Link to={home} className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-xs font-bold shadow">
            COI
          </div>
          <span className="font-semibold text-base tracking-tight group-hover:text-blue-300 transition">
            Disclosure System
          </span>
        </Link>

        <div className="flex items-center gap-1 text-sm">
          {user?.role === 'EMPLOYEE' && (
            <>
              <Link
                to="/dashboard"
                className="px-3 py-1.5 rounded text-slate-300 hover:text-white hover:bg-slate-700 transition"
              >
                Dashboard
              </Link>
              <Link
                to="/disclose"
                className="px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white font-medium transition"
              >
                + New Disclosure
              </Link>
            </>
          )}
          {user?.role === 'LEGAL' && (
            <Link
              to="/legal"
              className="px-3 py-1.5 rounded text-slate-300 hover:text-white hover:bg-slate-700 transition"
            >
              All Disclosures
            </Link>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-slate-600 flex items-center justify-center text-sm font-bold">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="text-sm leading-tight hidden sm:block">
            <div className="font-medium">{user?.name}</div>
            <div className="text-xs text-slate-400">{user?.email}</div>
          </div>
        </div>
        <span className={`text-xs px-2 py-0.5 rounded-full text-white font-semibold ${ROLE_BADGE[user?.role] || 'bg-gray-500'}`}>
          {user?.role}
        </span>
        <button
          onClick={handleLogout}
          className="text-sm text-slate-400 hover:text-white border border-slate-600 hover:border-slate-400 px-3 py-1 rounded transition"
        >
          Sign Out
        </button>
      </div>
    </nav>
  );
}

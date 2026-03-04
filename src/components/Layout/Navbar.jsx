import { useContext, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faHouse, faUser, faBell, faBookmark,
  faKey, faSignOutAlt, faBars, faTimes
} from '@fortawesome/free-solid-svg-icons';

const navLinks = [
  { to: '/', label: 'Feed', icon: faHouse },
  { to: '/profile', label: 'Profile', icon: faUser },
  { to: '/notifications', label: 'Notifications', icon: faBell },
];

export default function Navbar() {
  const { setToken, user } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    setToken(null);
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <nav className="fixed top-0 w-full bg-white border-b border-gray-200 z-50 shadow-sm">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-500 bg-clip-text text-transparent flex-shrink-0">
            SocialApp
          </Link>

          {/* Desktop Tab Navigation */}
          <div className="hidden md:flex items-center bg-gray-100 rounded-full px-1 py-1 gap-1">
            {navLinks.map(({ to, label, icon }) => {
              const isActive = location.pathname === to;
              return (
                <Link
                  key={to}
                  to={to}
                  className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium transition-all
                    ${isActive
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200'
                    }`}
                >
                  <FontAwesomeIcon icon={icon} />
                  <span>{label}</span>
                </Link>
              );
            })}
          </div>

          {/* User Info + Dropdown */}
          <div className="hidden md:flex items-center gap-3 relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex items-center gap-2 hover:bg-gray-100 px-3 py-1.5 rounded-full transition-colors"
            >
              <div className="w-9 h-9 rounded-full overflow-hidden bg-gradient-to-br from-purple-400 to-pink-500 p-0.5 flex-shrink-0">
                <img
                  src={user?.photo || 'https://placehold.co/40x40/7c3aed/white?text=U'}
                  alt={user?.name || 'User'}
                  className="w-full h-full object-cover rounded-full border border-white"
                  onError={(e) => { e.target.src = 'https://placehold.co/40x40/7c3aed/white?text=U'; }}
                />
              </div>
              <span className="text-sm font-semibold text-gray-800">{user?.name || 'User'}</span>
              <FontAwesomeIcon icon={faBars} className="text-gray-400 text-xs" />
            </button>

            {/* Dropdown Menu */}
            {menuOpen && (
              <>
                {/* Backdrop to close on outside click */}
                <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 top-12 z-50 bg-white border border-gray-200 rounded-2xl shadow-lg py-2 w-48">
                  <Link
                    to="/profile"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    <FontAwesomeIcon icon={faUser} className="text-gray-400 w-4" />
                    Profile
                  </Link>
                  <Link
                    to="/settings"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    <FontAwesomeIcon icon={faKey} className="text-gray-400 w-4" />
                    Settings
                  </Link>
                  <div className="border-t border-gray-100 my-1" />
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors"
                  >
                    <FontAwesomeIcon icon={faSignOutAlt} className="w-4" />
                    Logout
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden text-gray-500 p-2 rounded-full hover:bg-gray-100"
          >
            <FontAwesomeIcon icon={menuOpen ? faTimes : faBars} size="lg" />
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 py-3 space-y-1">
          {navLinks.map(({ to, label, icon }) => {
            const isActive = location.pathname === to;
            return (
              <Link
                key={to}
                to={to}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all
                  ${isActive
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-600 hover:bg-gray-50'
                  }`}
              >
                <FontAwesomeIcon icon={icon} className="w-4" />
                <span>{label}</span>
              </Link>
            );
          })}

          {/* User + Logout in mobile menu */}
          <div className="pt-2 mt-2 border-t border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full overflow-hidden">
                <img
                  src={user?.photo || 'https://placehold.co/40x40/7c3aed/white?text=U'}
                  alt={user?.name}
                  className="w-full h-full object-cover"
                  onError={(e) => { e.target.src = 'https://placehold.co/40x40/7c3aed/white?text=U'; }}
                />
              </div>
              <span className="text-sm font-semibold text-gray-800">{user?.name || 'User'}</span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-sm text-red-500 hover:bg-red-50 px-3 py-1.5 rounded-lg transition"
            >
              <FontAwesomeIcon icon={faSignOutAlt} />
              Logout
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}

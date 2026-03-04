import { Link, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faNewspaper, faPenToSquare, faGlobe, faBookmark
} from '@fortawesome/free-solid-svg-icons';

const links = [
  { to: '/', label: 'Feed', icon: faNewspaper },
  { to: '/my-posts', label: 'My Posts', icon: faPenToSquare },
  { to: '/community', label: 'Community', icon: faGlobe },
  { to: '/bookmarks', label: 'Saved', icon: faBookmark },
];

export default function LeftSidebar() {
  const location = useLocation();

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-2 sticky top-24">
      <nav className="flex flex-col gap-1">
        {links.map(({ to, label, icon }) => {
          const isActive = location.pathname === to;
          return (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all
                ${isActive
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
            >
              <FontAwesomeIcon
                icon={icon}
                className={`w-4 ${isActive ? 'text-blue-500' : 'text-gray-400'}`}
              />
              {label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

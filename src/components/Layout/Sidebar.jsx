import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUserPlus, faSpinner, faMagnifyingGlass, faUserGroup } from '@fortawesome/free-solid-svg-icons';
import api from '../../api';
import toast from 'react-hot-toast';

export default function Sidebar() {
  const { user } = useContext(AuthContext);
  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!user) {
      setIsLoading(false);
      return;
    }
    const fetchSuggestions = async () => {
      try {
        const { data } = await api.get('/users/suggestions?limit=5');
        let usersList = [];
        if (Array.isArray(data.users)) usersList = data.users;
        else if (Array.isArray(data.data)) usersList = data.data;
        else if (Array.isArray(data)) usersList = data;

        const filtered = usersList.filter(u => u._id !== user?._id);
        setSuggestions(filtered);
      } catch (error) {
        console.error('Could not fetch suggestions', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSuggestions();
  }, [user]);

  const handleFollow = async (userId) => {
    try {
      await api.put(`/users/${userId}/follow`);
      toast.success('Followed!');
      setSuggestions(suggestions.filter(s => s._id !== userId));
    } catch {
      toast.error('Failed to follow user');
    }
  };

  // Filter suggestions by search query
  const filtered = suggestions.filter(s =>
    (s.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (s.username || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 sticky top-24">
      {/* Header */}
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <FontAwesomeIcon icon={faUserGroup} className="text-blue-500 text-sm" />
          <h3 className="font-bold text-gray-800 text-sm">Suggested Friends</h3>
        </div>
        {!isLoading && suggestions.length > 0 && (
          <span className="text-xs font-semibold text-blue-600 bg-blue-50 rounded-full px-2 py-0.5">
            {suggestions.length}
          </span>
        )}
      </div>

      {/* Search Input */}
      <div className="relative mb-4">
        <span className="absolute inset-y-0 left-3 flex items-center text-gray-400 pointer-events-none">
          <FontAwesomeIcon icon={faMagnifyingGlass} className="text-xs" />
        </span>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search friends..."
          className="w-full pl-8 pr-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-300 transition-all placeholder-gray-400"
        />
      </div>

      {/* List */}
      {isLoading ? (
        <div className="flex justify-center py-4">
          <FontAwesomeIcon icon={faSpinner} spin className="text-blue-400" />
        </div>
      ) : filtered.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-4">
          {searchQuery ? 'No results found.' : 'No suggestions right now.'}
        </p>
      ) : (
        <div className="space-y-3">
          {filtered.map((suggestion) => (
            <div key={suggestion._id || suggestion.id} className="flex items-center justify-between">
              <div className="flex items-center space-x-3 overflow-hidden">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-pink-500 p-0.5 flex-shrink-0">
                  <img
                    src={suggestion.photo || 'https://placehold.co/40x40/7c3aed/white?text=U'}
                    alt={suggestion.name}
                    className="w-full h-full object-cover rounded-full border border-white"
                    onError={(e) => { e.target.src = 'https://placehold.co/40x40/7c3aed/white?text=U'; }}
                  />
                </div>
                <div className="truncate">
                  <h4 className="text-sm font-semibold text-gray-900 truncate">{suggestion.name || 'User'}</h4>
                  <p className="text-xs text-gray-400 truncate">
                    @{suggestion.username || (suggestion.name || 'user').toLowerCase().replace(/\s/g, '')}
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleFollow(suggestion._id || suggestion.id)}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-full transition-colors flex-shrink-0"
              >
                <FontAwesomeIcon icon={faUserPlus} className="mr-1" /> Follow
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

import { useState, useEffect } from 'react';
import Navbar from '../../components/Layout/Navbar';
import api from '../../api';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBell, faSpinner, faCheckDouble } from '@fortawesome/free-solid-svg-icons';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const { data } = await api.get('/notifications');
        const raw = data.data || data;
        const list = Array.isArray(raw.notifications) ? raw.notifications
          : Array.isArray(raw) ? raw : [];
        setNotifications(list);
      } catch (err) {
        console.error(err);
        toast.error('Failed to load notifications');
      } finally {
        setIsLoading(false);
      }
    };
    fetchNotifications();
  }, []);

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications(notifications.map(n => ({ ...n, isRead: true })));
      toast.success('All marked as read');
    } catch {
      toast.error('Failed to mark all as read');
    }
  };

  const markRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications(notifications.map(n => n._id === id ? { ...n, isRead: true } : n));
    } catch (err) {
      console.error(err);
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="min-h-screen bg-gray-50 pt-20 pb-10">
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <FontAwesomeIcon icon={faBell} className="text-purple-500 text-lg" />
            <h1 className="text-xl font-bold text-gray-900">Notifications</h1>
            {unreadCount > 0 && (
              <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                {unreadCount}
              </span>
            )}
          </div>
          {unreadCount > 0 && (
            <button
              onClick={markAllRead}
              className="flex items-center gap-1.5 text-sm text-purple-600 hover:text-purple-700 font-medium"
            >
              <FontAwesomeIcon icon={faCheckDouble} />
              Mark all read
            </button>
          )}
        </div>

        {/* List */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <FontAwesomeIcon icon={faSpinner} spin size="2x" className="text-purple-400" />
            </div>
          ) : notifications.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <FontAwesomeIcon icon={faBell} size="3x" className="mb-3 opacity-30" />
              <p className="font-medium">No notifications yet</p>
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n._id}
                onClick={() => !n.isRead && markRead(n._id)}
                className={`flex items-start gap-3 px-4 py-3.5 border-b border-gray-50 last:border-0 cursor-pointer transition-colors
                  ${n.isRead ? 'bg-white' : 'bg-purple-50 hover:bg-purple-100'}`}
              >
                {/* Avatar */}
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-pink-500 p-0.5 flex-shrink-0">
                  <img
                    src={n.sender?.photo || 'https://placehold.co/40x40/7c3aed/white?text=U'}
                    alt={n.sender?.name || 'User'}
                    className="w-full h-full object-cover rounded-full border border-white"
                    onError={(e) => { e.target.src = 'https://placehold.co/40x40/7c3aed/white?text=U'; }}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-800">
                    <span className="font-semibold">{n.sender?.name || 'Someone'}</span>{' '}
                    {n.content || n.message || n.type}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {n.createdAt ? formatDistanceToNow(new Date(n.createdAt), { addSuffix: true }) : ''}
                  </p>
                </div>
                {!n.isRead && (
                  <div className="w-2.5 h-2.5 rounded-full bg-purple-500 flex-shrink-0 mt-1.5" />
                )}
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}

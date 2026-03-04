import { useState, useEffect, useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBell, faCheckDouble } from '@fortawesome/free-solid-svg-icons';
import { formatDistanceToNow } from 'date-fns';
import api from '../../api';
import toast from 'react-hot-toast';

export default function NotificationsDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const [notifRes, countRes] = await Promise.all([
          api.get('/notifications?page=1&limit=10'),
          api.get('/notifications/unread-count')
        ]);
        setNotifications(notifRes.data.notifications || notifRes.data.data || []);
        
        // Sometimes the API returns a number directly, sometimes an object
        const unread = countRes.data.count ?? countRes.data.unreadCount ?? 0;
        setUnreadCount(Number(unread));
      } catch (error) {
        console.error("Failed to load notifications", error);
      }
    };

    fetchNotifications();

    // Close dropdown on outside click
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications(notifications.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
      toast.success('All notifications marked as read');
    } catch {
      toast.error('Failed to mark all as read');
    }
  };

  const markAsRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications(notifications.map(n => 
        (n._id || n.id) === id ? { ...n, isRead: true } : n
      ));
      setUnreadCount(Math.max(0, unreadCount - 1));
    } catch {
      console.error('Failed to mark notification as read');
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative text-gray-600 hover:text-purple-600 transition-colors p-2 rounded-full hover:bg-gray-100 focus:outline-none"
      >
        <FontAwesomeIcon icon={faBell} size="lg" />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 inline-flex items-center justify-center px-1.5 py-1 text-xs font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 bg-red-500 rounded-full">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50">
          <div className="px-4 py-3 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
            <h3 className="font-bold text-gray-800">Notifications</h3>
            {unreadCount > 0 && (
              <button 
                onClick={handleMarkAllRead}
                className="text-xs text-purple-600 hover:text-purple-800 font-medium flex items-center gap-1"
              >
                <FontAwesomeIcon icon={faCheckDouble} /> Mark all read
              </button>
            )}
          </div>
          
          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="px-4 py-8 text-center text-gray-500 text-sm">
                No new notifications
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {notifications.map((notif) => (
                  <div 
                    key={notif._id || notif.id} 
                    className={`p-4 hover:bg-gray-50 transition-colors cursor-pointer ${!notif.isRead ? 'bg-purple-50/30' : ''}`}
                    onClick={() => !notif.isRead && markAsRead(notif._id || notif.id)}
                  >
                    <div className="flex gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-pink-500 p-0.5 flex-shrink-0">
                        <img 
                          src={notif.sender?.photo || 'https://via.placeholder.com/150'} 
                          alt="Sender" 
                          className="w-full h-full object-cover rounded-full border border-white"
                          onError={(e) => { e.target.src = 'https://via.placeholder.com/150' }}
                        />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-gray-800">
                          <span className="font-semibold">{notif.sender?.name || 'Someone'}</span>{' '}
                          {notif.type === 'like' ? 'liked your post' : 
                           notif.type === 'comment' ? 'commented on your post' : 
                           notif.type === 'follow' ? 'started following you' : 
                           (notif.message || 'interacted with you')}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          {notif.createdAt ? formatDistanceToNow(new Date(notif.createdAt), {addSuffix: true}) : 'Just now'}
                        </p>
                      </div>
                      {!notif.isRead && (
                        <div className="w-2 h-2 rounded-full bg-purple-500 mt-2 ml-auto flex-shrink-0"></div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

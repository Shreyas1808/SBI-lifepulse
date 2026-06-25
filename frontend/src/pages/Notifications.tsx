import React, { useEffect, useState } from 'react';
import { useUser } from '../context/UserContext';
import { getNotifications, markNotificationAsRead } from '../services/notificationService';
import type { Notification } from '../types';
import { FiCheck, FiAlertCircle } from 'react-icons/fi';

export const Notifications: React.FC = () => {
  const { currentUser } = useUser();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchNotifs = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getNotifications(currentUser.id);
      setNotifications(data);
    } catch (e) {
      console.error(e);
      setError('Failed to fetch notifications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifs();
  }, [currentUser.id]);

  const handleMarkRead = async (id: string) => {
    try {
      await markNotificationAsRead(id);
      // Update local state
      setNotifications(prev =>
        prev.map(n => (n._id === id ? { ...n, is_read: true } : n))
      );
    } catch (e) {
      console.error(e);
      alert('Failed to update notification state.');
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Title block */}
      <div>
        <h1 className="text-3xl font-extrabold text-secondary tracking-tight m-0">Alert Timeline</h1>
        <p className="text-sm font-medium text-gray-500 mt-1">
          Historical notifications and action recommendations
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
          <FiAlertCircle className="h-5 w-5 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl bg-white p-12 shadow-premium flex flex-col gap-4 items-center justify-center border border-gray-100">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-primary" />
          <span className="text-xs font-bold text-gray-400">Loading alerts timeline...</span>
        </div>
      ) : (
        <div className="relative rounded-2xl border border-gray-100 bg-white p-8 shadow-premium">
          {/* Vertical timeline line */}
          <div className="absolute left-12 top-10 bottom-10 w-[2px] bg-gray-100" />

          <div className="flex flex-col gap-8">
            {notifications.map((notif) => {
              const date = new Date(notif.timestamp);
              return (
                <div key={notif._id} className="relative flex items-start pl-14 transition-premium">
                  
                  {/* Timeline point */}
                  <div className={`absolute left-3.5 flex h-5 w-5 items-center justify-center rounded-full border-4 border-white ${
                    notif.is_read ? 'bg-gray-300' : 'bg-primary'
                  } shadow-sm z-10`} />

                  <div className={`flex flex-1 flex-col justify-between gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center ${
                    notif.is_read 
                      ? 'border-gray-50 bg-gray-50/20 opacity-75' 
                      : 'border-gray-100 bg-white shadow-sm'
                  }`}>
                    <div className="flex flex-col gap-1 max-w-xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-extrabold text-secondary leading-tight">
                          {notif.title}
                        </span>
                        
                        {/* Priority Badge */}
                        <span className={`rounded-md px-2 py-0.5 text-[9px] font-extrabold uppercase ${
                          notif.priority === 'high'
                            ? 'bg-red-500/10 text-red-500'
                            : notif.priority === 'medium'
                            ? 'bg-[#FFCC00]/10 text-[#FFCC00]'
                            : 'bg-gray-100 text-gray-500'
                        }`}>
                          {notif.priority}
                        </span>

                        {notif.is_read && (
                          <span className="rounded-md bg-gray-100 px-1.5 py-0.5 text-[9px] font-bold text-gray-400">
                            Read
                          </span>
                        )}
                      </div>

                      <p className="mt-1 text-xs font-semibold text-gray-600 leading-relaxed">
                        {notif.message}
                      </p>
                      <span className="text-[10px] font-bold text-gray-400 mt-1">
                        {date.toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>

                    {!notif.is_read && (
                      <button
                        onClick={() => handleMarkRead(notif._id)}
                        className="flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3.5 py-1.5 text-xs font-bold text-gray-500 transition-premium hover:bg-gray-50"
                      >
                        <FiCheck />
                        <span>Acknowledge</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            {notifications.length === 0 && (
              <div className="py-8 text-center text-gray-400 text-xs font-bold">
                No notifications logged for this user persona.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
export default Notifications;

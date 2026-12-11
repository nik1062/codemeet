import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import AppNavbar from '../components/Layout/AppNavbar';
import apiClient from '../api/client';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await apiClient.get('/notifications');
      const data = res.data || res;
      setNotifications(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error('Failed to load notifications');
    }
  };

  const markAsRead = async (id) => {
    try {
      await apiClient.put(`/notifications/${id}/read`);
      setNotifications(notifications.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
    } catch (err) {
      toast.error('Error marking as read');
    }
  };

  return (
    <div className="min-h-screen bg-signal-white text-ink-black">
      <AppNavbar />
      <div className="max-w-2xl mx-auto p-8 space-y-6">
        <div>
          <span className="mono-meta-label block">Inbox</span>
          <h1 className="font-display text-4xl font-extrabold tracking-[-0.03em] text-onyx mt-1">Notifications</h1>
        </div>

        <div className="space-y-3">
          {notifications.length === 0 ? (
            <div className="cu-card-mist text-center py-10 text-slate-text">No notifications yet.</div>
          ) : (
            notifications.map((notif) => (
              <div
                key={notif._id}
                className={`p-5 rounded-card border ${
                  notif.isRead ? 'bg-mist border-bone' : 'bg-signal-white border-signal-blue'
                }`}
              >
                <div className="flex justify-between items-start gap-4">
                  <p className={notif.isRead ? 'text-slate-text text-sm' : 'text-onyx font-semibold text-sm'}>
                    {notif.message}
                  </p>
                  {!notif.isRead && (
                    <button
                      onClick={() => markAsRead(notif._id)}
                      className="btn-ghost btn-ghost-blue text-xs py-1 px-3 whitespace-nowrap"
                    >
                      Mark as read
                    </button>
                  )}
                </div>
                <p className="mono-meta-label mt-2">{new Date(notif.createdAt).toLocaleString()}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

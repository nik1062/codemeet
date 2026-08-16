import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/notifications', {
        headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
      });
      const data = await res.json();
      if (res.ok) setNotifications(data);
    } catch (err) {
      toast.error('Failed to load notifications');
    }
  };

  const markAsRead = async (id) => {
    try {
      const res = await fetch(`http://localhost:5000/api/notifications/${id}/read`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
      });
      if (res.ok) {
        setNotifications(notifications.map(n => n._id === id ? { ...n, isRead: true } : n));
      }
    } catch (err) {
      toast.error('Error marking as read');
    }
  };

  return (
    <div className="min-h-screen bg-neutral-900 text-white p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold">Notifications</h1>
        <div className="space-y-4">
          {notifications.length === 0 ? (
            <p className="text-neutral-400">No notifications yet.</p>
          ) : (
            notifications.map(notif => (
              <div key={notif._id} className={`p-4 rounded-lg border ${notif.isRead ? 'bg-neutral-800 border-neutral-700' : 'bg-neutral-800 border-blue-500'}`}>
                <div className="flex justify-between items-start">
                  <p className={`${notif.isRead ? 'text-neutral-300' : 'text-white font-medium'}`}>{notif.message}</p>
                  {!notif.isRead && (
                    <button onClick={() => markAsRead(notif._id)} className="text-xs text-blue-400 hover:text-blue-300 ml-4 whitespace-nowrap">
                      Mark as read
                    </button>
                  )}
                </div>
                <p className="text-xs text-neutral-500 mt-2">{new Date(notif.createdAt).toLocaleString()}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

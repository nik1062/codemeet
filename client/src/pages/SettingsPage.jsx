import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

export default function SettingsPage() {
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const navigate = useNavigate();

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/users/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('accessToken')}`
        },
        body: JSON.stringify({ name, bio })
      });
      const data = await res.json();
      if (res.ok) toast.success(data.message || 'Profile updated');
      else toast.error(data.message || 'Failed to update profile');
    } catch (err) {
      toast.error('Error updating profile');
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/users/password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('accessToken')}`
        },
        body: JSON.stringify({ currentPassword, newPassword })
      });
      const data = await res.json();
      if (res.ok) toast.success(data.message || 'Password updated');
      else toast.error(data.message || 'Failed to update password');
    } catch (err) {
      toast.error('Error updating password');
    }
  };

  return (
    <div className="min-h-screen bg-neutral-900 text-white p-8">
      <div className="max-w-2xl mx-auto space-y-8">
        <h1 className="text-3xl font-bold">Settings</h1>
        
        <form onSubmit={handleProfileUpdate} className="bg-neutral-800 p-6 rounded-lg space-y-4">
          <h2 className="text-xl font-semibold mb-4">Profile Information</h2>
          <div>
            <label className="block text-sm font-medium text-neutral-400 mb-1">Name</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full bg-neutral-700 border border-neutral-600 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-400 mb-1">Bio</label>
            <textarea value={bio} onChange={e => setBio(e.target.value)} className="w-full bg-neutral-700 border border-neutral-600 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" rows="3"></textarea>
          </div>
          <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors">Update Profile</button>
        </form>

        <form onSubmit={handlePasswordUpdate} className="bg-neutral-800 p-6 rounded-lg space-y-4">
          <h2 className="text-xl font-semibold mb-4">Change Password</h2>
          <div>
            <label className="block text-sm font-medium text-neutral-400 mb-1">Current Password</label>
            <input type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} required className="w-full bg-neutral-700 border border-neutral-600 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-400 mb-1">New Password</label>
            <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} required className="w-full bg-neutral-700 border border-neutral-600 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors">Update Password</button>
        </form>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import toast from 'react-hot-toast';
import AppNavbar from '../components/Layout/AppNavbar';
import apiClient from '../api/client';

export default function SettingsPage() {
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await apiClient.put('/users/profile', { name, bio });
      toast.success(res.data?.message || res.message || 'Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await apiClient.put('/users/password', { currentPassword, newPassword });
      toast.success(res.data?.message || res.message || 'Password updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password');
    }
  };

  return (
    <div className="min-h-screen bg-signal-white text-ink-black">
      <AppNavbar />
      <div className="max-w-2xl mx-auto p-8 space-y-8">
        <div>
          <span className="mono-meta-label block">Account</span>
          <h1 className="font-display text-4xl font-extrabold tracking-[-0.03em] text-onyx mt-1">Settings</h1>
        </div>

        <form onSubmit={handleProfileUpdate} className="cu-card-mist space-y-4">
          <h2 className="font-display text-xl font-bold text-onyx">Profile Information</h2>
          <div>
            <label className="block text-sm font-semibold text-ink-black mb-1.5">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-signal-white border border-cloud rounded-input px-4 py-2.5 text-ink-black focus:border-signal-blue outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-ink-black mb-1.5">Bio</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full bg-signal-white border border-cloud rounded-input px-4 py-2.5 text-ink-black focus:border-signal-blue outline-none"
              rows="3"
            />
          </div>
          <button type="submit" className="btn-primary">
            Update Profile
          </button>
        </form>

        <form onSubmit={handlePasswordUpdate} className="cu-card-mist space-y-4">
          <h2 className="font-display text-xl font-bold text-onyx">Change Password</h2>
          <div>
            <label className="block text-sm font-semibold text-ink-black mb-1.5">Current Password</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
              className="w-full bg-signal-white border border-cloud rounded-input px-4 py-2.5 text-ink-black focus:border-signal-blue outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-ink-black mb-1.5">New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              className="w-full bg-signal-white border border-cloud rounded-input px-4 py-2.5 text-ink-black focus:border-signal-blue outline-none"
            />
          </div>
          <button type="submit" className="btn-primary">
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import DashboardPage from './pages/DashboardPage';
import LiveRoomPage from './pages/LiveRoomPage';
import ReportPage from './pages/ReportPage';

import LandingPage from './pages/LandingPage';
import OnboardingPage from './pages/OnboardingPage';
import CreateSessionPage from './pages/CreateSessionPage';
import QuestionsPage from './pages/QuestionsPage';
import ProfilePage from './pages/ProfilePage';
import PlaybackPage from './pages/PlaybackPage';

export default function App() {
  return (
    <Router>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/room/demo" element={<LiveRoomPage />} />
        <Route path="/room/demo/lobby" element={<LiveRoomPage />} />
        <Route path="/room/demo/report" element={<ReportPage />} />
        <Route path="/sessions/create" element={<CreateSessionPage />} />
        <Route path="/questions" element={<QuestionsPage />} />
        <Route path="/profile/:username" element={<ProfilePage />} />
        <Route path="/playback/:id" element={<PlaybackPage />} />
      </Routes>
    </Router>
  );
}

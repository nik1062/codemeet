import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import DashboardPage from './pages/DashboardPage';
import NotFoundPage from './pages/NotFoundPage';
import ProtectedRoute from './components/Auth/ProtectedRoute';

const OnboardingPage = lazy(() => import('./pages/OnboardingPage'));
const LiveRoomPage = lazy(() => import('./pages/LiveRoomPage'));
const ReportPage = lazy(() => import('./pages/ReportPage'));
const SessionsPage = lazy(() => import('./pages/SessionsPage'));
const CreateSessionPage = lazy(() => import('./pages/CreateSessionPage'));
const QuestionsPage = lazy(() => import('./pages/QuestionsPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const PlaybackPage = lazy(() => import('./pages/PlaybackPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const NotificationsPage = lazy(() => import('./pages/NotificationsPage'));
const QuestionEditorPage = lazy(() => import('./pages/QuestionEditorPage'));
const AnalyticsDashboardPage = lazy(() => import('./pages/AnalyticsDashboardPage'));
const OrgPage = lazy(() => import('./pages/OrgPage'));
const CognitiveTimelinePage = lazy(() => import('./pages/CognitiveTimelinePage'));
const AntiPatternsPage = lazy(() => import('./pages/AntiPatternsPage'));
const ProbeTimelinePage = lazy(() => import('./pages/ProbeTimelinePage'));
const QuestionHealthPage = lazy(() => import('./pages/QuestionHealthPage'));
const VerifyCredentialPage = lazy(() => import('./pages/VerifyCredentialPage'));
const CalibrationPage = lazy(() => import('./pages/CalibrationPage'));
const FairnessPage = lazy(() => import('./pages/FairnessPage'));

function PageLoader() {
  return (
    <div className="min-h-screen bg-signal-white flex items-center justify-center">
      <div className="flex items-center gap-3 px-5 py-3 rounded-pill bg-mist border border-bone">
        <span className="w-2.5 h-2.5 rounded-full bg-brand-violet animate-pulse" />
        <span className="font-mono text-xs text-slate-text uppercase tracking-wider">Loading workspace...</span>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <Toaster position="top-right" />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/onboarding" element={<ProtectedRoute><OnboardingPage /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          <Route path="/sessions" element={<ProtectedRoute><SessionsPage /></ProtectedRoute>} />
          <Route path="/sessions/create" element={<ProtectedRoute><CreateSessionPage /></ProtectedRoute>} />
          <Route path="/room/demo" element={<LiveRoomPage />} />
          <Route path="/room/demo/lobby" element={<LiveRoomPage />} />
          <Route path="/room/demo/report" element={<ReportPage />} />
          <Route path="/room/:id" element={<ProtectedRoute><LiveRoomPage /></ProtectedRoute>} />
          <Route path="/room/:id/lobby" element={<ProtectedRoute><LiveRoomPage /></ProtectedRoute>} />
          <Route path="/room/:id/report" element={<ProtectedRoute><ReportPage /></ProtectedRoute>} />
          <Route path="/questions" element={<ProtectedRoute><QuestionsPage /></ProtectedRoute>} />
          <Route path="/questions/create" element={<ProtectedRoute><QuestionEditorPage /></ProtectedRoute>} />
          <Route path="/profile/:username" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="/playback/demo" element={<PlaybackPage />} />
          <Route path="/playback/:id" element={<ProtectedRoute><PlaybackPage /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
          <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
          <Route path="/analytics" element={<ProtectedRoute><AnalyticsDashboardPage /></ProtectedRoute>} />
          <Route path="/org" element={<ProtectedRoute><OrgPage /></ProtectedRoute>} />
          <Route path="/org/:id" element={<ProtectedRoute><OrgPage /></ProtectedRoute>} />
          <Route path="/org/question-health" element={<ProtectedRoute><QuestionHealthPage /></ProtectedRoute>} />
          <Route path="/org/fairness" element={<ProtectedRoute><FairnessPage /></ProtectedRoute>} />
          <Route path="/practice/cognitive-timeline/:sessionId" element={<ProtectedRoute><CognitiveTimelinePage /></ProtectedRoute>} />
          <Route path="/practice/anti-patterns" element={<ProtectedRoute><AntiPatternsPage /></ProtectedRoute>} />
          <Route path="/interviewer/probe-timeline/:sessionId" element={<ProtectedRoute><ProbeTimelinePage /></ProtectedRoute>} />
          <Route path="/interviewer/calibration" element={<ProtectedRoute><CalibrationPage /></ProtectedRoute>} />
          <Route path="/verify/:credentialId" element={<VerifyCredentialPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </Router>
  );
}

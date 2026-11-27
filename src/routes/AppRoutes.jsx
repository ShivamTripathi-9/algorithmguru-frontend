import { Routes, Route } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import ProtectedRoute from "./ProtectedRoute";
import GuestOnlyRoute from "./GuestOnlyRoute";
import HomePage from "../pages/HomePage";
import LoginPage from "../pages/LoginPage";
import SignupPage from "../pages/SignupPage";
import DashboardPage from "../pages/DashboardPage";
import ProjectsPage from "../pages/ProjectsPage";
import ProjectDetailsPage from "../pages/ProjectDetailsPage";
import LearnPage from "../pages/LearnPage";
import ProfilePage from "../pages/ProfilePage";
import SettingsPage from "../pages/SettingsPage";
import NotFoundPage from "../pages/NotFoundPage";
import CertificatesPage from "../pages/CertificatesPage";
import AchievementsPage from "../pages/AchievementsPage";
import TwoFactorSetupPage from "../pages/TwoFactorSetupPage";
import TwoFactorVerifyPage from "../pages/TwoFactorVerifyPage";
import QuizPage from "../pages/QuizPage";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/learn/:projectId/:stepId" element={<LearnPage />} />

      <Route element={<MainLayout />}>
        {/* Home is guest-only — logged-in users get bounced to /dashboard */}
        <Route element={<GuestOnlyRoute />}>
          <Route path="/" element={<HomePage />} />
        </Route>

        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        {/* Mid-login step: only reachable with a pending 2FA login,
            page itself redirects to /login if there isn't one */}
        <Route path="/2fa/verify" element={<TwoFactorVerifyPage />} />

        {/* Protected routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/2fa/setup" element={<TwoFactorSetupPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:id" element={<ProjectDetailsPage />} />
          <Route path="/projects/:id/quiz" element={<QuizPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/certificates" element={<CertificatesPage />} />
          <Route path="/achievements" element={<AchievementsPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
import { Suspense, lazy } from "react";
import { Routes, Route } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import ProtectedRoute from "./ProtectedRoute";
import GuestOnlyRoute from "./GuestOnlyRoute";
import HomePage from "../pages/HomePage";
import LoginPage from "../pages/LoginPage";
import SignupPage from "../pages/SignupPage";
import NotFoundPage from "../pages/NotFoundPage";
import TwoFactorSetupPage from "../pages/TwoFactorSetupPage";
import TwoFactorVerifyPage from "../pages/TwoFactorVerifyPage";
import OAuthCallbackPage from "../pages/OAuthCallbackPage";

const DashboardPage = lazy(() => import("../pages/DashboardPage"));
const ProjectsPage = lazy(() => import("../pages/ProjectsPage"));
const ProjectDetailsPage = lazy(() => import("../pages/ProjectDetailsPage"));
const LearnPage = lazy(() => import("../pages/LearnPage"));
const QuizPage = lazy(() => import("../pages/QuizPage"));
const ProfilePage = lazy(() => import("../pages/ProfilePage"));
const SettingsPage = lazy(() => import("../pages/SettingsPage"));
const CertificatesPage = lazy(() => import("../pages/CertificatesPage"));
const AchievementsPage = lazy(() => import("../pages/AchievementsPage"));
const AboutPage = lazy(() => import("../pages/AboutPage"));
const ContactPage = lazy(() => import("../pages/ContactPage"));
const PrivacyPage = lazy(() => import("../pages/PrivacyPage"));
const TermsPage = lazy(() => import("../pages/TermsPage"));
const SupportPage = lazy(() => import("../pages/SupportPage"));

function RouteFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-[#F7FAFB]">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-[#119DA4]" />
    </div>
  );
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        {/* Protected workspace routes outside MainLayout */}
        <Route element={<ProtectedRoute />}>
          <Route path="/learn/:projectId/:stepId" element={<LearnPage />} />
        </Route>

        <Route element={<MainLayout />}>
          {/* Home is guest-only — logged-in users get bounced to /dashboard */}
          <Route element={<GuestOnlyRoute />}>
            <Route path="/" element={<HomePage />} />
          </Route>

          {/* Public informational & catalog pages */}
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/support" element={<SupportPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:id" element={<ProjectDetailsPage />} />

          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/auth/oauth/callback" element={<OAuthCallbackPage />} />

          {/* Mid-login step: only reachable with a pending 2FA login,
              page itself redirects to /login if there isn't one */}
          <Route path="/2fa/verify" element={<TwoFactorVerifyPage />} />

          {/* Protected routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/2fa/setup" element={<TwoFactorSetupPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/projects/:id/quiz" element={<QuizPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/certificates" element={<CertificatesPage />} />
            <Route path="/achievements" element={<AchievementsPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

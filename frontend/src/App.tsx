import React, { Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/useAuthStore';
import { ToastContainer } from '@/components/ui/ToastContainer';
import { ProtectedRoute } from '@/components/common/ProtectedRoute';

import { LandingPage } from '@/pages/LandingPage';
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { ForgotPasswordPage, OAuthCallbackPage, ResetPasswordPage, VerifyEmailPage } from '@/pages/auth/AuthUtilityPages';
import { DashboardPage } from '@/pages/DashboardPage';
import { TemplateGalleryPage } from '@/pages/TemplateGalleryPage';
import { ProfileBuilderPage } from '@/pages/ProfileBuilderPage';
import { JobMatcherPage } from '@/pages/JobMatcherPage';
import { ExportHistoryPage } from '@/pages/ExportHistoryPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { AdminPanelPage } from '@/pages/admin/AdminPanelPage';

const ResumeEditorPage = React.lazy(() =>
  import('@/pages/ResumeEditorPage').then((m) => ({ default: m.ResumeEditorPage }))
);

function App() {
  const bootstrap = useAuthStore((s) => s.bootstrap);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  return (
    <BrowserRouter>
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-[#0B0F1A]">
            <div className="h-9 w-9 animate-spin rounded-full border-4 border-indigoBrand/20 border-t-indigoBrand" />
          </div>
        }
      >
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/templates" element={<TemplateGalleryPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/oauth/callback" element={<OAuthCallbackPage />} />

          <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><ProfileBuilderPage /></ProtectedRoute>} />
          <Route path="/editor/:id" element={<ProtectedRoute><ResumeEditorPage /></ProtectedRoute>} />
          <Route path="/job-matcher" element={<ProtectedRoute><JobMatcherPage /></ProtectedRoute>} />
          <Route path="/exports" element={<ProtectedRoute><ExportHistoryPage /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute adminOnly><AdminPanelPage /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      <ToastContainer />
    </BrowserRouter>
  );
}

export default App;

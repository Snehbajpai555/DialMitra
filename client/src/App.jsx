import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import AdminLayout from './layouts/AdminLayout';
import { ToastProvider } from './components/Toast';
import ProtectedRoute from './components/ProtectedRoute';
import { ThemeProvider } from './context/ThemeContext';

const LoginPage = lazy(() => import('./pages/LoginPage'));
const HomePage = lazy(() => import('./pages/HomePage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const People = lazy(() => import('./pages/People'));
const Opportunities = lazy(() => import('./pages/Opportunities'));
const SalesFlow = lazy(() => import('./pages/SalesFlow'));
const Drives = lazy(() => import('./pages/Drives'));
const CallHistory = lazy(() => import('./pages/CallHistory'));
const MitraAI = lazy(() => import('./pages/MitraAI'));
const TemplatesPage = lazy(() => import('./pages/TemplatesPage'));
const Insights = lazy(() => import('./pages/Insights'));
const WhatsAppPage = lazy(() => import('./pages/WhatsAppPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const HelpPage = lazy(() => import('./pages/HelpPage'));

function Protected({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <Suspense fallback={<main className="grid min-h-screen place-items-center bg-[#F6F7FB] text-sm font-semibold text-slate-500">Loading DialMitra...</main>}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />

              <Route element={<Protected><AdminLayout /></Protected>}>
                <Route path="/dashboard" element={<ProtectedRoute path="/dashboard"><DashboardPage /></ProtectedRoute>} />
                <Route path="/contacts" element={<ProtectedRoute path="/contacts"><People /></ProtectedRoute>} />
                <Route path="/leads" element={<ProtectedRoute path="/leads"><Opportunities /></ProtectedRoute>} />
                <Route path="/pipeline" element={<ProtectedRoute path="/pipeline"><SalesFlow /></ProtectedRoute>} />
                <Route path="/campaigns" element={<ProtectedRoute path="/campaigns"><Drives /></ProtectedRoute>} />
                <Route path="/call-logs" element={<ProtectedRoute path="/call-logs"><CallHistory /></ProtectedRoute>} />
                <Route path="/ai-agent" element={<ProtectedRoute path="/ai-agent"><MitraAI /></ProtectedRoute>} />
                <Route path="/templates" element={<ProtectedRoute path="/templates"><TemplatesPage /></ProtectedRoute>} />
                <Route path="/reports" element={<ProtectedRoute path="/reports"><Insights /></ProtectedRoute>} />
                <Route path="/whatsapp" element={<ProtectedRoute path="/whatsapp"><WhatsAppPage /></ProtectedRoute>} />
                <Route path="/settings" element={<ProtectedRoute path="/settings"><SettingsPage /></ProtectedRoute>} />
                <Route path="/help" element={<ProtectedRoute path="/help"><HelpPage /></ProtectedRoute>} />
                <Route path="/calls" element={<ProtectedRoute path="/call-logs"><CallHistory /></ProtectedRoute>} />
                <Route path="/ai-calling" element={<ProtectedRoute path="/ai-agent"><MitraAI /></ProtectedRoute>} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
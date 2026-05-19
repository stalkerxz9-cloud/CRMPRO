import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Layout } from './components/layout/Layout';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { ContactsPage } from './pages/ContactsPage';
import { CallsPage } from './pages/CallsPage';
import { ActivitiesPage } from './pages/ActivitiesPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { SettingsPage } from './pages/SettingsPage';
import { MessagesPage } from './pages/MessagesPage';
import { useStore } from './store/useStore';
import { Phone, PhoneOff } from 'lucide-react';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useStore((s) => s.isAuthenticated);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function ActiveCallBar() {
  const { activeCallId, calls, setActiveCall, updateCall } = useStore();
  const activeCall = calls.find((c) => c.id === activeCallId && c.status === 'active');
  if (!activeCall) return null;

  const handleEnd = () => {
    const dur = Math.floor((Date.now() - new Date(activeCall.startedAt).getTime()) / 1000);
    updateCall(activeCall.id, {
      status: activeCall.type === 'incoming' ? 'missed' : 'completed',
      endedAt: new Date().toISOString(),
      duration: dur,
    });
    setActiveCall(null);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 animate-slide-in">
      <div
        className="rounded-[20px] p-4 w-72 shadow-2xl"
        style={{
          background: 'rgba(20, 20, 30, 0.88)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          border: '1px solid rgba(255,255,255,0.1)',
        }}
      >
        <div className="flex items-center gap-3 mb-3">
          <div className="relative flex-shrink-0">
            <div className="h-10 w-10 rounded-full bg-[#34c759] flex items-center justify-center">
              <Phone className="h-5 w-5 text-white" />
            </div>
            <div
              className="absolute inset-0 rounded-full border-2 border-[#34c759] opacity-60"
              style={{ animation: 'pulseRing 1.5s ease-out infinite' }}
            />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[11px] font-semibold text-white/50 uppercase tracking-wider">
              {activeCall.type === 'incoming' ? 'Входящий звонок' : 'Исходящий звонок'}
            </p>
            <p className="text-[14px] font-semibold text-white truncate">
              {activeCall.contact
                ? `${activeCall.contact.firstName} ${activeCall.contact.lastName}`
                : 'Неизвестный'}
            </p>
            <p className="text-[12px] text-white/50">{activeCall.phoneNumber}</p>
          </div>
        </div>

        <div className="h-1 bg-white/10 rounded-full mb-3 overflow-hidden">
          <div
            className="h-full bg-[#34c759] rounded-full"
            style={{ animation: 'breathe 2s ease-in-out infinite', width: '60%' }}
          />
        </div>

        <button onClick={handleEnd} className="apple-btn apple-btn-danger apple-btn-sm w-full">
          <PhoneOff className="h-3.5 w-3.5" />
          Завершить звонок
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const { isAuthenticated, addNotification } = useStore();

  useEffect(() => {
    if (!isAuthenticated) return;
    const timer = setTimeout(() => {
      addNotification({
        type: 'info',
        title: 'Добро пожаловать в CRM Pro!',
        message: 'Демо-режим активен. Импортируйте Excel-файл через раздел «Контакты» → «Импорт Excel».',
      });
    }, 1000);
    return () => clearTimeout(timer);
  }, [isAuthenticated]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard"  element={<DashboardPage />} />
          <Route path="contacts"   element={<ContactsPage />} />
          <Route path="calls"      element={<CallsPage />} />
          <Route path="activities" element={<ActivitiesPage />} />
          <Route path="analytics"  element={<AnalyticsPage />} />
          <Route path="messages"   element={<MessagesPage />} />
          <Route path="settings"   element={<SettingsPage />} />
        </Route>
        <Route
          path="*"
          element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />}
        />
      </Routes>

      {isAuthenticated && <ActiveCallBar />}

      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: 'rgba(28, 28, 30, 0.9)',
            backdropFilter: 'blur(20px)',
            color: '#f5f5f7',
            borderRadius: '14px',
            fontSize: '13px',
            border: '1px solid rgba(255,255,255,0.1)',
            boxShadow: '0 8px 32px rgba(0,0,0,0.24)',
            fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
            letterSpacing: '-0.01em',
          },
          success: { iconTheme: { primary: '#34c759', secondary: '#fff' } },
          error:   { iconTheme: { primary: '#ff3b30', secondary: '#fff' } },
        }}
      />
    </BrowserRouter>
  );
}

import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { authApi, clearToken, getToken, migrateLegacyToken, sessionEvents } from './api';
import AuthView from './components/AuthView';
import TodayView from './components/TodayView';
import ProfileView from './components/ProfileView';
import MeasurementsView from './components/MeasurementsView';
import WorkoutsView from './components/WorkoutsView';
import FoodsView from './components/FoodsView';
import AdminView from './components/AdminView';
import AppShell, { Brand } from './components/AppShell';
import AdminExerciseCatalog from './components/AdminExerciseCatalog';
import '@fontsource-variable/plus-jakarta-sans';
import './style.css';
import './nutrition.css';
import MealsView from './components/MealsView';

function App() {
  const [user, setUser] = useState(null);
  const [sessionCheck, setSessionCheck] = useState('checking');
  const [activeTab, setActiveTab] = useState('today');
  const [loggingOut, setLoggingOut] = useState(false);
  const [authNotice, setAuthNotice] = useState('');

  async function checkSession() {
    setSessionCheck('checking');
    try {
      if (getToken()) setUser(await authApi.me());
      setSessionCheck('ready');
    } catch (error) {
      setSessionCheck(error.status === 401 ? 'ready' : 'failed');
    }
  }

  useEffect(() => {
    function handleSessionExpired() {
      setUser(null);
      setSessionCheck('ready');
      setActiveTab('today');
      setAuthNotice('Your session expired or was revoked. Please sign in again.');
    }
    migrateLegacyToken();
    sessionEvents.addEventListener('expired', handleSessionExpired);
    checkSession();
    return () => sessionEvents.removeEventListener('expired', handleSessionExpired);
  }, []);

  async function handleLogout() {
    if (loggingOut) return;
    const token = getToken();
    setLoggingOut(true);
    let logoutWarning = '';
    try {
      await authApi.logout();
    } catch (e) {
      if (e?.status !== 401) {
        logoutWarning =
          'Signed out of this tab. The server could not confirm that the session ended.';
      }
    } finally {
      if (getToken() === token) {
        clearToken();
        setUser(null);
        setSessionCheck('ready');
        setActiveTab('today');
        setAuthNotice(logoutWarning);
      }
      setLoggingOut(false);
    }
  }

  if (!user) {
    return (
      <main className="login-page">
        <Brand />
        {sessionCheck === 'checking' ? (
          <p role="status">Checking session…</p>
        ) : sessionCheck === 'failed' ? (
          <section>
            <p role="alert">We couldn’t check your session. Check your connection and try again.</p>
            <div className="heading-actions">
              <button type="button" onClick={checkSession} disabled={loggingOut}>Retry</button>
              <button type="button" className="secondary" onClick={handleLogout} disabled={loggingOut}>Log out</button>
            </div>
          </section>
        ) : (
          <AuthView notice={authNotice} onClearNotice={() => setAuthNotice('')}
            onLoginSuccess={(u) => { setAuthNotice(''); setUser(u); setActiveTab('today'); }} />
        )}
        <small>Smart Nutrition & Fitness · Group 13</small>
      </main>
    );
  }

  return (
    <AppShell user={user} page={activeTab} navigate={setActiveTab} logout={handleLogout} loggingOut={loggingOut}>
      {activeTab === 'today' && <TodayView navigate={setActiveTab} />}
      {activeTab === 'measurements' && <MeasurementsView onGoToProfile={() => setActiveTab('profile')} />}
      {activeTab === 'profile' && <ProfileView />}
      {activeTab === 'workouts' && <WorkoutsView user={user} />}
      {activeTab === 'meals' && <MealsView onNavigate={setActiveTab} />}
      {activeTab === 'foods' && <FoodsView isAdmin={false} onBack={() => setActiveTab('meals')} />}
      {user.role === 'admin' && <>
        {activeTab === 'accounts' && <AdminView currentUser={user} />}
        {activeTab === 'exercises' && <AdminExerciseCatalog currentUser={user} />}
        {activeTab === 'manageFoods' && <FoodsView isAdmin />}
      </>}
    </AppShell>
  );
}

createRoot(document.getElementById('root')).render(<App />);

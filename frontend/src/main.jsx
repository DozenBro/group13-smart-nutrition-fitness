import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { authApi, clearToken, getToken, migrateLegacyToken, sessionEvents } from './api';
import AuthView from './components/AuthView';
import ProfileView from './components/ProfileView';
import MeasurementsView from './components/MeasurementsView';
import WorkoutsView from './components/WorkoutsView';
import FoodsView from './components/FoodsView';
import AdminView from './components/AdminView';
import './style.css';
import './nutrition.css';
import MealsView from './components/MealsView';

function App() {
  const [user, setUser] = useState(null);
  const [sessionCheck, setSessionCheck] = useState('checking');
  const [activeTab, setActiveTab] = useState('measurements');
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
      setActiveTab('measurements');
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
        setActiveTab('measurements');
        setAuthNotice(logoutWarning);
      }
      setLoggingOut(false);
    }
  }

  return (
    <main>
      <header className="top-header">
        <div>
          <p className="eyebrow">GROUP 13 · SMART NUTRITION & FITNESS</p>
          <h1>Smart Nutrition & Fitness</h1>
        </div>
        {user && (
          <div className="user-bar">
            <span className="user-email">{user.email} ({user.role})</span>
            <button type="button" className="secondary" onClick={handleLogout} disabled={loggingOut}>
              {loggingOut ? 'Logging out…' : 'Log out'}
            </button>
          </div>
        )}
      </header>

      {sessionCheck === 'checking' ? (
        <p role="status">Checking session…</p>
      ) : sessionCheck === 'failed' ? (
        <section>
          <p role="alert">We couldn’t check your session. Check your connection and try again.</p>
          <button type="button" onClick={checkSession} disabled={loggingOut}>Retry</button>
          <button type="button" className="secondary" onClick={handleLogout} disabled={loggingOut}>
            Log out
          </button>
        </section>
      ) : !user ? (
        <AuthView
          notice={authNotice}
          onClearNotice={() => setAuthNotice('')}
          onLoginSuccess={(u) => {
            setAuthNotice('');
            setUser(u);
            setActiveTab('measurements');
          }}
        />
      ) : (
        <>
          <nav className="nav-tabs" aria-label="Main navigation">
            <button
              type="button"
              className={activeTab === 'measurements' ? 'tab active' : 'tab'}
              onClick={() => setActiveTab('measurements')}
            >
              Dashboard & history
            </button>
            <button
              type="button"
              className={activeTab === 'profile' ? 'tab active' : 'tab'}
              onClick={() => setActiveTab('profile')}
            >
              Health profile
            </button>
            <button
              type="button"
              className={activeTab === 'workouts' ? 'tab active' : 'tab'}
              onClick={() => setActiveTab('workouts')}
            >
              Workout planner
            </button>
            <button
              type="button"
              className={activeTab === 'meals' ? 'tab active' : 'tab'}
              onClick={() => setActiveTab('meals')}
            >
              Meal planner
            </button>
            <button
              type="button"
              className={activeTab === 'foods' ? 'tab active' : 'tab'}
              onClick={() => setActiveTab('foods')}
            >
              Foods
            </button>
            {user.role === 'admin' && (
              <button
                type="button"
                className={activeTab === 'admin' ? 'tab active' : 'tab'}
                onClick={() => setActiveTab('admin')}
              >
                Admin
              </button>
            )}
          </nav>

          {activeTab === 'measurements' && (
            <MeasurementsView onGoToProfile={() => setActiveTab('profile')} />
          )}
          {activeTab === 'profile' && (
            <ProfileView />
          )}
          {activeTab === 'workouts' && (
            <WorkoutsView user={user} />
          )}
          {activeTab === 'meals' && <MealsView onNavigate={setActiveTab} />}
          {activeTab === 'foods' && (
            <FoodsView isAdmin={user.role === 'admin'} />
          )}
          {activeTab === 'admin' && user.role === 'admin' && (
            <AdminView currentUser={user} />
          )}
        </>
      )}
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);

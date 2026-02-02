import React, { useState, useEffect, useCallback } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { ExpenseForm } from './components/ExpenseForm';
import { ExpenseList } from './components/ExpenseList';
import { Settings } from './components/Settings';
import { Expense, ViewState, User, AppSettings } from './types';
import { ApiService } from './services/api';
import { Lock, User as UserIcon, Loader2, RefreshCw } from 'lucide-react';
import { auth } from './services/firebase';
import { onAuthStateChanged } from 'firebase/auth';

// Initialize API Service
const api = new ApiService(false, '');

const App = () => {
  // Application State
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<ViewState>(ViewState.LOGIN);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');

  // Settings State
  const [settings, setSettings] = useState<AppSettings>(() => {
    // Try to load from localStorage, otherwise default
    // Default to useServer: true if we have config, but let's stick to saved preference or default false
    const saved = localStorage.getItem('appSettings');
    return saved ? JSON.parse(saved) : { useServer: false, serverUrl: '' }; // serverUrl is unused now for Firebase
  });

  // Update API service when settings change
  useEffect(() => {
    api.updateConfig(settings.useServer, settings.serverUrl);
    localStorage.setItem('appSettings', JSON.stringify(settings));

    // If switching to Server Mode, listen to Auth State
    if (settings.useServer) {
      const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
        if (firebaseUser) {
          setUser({
            username: firebaseUser.email?.split('@')[0] || 'User',
            isAdmin: true,
            token: 'firebase-token'
          });
          if (view === ViewState.LOGIN) setView(ViewState.DASHBOARD);
        } else {
          setUser(null);
          setView(ViewState.LOGIN);
        }
      });
      return () => unsubscribe();
    }
  }, [settings.useServer]);

  // Real-time Data Sync
  useEffect(() => {
    if (!user) return;

    setIsLoading(true);
    // Subscribe to real-time updates
    const unsubscribe = api.subscribeToExpenses(user.username, (data) => {
      setExpenses(data);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [user, settings.useServer]); // Re-subscribe if user or mode changes

  // Handle Login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const result = await api.login(loginForm.username, loginForm.password);

    setIsLoading(false);
    if (result.success && result.data) {
      setUser(result.data);
      setView(ViewState.DASHBOARD);
    } else {
      setError(result.error || 'Login failed');
    }
  };

  const handleLogout = async () => {
    await api.logout();
    setUser(null);
    setView(ViewState.LOGIN);
    setLoginForm({ username: '', password: '' });
  };

  const addExpense = async (newExpense: Omit<Expense, 'id'>) => {
    setIsLoading(true);
    const result = await api.addExpense(newExpense);

    if (result.success && result.data) {
      // No need to manually fetch, subscription updates it!
      setView(ViewState.LIST_EXPENSES);
    } else {
      alert('Failed to save expense: ' + result.error);
    }
    setIsLoading(false);
  };

  const saveSettings = (newSettings: AppSettings) => {
    setSettings(newSettings);
    setView(ViewState.DASHBOARD);
  };

  // Render Login View
  if (view === ViewState.LOGIN) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-slate-200">
          <div className="text-center mb-8">
            <div className="bg-blue-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <Lock className="text-white w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold text-slate-800">Company Expense Tracker</h1>
            <p className="text-slate-500 mt-2">
              {settings.useServer ? 'Cloud Mode (Firebase)' : 'Demo Mode (Offline)'}
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                {settings.useServer ? 'Email' : 'Username'}
              </label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-3 text-slate-400 w-5 h-5" />
                <input
                  type="text"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  placeholder={settings.useServer ? "Enter email" : "Enter username"}
                  value={loginForm.username}
                  onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 text-slate-400 w-5 h-5" />
                <input
                  type="password"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  placeholder="Enter password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                />
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100 text-center">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold text-lg hover:bg-blue-700 transition-transform active:scale-95 shadow-md flex justify-center items-center"
            >
              {isLoading ? <Loader2 className="animate-spin" /> : 'Login'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-100 flex flex-col items-center">
            <button onClick={() => setView(ViewState.SETTINGS)} className="text-sm text-blue-600 hover:underline mb-4">
              Configure Backend Connection
            </button>
            <p className="text-xs text-slate-400 text-center">
              Default Credentials:<br />
              User: <span className="font-mono text-slate-600">admin</span> | Pass: <span className="font-mono text-slate-600">admin123</span>
            </p>
          </div>
        </div>

        {view === ViewState.SETTINGS && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl w-full max-w-2xl">
              <div className="p-4 border-b">
                <h3 className="text-lg font-bold">Connection Settings</h3>
              </div>
              <div className="p-4">
                <Settings
                  settings={settings}
                  onSave={(s) => {
                    setSettings(s);
                    setView(ViewState.LOGIN);
                    // Force reload to ensure clean slate might be good, but strict control is better
                    window.location.reload();
                  }}
                  onCancel={() => setView(ViewState.LOGIN)}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Render Main App
  return (
    <Layout
      currentView={view}
      onChangeView={setView}
      onLogout={handleLogout}
      user={user}
      settings={settings}
    >
      {/* Global Loading Overlay */}
      {isLoading && (
        <div className="fixed top-4 right-4 z-50 bg-white px-4 py-2 rounded-lg shadow-lg flex items-center border border-blue-100">
          <Loader2 className="w-4 h-4 animate-spin text-blue-600 mr-2" />
          <span className="text-sm font-medium text-slate-600">Syncing...</span>
        </div>
      )}

      {/* Sync Status Indicator */}
      {settings.useServer && (
        <div className="flex justify-end mb-4 px-4">
          <span className="flex items-center text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full border border-green-100">
            <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
            Live Sync Active
          </span>
        </div>
      )}

      {view === ViewState.DASHBOARD && (
        <Dashboard
          expenses={expenses}
          onAddClick={() => setView(ViewState.ADD_EXPENSE)}
        />
      )}

      {view === ViewState.ADD_EXPENSE && (
        <ExpenseForm
          onSave={addExpense}
          onCancel={() => setView(ViewState.DASHBOARD)}
          currentUser={user?.username || 'Unknown'}
        />
      )}

      {view === ViewState.LIST_EXPENSES && (
        <ExpenseList expenses={expenses} />
      )}

      {view === ViewState.SETTINGS && (
        <Settings
          settings={settings}
          onSave={saveSettings}
          onCancel={() => setView(ViewState.DASHBOARD)}
        />
      )}
    </Layout>
  );
};

export default App;
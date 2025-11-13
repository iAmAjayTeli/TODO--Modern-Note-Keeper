import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from './stores/appStore';
import Layout from './components/layout/Layout';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import './App.css';

function App() {
  const { 
    auth, 
    theme, 
    initializeApp, 
    addNotification 
  } = useAppStore();

  useEffect(() => {
    initializeApp();
  }, [initializeApp]);

  useEffect(() => {
    if (theme.isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme.isDark]);

  useEffect(() => {
    const handleOnline = () => {
      addNotification({
        type: 'success',
        title: 'Back Online',
        message: 'You are now connected to the internet',
        duration: 3000,
      });
    };

    const handleOffline = () => {
      addNotification({
        type: 'warning',
        title: 'Offline',
        message: 'You are currently offline',
        duration: 5000,
      });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [addNotification]);

  if (auth.isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      theme.isDark ? 'dark bg-gray-900' : 'bg-gray-50'
    }`}>
      <AnimatePresence mode="wait">
        <motion.div
          key={theme.isDark ? 'dark' : 'light'}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="min-h-screen"
        >
          <Router>
            <Routes>
              <Route 
                path="/" 
                element={
                  auth.isAuthenticated ? 
                    <Navigate to="/dashboard" replace /> : 
                    <Home />
                } 
              />
              <Route 
                path="/login" 
                element={
                  auth.isAuthenticated ? 
                    <Navigate to="/dashboard" replace /> : 
                    <Login />
                } 
              />
              <Route 
                path="/signup" 
                element={
                  auth.isAuthenticated ? 
                    <Navigate to="/dashboard" replace /> : 
                    <Signup />
                } 
              />
              <Route 
                path="/dashboard" 
                element={
                  auth.isAuthenticated ? (
                    <Layout>
                      <Dashboard />
                    </Layout>
                  ) : (
                    <Navigate to="/login" replace />
                  )
                } 
              />
            </Routes>
          </Router>
        </motion.div>
      </AnimatePresence>
      
      <Toaster
        position="top-right"
        toastOptions={{
          className: 'dark:bg-gray-800 dark:text-white',
          style: {
            background: theme.isDark ? '#1f2937' : '#ffffff',
            color: theme.isDark ? '#ffffff' : '#000000',
            border: `1px solid ${theme.isDark ? '#374151' : '#e5e7eb'}`,
          },
        }}
      />
    </div>
  );
}

export default App;
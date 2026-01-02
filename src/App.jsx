import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import LinearProgress from '@mui/material/LinearProgress';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SnackbarProvider } from 'notistack';

import { getTheme } from './theme';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/shared/ProtectedRoute';
import Layout from './components/layout/Layout';

// Lazy load pages
const Login = React.lazy(() => import('./pages/Login'));
const Dashboard = React.lazy(() => import('./pages/Dashboard'));
const ClientsList = React.lazy(() => import('./pages/ClientsList'));
const CreateClient = React.lazy(() => import('./pages/CreateClient'));
const ClientDetails = React.lazy(() => import('./pages/ClientDetails'));
const ClientStorageBrowser = React.lazy(() => import('./pages/ClientStorageBrowser'));

// Inject Outfit font
const link = document.createElement('link');
link.href = "https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap";
link.rel = "stylesheet";
document.head.appendChild(link);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export const ThemeModeContext = React.createContext({ toggleTheme: () => {} });

function App() {
  const [mode, setMode] = React.useState('light');
  const theme = React.useMemo(() => getTheme(mode), [mode]);
  const toggleTheme = React.useCallback(() => {
    setMode((prevMode) => (prevMode === 'light' ? 'dark' : 'light'));
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeModeContext.Provider value={{ toggleTheme, mode }}>
        <ThemeProvider theme={theme}>
        <CssBaseline />
        <SnackbarProvider maxSnack={3}>
          <AuthProvider>
            <BrowserRouter>
              <React.Suspense fallback={<LinearProgress />}>
                <Routes>
                  <Route path="/login" element={<Login />} />
                  
                  <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/clients" element={<ClientsList />} />
                    <Route path="/clients/create" element={<CreateClient />} />
                    <Route path="/clients/:clientId" element={<ClientDetails />} />
                    <Route path="/clients/:clientId/storage" element={<ClientStorageBrowser />} />
                    <Route path="/" element={<Navigate to="/dashboard" replace />} />
                  </Route>

                  <Route path="*" element={<Navigate to="/dashboard" replace />} />
                </Routes>
              </React.Suspense>
            </BrowserRouter>
          </AuthProvider>
        </SnackbarProvider>
      </ThemeProvider>
      </ThemeModeContext.Provider>
    </QueryClientProvider>
  );
}

export default App;

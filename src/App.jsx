import { Toaster } from 'sonner';
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import { ThemeProvider } from '@/lib/ThemeContext';
import { MusicProvider } from '@/lib/MusicContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';

import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import Books from './pages/Books';
import Editor from './pages/Editor';
import Ideas from './pages/Ideas';
import Characters from './pages/Characters';
import EditorialCalendar from './pages/EditorialCalendar';
import Covers from './pages/Covers';
import SettingsPage from './pages/SettingsPage';
import BetaReaders from './pages/BetaReaders';
import BetaReadPage from './pages/BetaReadPage';
import Achievements from './pages/Achievements';
import Challenges from './pages/Challenges';
import AppLayout from './components/layout/AppLayout';

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
          <p className="text-sm text-muted-foreground font-inter">Carregando EscritorAI...</p>
        </div>
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      return (
        <Routes>
          <Route path="/beta/:token" element={<BetaReadPage />} />
          <Route path="*" element={<Landing />} />
        </Routes>
      );
    }
  }

  return (
    <Routes>
      {/* Public beta reading – no auth required */}
      <Route path="/beta/:token" element={<BetaReadPage />} />

      {/* App with sidebar layout */}
      <Route element={<AppLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/books" element={<Books />} />
        <Route path="/ideas" element={<Ideas />} />
        <Route path="/characters" element={<Characters />} />
        <Route path="/calendar" element={<EditorialCalendar />} />
        <Route path="/covers" element={<Covers />} />
        <Route path="/beta-readers" element={<BetaReaders />} />
        <Route path="/achievements" element={<Achievements />} />
        <Route path="/challenges" element={<Challenges />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>

      {/* Full-screen editor */}
      <Route path="/editor/:bookId" element={<Editor />} />

      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <ThemeProvider>
      <MusicProvider>
        <AuthProvider>
          <QueryClientProvider client={queryClientInstance}>
            <Router>
              <AuthenticatedApp />
            </Router>
            <Toaster richColors position="bottom-right" />
          </QueryClientProvider>
        </AuthProvider>
      </MusicProvider>
    </ThemeProvider>
  );
}

export default App;
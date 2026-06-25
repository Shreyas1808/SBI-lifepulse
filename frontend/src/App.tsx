import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { UserProvider } from './context/UserContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import AIAssistant from './pages/AIAssistant';
import Transactions from './pages/Transactions';
import Recommendations from './pages/Recommendations';
import Notifications from './pages/Notifications';
import Goals from './pages/Goals';
import Profile from './pages/Profile';
import Timeline from './pages/Timeline';
import AgentInsights from './pages/AgentInsights';
import DigitalTwin from './pages/DigitalTwin';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Landing from './pages/Landing';

function App() {
  return (
    <AuthProvider>
      <UserProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/landing" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Protected Routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="/" element={<Layout />}>
                <Route index element={<Dashboard />} />
                <Route path="assistant" element={<AIAssistant />} />
                <Route path="transactions" element={<Transactions />} />
                <Route path="recommendations" element={<Recommendations />} />
                <Route path="notifications" element={<Notifications />} />
                <Route path="goals" element={<Goals />} />
                <Route path="timeline" element={<Timeline />} />
                <Route path="agents" element={<AgentInsights />} />
                <Route path="digital-twin" element={<DigitalTwin />} />
                <Route path="profile" element={<Profile />} />
              </Route>
            </Route>

            {/* Fallback routing */}
            <Route path="*" element={<Navigate to="/landing" replace />} />
          </Routes>
        </BrowserRouter>
      </UserProvider>
    </AuthProvider>
  );
}

export default App;


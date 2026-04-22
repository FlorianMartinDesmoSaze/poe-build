import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import BuildGuidesPage from './pages/BuildGuidesPage';
import CreateGuidePage from './pages/CreateGuidePage';
import BuildGuideDetailPage from './pages/BuildGuideDetailPage';
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminGuidesPage from './pages/admin/AdminGuidesPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminAnalyticsPage from './pages/admin/AdminAnalyticsPage';
import AdminProfilePage from './pages/admin/AdminProfilePage';
import './index.css';
function App() {
  return (
    <Router>
      <div className="app-container">
        <Navbar />
        <Routes>
          <Route path="/" element={<BuildGuidesPage />} />
          <Route path="/build-guides" element={<BuildGuidesPage />} />
          <Route path="/build-guides/create" element={<CreateGuidePage />} />
          <Route path="/build-guides/:id" element={<BuildGuideDetailPage />} />
          
          {/* Admin Routes */}
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
          <Route path="/admin/guides" element={<AdminGuidesPage />} />
          <Route path="/admin/users" element={<AdminUsersPage />} />
          <Route path="/admin/analytics" element={<AdminAnalyticsPage />} />
          <Route path="/admin/profile" element={<AdminProfilePage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;

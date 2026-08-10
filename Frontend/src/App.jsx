import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import MainLayout from './layouts/MainLayout.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Login from './pages/Login.jsx';
import NotFound from './pages/NotFound.jsx';
import PatientDetails from './pages/PatientDetails.jsx';
import PatientRegistration from './pages/PatientRegistration.jsx';
import Patients from './pages/Patients.jsx';
import VitalsPage from './pages/VitalsPage.jsx';
import HealthTwinPage from './pages/HealthTwinPage.jsx';
import ConsentsPage from './pages/ConsentsPage.jsx';
import FhirPage from './pages/FhirPage.jsx';
import AiAnalytics from './pages/AiAnalytics.jsx';
import ModelManagement from './pages/ModelManagement.jsx';
import ValidationDashboard from './pages/ValidationDashboard.jsx';
import FederatedLearningDashboard from './pages/FederatedLearningDashboard.jsx';
import AlertsPage from './pages/AlertsPage.jsx';
import DoctorMonitoringCenter from './pages/DoctorMonitoringCenter.jsx';
import AlertHistoryPage from './pages/AlertHistoryPage.jsx';
import PopulationMonitoringPage from './pages/PopulationMonitoringPage.jsx';

export default function App() {
  return (
    <Routes>
      {/* Public route */}
      <Route path="/login" element={<Login />} />

      {/* Protected routes — all wrapped in MainLayout */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="/patients" element={<Patients />} />
          <Route path="/patients/new" element={<PatientRegistration />} />
          <Route path="/patients/:patientId" element={<PatientDetails />} />
          <Route path="/patients/:patientId/edit" element={<PatientRegistration />} />
          <Route path="/alerts" element={<AlertsPage />} />
          <Route path="/monitoring" element={<DoctorMonitoringCenter />} />
          <Route path="/monitoring/alerts" element={<AlertHistoryPage />} />
          <Route path="/monitoring/population" element={<PopulationMonitoringPage />} />
          <Route path="/vitals" element={<VitalsPage />} />
          <Route path="/twins" element={<HealthTwinPage />} />
          <Route path="/consents" element={<ConsentsPage />} />
          <Route path="/fhir" element={<FhirPage />} />
          <Route path="/ai-analytics" element={<AiAnalytics />} />
          <Route path="/models" element={<ModelManagement />} />
          <Route path="/validation" element={<ValidationDashboard />} />
          <Route path="/federated" element={<FederatedLearningDashboard />} />
          <Route path="/404" element={<NotFound />} />
          {/* Catch-all redirects to 404 */}
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Route>
      </Route>
    </Routes>
  );
}

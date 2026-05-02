import { Routes, Route, Navigate } from 'react-router-dom';
import { GlobalProvider } from '@/context/GlobalContext';
import Layout from '@/components/Layout';

import Dashboard from '@/pages/Dashboard';
import ModelComparison from '@/pages/ModelComparison';
import TrendAnalysis from '@/pages/TrendAnalysis';
import VehicleEnergy from '@/pages/VehicleEnergy';
import VehicleProfile from '@/pages/VehicleProfile';
import TripAnalysis from '@/pages/TripAnalysis';
import BrakingRecovery from '@/pages/BrakingRecovery';
import ChargingAnalysis from '@/pages/ChargingAnalysis';
import DischargeAnalysis from '@/pages/DischargeAnalysis';
import DrivingCondition from '@/pages/DrivingCondition';
import HighEnergyVehicles from '@/pages/HighEnergyVehicles';
import AbnormalReports from '@/pages/AbnormalReports';
import AbnormalCharging from '@/pages/AbnormalCharging';
import MaintenanceSuggestions from '@/pages/MaintenanceSuggestions';
import AlertRecords from '@/pages/AlertRecords';
import AlertManagement from '@/pages/AlertManagement';
import ReportService from '@/pages/ReportService';
import ValueAddedProducts from '@/pages/ValueAddedProducts';
import CpSpManagement from '@/pages/CpSpManagement';
import ValueAddedCustomers from '@/pages/ValueAddedCustomers';
import BillingManagement from '@/pages/BillingManagement';

function App() {
  return (
    <GlobalProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/model-comparison" element={<ModelComparison />} />
          <Route path="/trend-analysis" element={<TrendAnalysis />} />
          <Route path="/vehicle-energy" element={<VehicleEnergy />} />
          <Route path="/vehicle-profile" element={<VehicleProfile />} />
          <Route path="/trip-analysis" element={<TripAnalysis />} />
          <Route path="/braking-recovery" element={<BrakingRecovery />} />
          <Route path="/charging-analysis" element={<ChargingAnalysis />} />
          <Route path="/discharge-analysis" element={<DischargeAnalysis />} />
          <Route path="/driving-condition" element={<DrivingCondition />} />
          <Route path="/high-energy-vehicles" element={<HighEnergyVehicles />} />
          <Route path="/abnormal-reports" element={<AbnormalReports />} />
          <Route path="/abnormal-charging" element={<AbnormalCharging />} />
          <Route path="/maintenance-suggestions" element={<MaintenanceSuggestions />} />
          <Route path="/alert-records" element={<AlertRecords />} />
          <Route path="/alert-management" element={<AlertManagement />} />
          <Route path="/report-service" element={<ReportService />} />
          <Route path="/value-added-products" element={<ValueAddedProducts />} />
          <Route path="/cp-sp-management" element={<CpSpManagement />} />
          <Route path="/value-added-customers" element={<ValueAddedCustomers />} />
          <Route path="/billing-management" element={<BillingManagement />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
    </GlobalProvider>
  );
}

export default App;

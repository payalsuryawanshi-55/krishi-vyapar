import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Toaster } from 'sonner';
import { fetchCurrentUser } from './features/auth/authSlice';
import ProtectedRoute from './routes/ProtectedRoute';
import AppLayout from './layouts/AppLayout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import FarmersPage from './pages/FarmersPage';
import CropsSeasonsPage from './pages/CropsSeasonsPage';
import PurchasesPage from './pages/PurchasesPage';
import AdvancesPaymentsPage from './pages/AdvancesPaymentsPage';
import InventorySalesPage from './pages/InventorySalesPage';
import ExpensesSettingsPage from './pages/ExpensesSettingsPage';
import UsersPage from './pages/UsersPage';

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    if (localStorage.getItem('kv_token')) {
      dispatch(fetchCurrentUser());
    }
  }, [dispatch]);

  return (
    <BrowserRouter>
      <Toaster position="top-right" richColors />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/farmers" element={<FarmersPage />} />
            <Route path="/crops" element={<CropsSeasonsPage />} />
            <Route path="/purchases" element={<PurchasesPage />} />
            <Route path="/advances" element={<AdvancesPaymentsPage mode="advances" />} />
            <Route path="/payments" element={<AdvancesPaymentsPage mode="payments" />} />
            <Route path="/inventory" element={<InventorySalesPage mode="inventory" />} />
            <Route path="/sales" element={<InventorySalesPage mode="sales" />} />
            <Route path="/expenses" element={<ExpensesSettingsPage mode="expenses" />} />
            <Route path="/settings" element={<ExpensesSettingsPage mode="settings" />} />
            <Route path="/users" element={<UsersPage />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

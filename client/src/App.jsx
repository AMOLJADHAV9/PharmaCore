import { BrowserRouter, Routes, Route } from "react-router-dom";
import AddMedicine from "./pages/AddMedicine";
import MedicineList from "./pages/MedicineList";
import Dashboard from "./pages/Dashboard";
import Billing from "./pages/Billing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ProtectedRoute from "./components/ProtectedRoute";
import BillingHistory from "./pages/BillingHistory";
import LandingPage from "./pages/LandingPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/dashboard" element={
          <ProtectedRoute><Dashboard /></ProtectedRoute>
        } />
        <Route path="/add-medicine" element={
          <ProtectedRoute><AddMedicine /></ProtectedRoute>
        } />
        <Route path="/medicine-list" element={
          <ProtectedRoute><MedicineList /></ProtectedRoute>
        } />
        <Route path="/billing" element={
          <ProtectedRoute><Billing /></ProtectedRoute>
        } />
        <Route path="/billing-history" element={
          <ProtectedRoute><BillingHistory /></ProtectedRoute>
        } />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

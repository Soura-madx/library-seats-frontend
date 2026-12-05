import { Navigate, Route, Routes } from "react-router-dom";
import Login from "./pages/Login.jsx";
import OwnerDashboard from "./pages/OwnerDashboard.jsx";
import Settings from "./pages/Settings.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import Students from "./pages/Students.jsx";
import Payments from "./pages/Payments.jsx";
import Account from './pages/Account.jsx';

function Guard({ role, children }) {
  const token = localStorage.getItem(`${role}_token`);
  if (!token)
    return (
      <Navigate to={role === "admin" ? "/admin/login" : "/login"} replace />
    );
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/account" element={<Guard role="owner"><Account /></Guard>} />
<Route path="/admin/account" element={<Guard role="admin"><Account admin /></Guard>} />
      <Route path="/admin/login" element={<Login admin />} />
      <Route
        path="/admin"
        element={
          <Guard role="admin">
            <AdminDashboard />
          </Guard>
        }
      />
      <Route
        path="/"
        element={
          <Guard role="owner">
            <OwnerDashboard />
          </Guard>
        }
      />
      <Route
        path="/settings"
        element={
          <Guard role="owner">
            <Settings />
          </Guard>
        }
      />
      <Route
        path="/students"
        element={
          <Guard role="owner">
            <Students />
          </Guard>
        }
      />
      <Route
        path="/payments"
        element={
          <Guard role="owner">
            <Payments />
          </Guard>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

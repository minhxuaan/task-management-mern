import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import StatsDashboard from "./pages/StatsDashboard"; // <-- import thêm
import PrivateRoute from "./components/PrivateRouter";

function App() {
  return (
    <Router>
      <Routes>
        {/* Khi vào / thì tự động chuyển hướng đến /login */}
        <Route path="/" element={<Navigate to="/login" />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Dashboard chính */}
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }
        />

        {/* Route thống kê */}
        <Route
          path="/dashboard/stats"
          element={
            <PrivateRoute>
              <StatsDashboard /> {/* <-- đây */}
            </PrivateRoute>
          }
        />

        {/* Nếu nhập sai URL thì quay lại login */}
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;

import { BrowserRouter, Routes, Route } from "react-router-dom";

import { AuthProvider } from "./features/auth/AuthContext";
import ProtectedRoute from "./routes/ProtectedRoute";

import Home from "./pages/Home";
import Login from "./pages/admin/Login";
import Dashboard from "./pages/admin/Dashboard";
import Posts from "./pages/admin/Posts";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public website */}
          <Route path="/" element={<Home />} />

          {/* Public login page */}
          <Route path="/admin/login" element={<Login />} />

          {/* Protected admin pages */}
          <Route element={<ProtectedRoute />}>
            <Route path="/admin" element={<Dashboard />} />
            <Route path="/admin/posts" element={<Posts />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

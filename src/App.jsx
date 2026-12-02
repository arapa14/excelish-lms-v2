import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import {
  PublicRoute,
  ProtectedRoute,
  AdminRoute,
} from "./components/guards/RouteGuards";
import MainLayout from "./components/layout/MainLayout";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Dashboard from "./pages/dashboard/Dashboard";
import Modules from "./pages/modules/Modules";
import Quizzes from "./pages/quizzes/Quizzes";
import QuizRunner from "./pages/quizzes/QuizRunner";
import ManageQuestions from "./pages/quizzes/ManageQuestions";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Route Publik (Auth) */}
          <Route element={<PublicRoute />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>

          {/* Route Terproteksi (User & Admin) */}
          <Route element={<ProtectedRoute />}>
            <Route element={<MainLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/modules" element={<Modules />} />
              <Route path="/quizzes" element={<Quizzes />} />
              <Route path="/quizzes/:quizId/take" element={<QuizRunner />} />

              {/* Route Khusus Admin */}
              <Route element={<AdminRoute />}>
                <Route
                  path="/admin/users"
                  element={
                    <h1 className="text-2xl font-bold">Manajemen User</h1>
                  }
                />
                <Route path="/quizzes/:quizId/manage" element={<ManageQuestions />} />
              </Route>
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

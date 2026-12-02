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
import ManageUsers from "./pages/admin/ManageUsers";
import SmoothScroll from "./components/ui/SmoothScroll";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <SmoothScroll>
          <Routes>
            <Route element={<PublicRoute />}>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route element={<MainLayout />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/modules" element={<Modules />} />
                <Route path="/quizzes" element={<Quizzes />} />
                <Route path="/quizzes/:quizId/take" element={<QuizRunner />} />

                <Route element={<AdminRoute />}>
                  <Route
                    path="/quizzes/:quizId/manage"
                    element={<ManageQuestions />}
                  />
                  <Route path="/admin/users" element={<ManageUsers />} />
                </Route>
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </SmoothScroll>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

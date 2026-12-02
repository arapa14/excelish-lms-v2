import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<div className="p-8">Halaman Login</div>} />
        <Route path="/register" element={<div className="p-8">Halaman Register</div>} />
        <Route path="/dashboard" element={<div className="p-8">Dashboard</div>} />
        <Route path="/modules" element={<div className="p-8">Modul Pembelajaran</div>} />
        <Route path="/quizzes" element={<div className="p-8">Latihan Soal</div>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
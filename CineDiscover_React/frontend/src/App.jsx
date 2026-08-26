import { Routes, Route, Navigate } from 'react-router-dom';
import Discovery from './pages/Discovery';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Discovery />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

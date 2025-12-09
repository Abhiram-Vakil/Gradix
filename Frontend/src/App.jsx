import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import TeacherUploadPDF from './pages/TeacherUploadPDF'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/teacher/upload-pdf" element={<TeacherUploadPDF />} />
        <Route path="/" element={<Navigate to="/teacher/upload-pdf" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App

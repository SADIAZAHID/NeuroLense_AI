import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { HealthProvider } from './context/HealthContext'
import MainLayout from './layouts/MainLayout'
import AIChat from './pages/AIChat'
import Dashboard from './pages/Dashboard'
import DocumentLab from './pages/DocumentLab'
import History from './pages/History'
import ImageIntelligence from './pages/ImageIntelligence'
import Settings from './pages/Settings'
import VisionStudio from './pages/VisionStudio'
import VoiceAssistant from './pages/VoiceAssistant'

export default function App() {
  return (
    <HealthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/vision-studio" element={<VisionStudio />} />
            <Route path="/image-intelligence" element={<ImageIntelligence />} />
            <Route path="/chat" element={<AIChat />} />
            <Route path="/voice" element={<VoiceAssistant />} />
            <Route path="/documents" element={<DocumentLab />} />
            <Route path="/history" element={<History />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </HealthProvider>
  )
}

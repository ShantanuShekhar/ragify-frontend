import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from '@/components/ui/toaster'
import { SplashScreen } from '@/components/SplashScreen'
import { LandingPage } from '@/pages/LandingPage'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { useTheme } from '@/hooks/useTheme'
import '@/theme/index.css'

function AppRoutes() {
  useTheme()

  return (
    <Routes>
      {/* Chat dashboard is the main app */}
      <Route path="/" element={<DashboardLayout />} />
      <Route path="/app" element={<Navigate to="/" replace />} />
      <Route path="/welcome" element={<LandingPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <SplashScreen />
      <AppRoutes />
      <Toaster />
    </BrowserRouter>
  )
}

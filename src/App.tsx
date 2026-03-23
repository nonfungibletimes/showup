import { Navigate, Route, Routes } from 'react-router-dom'
import LandingPage from '@/pages/LandingPage'
import LoginPage from '@/pages/Login'
import SignupPage from '@/pages/Signup'
import DashboardPage from '@/pages/DashboardPage'
import ClientsPage from '@/pages/ClientsPage'
import ClientDetailPage from '@/pages/ClientDetailPage'
import AppointmentsPage from '@/pages/AppointmentsPage'
import AppointmentDetailPage from '@/pages/AppointmentDetailPage'
import SequencesPage from '@/pages/SequencesPage'
import WaitlistPage from '@/pages/WaitlistPage'
import AnalyticsPage from '@/pages/AnalyticsPage'
import SettingsPage from '@/pages/SettingsPage'
import { useAuth } from '@/hooks/useAuth'
import { AppLayout } from '@/components/layout/AppLayout'

function Protected({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return null
  if (!user) return <Navigate to='/login' replace />
  return <AppLayout>{children}</AppLayout>
}

export default function App() {
  return <Routes>
    <Route path='/' element={<LandingPage />} />
    <Route path='/login' element={<LoginPage />} />
    <Route path='/signup' element={<SignupPage />} />
    <Route path='/dashboard' element={<Protected><DashboardPage /></Protected>} />
    <Route path='/clients' element={<Protected><ClientsPage /></Protected>} />
    <Route path='/clients/:id' element={<Protected><ClientDetailPage /></Protected>} />
    <Route path='/appointments' element={<Protected><AppointmentsPage /></Protected>} />
    <Route path='/appointments/:id' element={<Protected><AppointmentDetailPage /></Protected>} />
    <Route path='/sequences' element={<Protected><SequencesPage /></Protected>} />
    <Route path='/waitlist' element={<Protected><WaitlistPage /></Protected>} />
    <Route path='/analytics' element={<Protected><AnalyticsPage /></Protected>} />
    <Route path='/settings' element={<Protected><SettingsPage /></Protected>} />
  </Routes>
}

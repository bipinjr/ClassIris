import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import './index.css'
import { SessionProvider } from '@/lib/session'
import { AppShell } from '@/components/AppShell'
import Dashboard from '@/pages/Dashboard'
import Placeholder from '@/pages/Placeholder'
import Research from '@/pages/Research'

const router = createBrowserRouter([
  {
    element: <AppShell />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: 'take', element: <Placeholder title="Take attendance" next="Upload the left, centre and right photos of the class. Built next, on sample faces first." /> },
      { path: 'students', element: <Placeholder title="Students" next="The class roster and enrolment photos. Arrives with the enrolment phase." /> },
      { path: 'sessions', element: <Placeholder title="Sessions" next="Past attendance sessions and their results." /> },
      { path: 'research', element: <Research /> },
      { path: 'calibration', element: <Placeholder title="Calibration" next="Tune the match thresholds on your own photos so no face is auto-matched wrongly." /> },
    ],
  },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SessionProvider>
      <RouterProvider router={router} />
    </SessionProvider>
  </StrictMode>,
)

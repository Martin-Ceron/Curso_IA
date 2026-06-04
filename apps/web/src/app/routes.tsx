import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from '@/app/layout/AppShell'
import { HistoryPage } from '@/features/history/pages/HistoryPage'
import { MeetRoomPage } from '@/features/meet/pages/MeetRoomPage'
import { ProcessingPage } from '@/features/processing/pages/ProcessingPage'
import { SummaryPage } from '@/features/summary/pages/SummaryPage'
import { TranscriptDetailPage } from '@/features/transcript/pages/TranscriptDetailPage'

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Navigate to="/history" replace />} />
        <Route path="history" element={<HistoryPage />} />
        <Route path="meets/:meetId" element={<MeetRoomPage />} />
        <Route path="meets/:meetId/processing" element={<ProcessingPage />} />
        <Route path="meets/:meetId/summary" element={<SummaryPage />} />
        <Route path="meets/:meetId/transcript" element={<TranscriptDetailPage />} />
      </Route>
    </Routes>
  )
}

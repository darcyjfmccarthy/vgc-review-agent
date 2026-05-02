import { Navigate, Route, Routes } from "react-router-dom";

import { AppShell } from "../components/AppShell";
import { ActiveTeamPage } from "./ActiveTeamPage";
import { MatchupPrepPage } from "./MatchupPrepPage";
import { ReplayReviewPage } from "./ReplayReviewPage";
import { MemoryPage } from "./MemoryPage";
import { ReportsPage } from "./ReportsPage";

export function AppRouter() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<Navigate to="/active-team" replace />} />
        <Route path="/active-team" element={<ActiveTeamPage />} />
        <Route path="/matchup-prep" element={<MatchupPrepPage />} />
        <Route path="/replay-review" element={<ReplayReviewPage />} />
        <Route path="/memory" element={<MemoryPage />} />
        <Route path="/reports" element={<ReportsPage />} />
      </Routes>
    </AppShell>
  );
}

import { Route, Routes } from "react-router-dom";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import Dashboard from "@/pages/Dashboard";
import AnalyzeResume from "@/pages/AnalyzeResume";
import AnalysisResult from "@/pages/AnalysisResult";
import History from "@/pages/History";
import SkillInsights from "@/pages/SkillInsights";
import NotFound from "@/pages/NotFound";

export default function App() {
  return (
    <Routes>
      <Route element={<DashboardLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="analyze" element={<AnalyzeResume />} />
        <Route path="results/:id" element={<AnalysisResult />} />
        <Route path="history" element={<History />} />
        <Route path="skills" element={<SkillInsights />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

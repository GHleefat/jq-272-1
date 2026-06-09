import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ImportPage } from "@/pages/ImportPage";
import { DashboardPage } from "@/pages/DashboardPage";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<ImportPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
      </Routes>
    </Router>
  );
}

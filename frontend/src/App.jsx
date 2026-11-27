import { Navigate, Route, Routes } from "react-router-dom";
import { ShowcasePage } from "./pages/ShowcasePage";
import { WorkspacePage } from "./pages/WorkspacePage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<ShowcasePage />} />
      <Route path="/workspace" element={<WorkspacePage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

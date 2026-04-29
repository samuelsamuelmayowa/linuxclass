import { BrowserRouter, Routes, Route } from "react-router-dom";
import AuthPage from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import { SecurityLogsViewer } from "./pages/SecView";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AuthPage />} />

        <Route path="/dashboard" element={<Dashboard />} />

        <Route path="/sec" element={<SecurityLogsViewer />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

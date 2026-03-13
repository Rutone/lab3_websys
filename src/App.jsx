import { Navigate, Route, Routes } from "react-router-dom";
import CountryListPage from "./pages/CountryListPage";
import CountryDetailPage from "./pages/CountryDetailPage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<CountryListPage />} />
      <Route path="/country/:code" element={<CountryDetailPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;

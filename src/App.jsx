import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { CropsProvider } from "./context/CropsContext";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import HomePage from "./pages/HomePage";
import MandiPricesPage from "./pages/MandiPricesPage";
import CropSuggestionsPage from "./pages/CropSuggestionsPage";
import SmartMandiFinderPage from "./pages/SmartMandiFinderPage";
import YourCropsPage from "./pages/YourCropsPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import ProfilePage from "./pages/ProfilePage";
import NotFoundPage from "./pages/NotFoundPage";

export default function App() {
  return (
    <AuthProvider>
      <CropsProvider>
        <BrowserRouter>
          <Routes>
            {/* Nested routes sharing Navbar and Footer via Layout */}
            <Route element={<Layout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/mandi-prices" element={<MandiPricesPage />} />
              <Route path="/crop-suggestions" element={<CropSuggestionsPage />} />
              <Route path="/smart-mandi-finder" element={<SmartMandiFinderPage />} />
              <Route path="/your-crops" element={<YourCropsPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </CropsProvider>
    </AuthProvider>
  );
}

import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";

// Shared page layout rendered by React Router nested routes
export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F5F1E6] text-[#203B2B]">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

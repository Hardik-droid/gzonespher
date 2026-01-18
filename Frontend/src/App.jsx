import React from "react";
import { BrowserRouter, Routes, Route, Navigate, Outlet, useParams } from "react-router-dom";

// ADMIN route tree (it already includes its own layout + guards)
import { adminRoutes } from "./admin/app/routes";

// Public layout pieces
import Navbar from "./components/navbar";
import Footer from "./components/footer";

// Public pages
import Home from "./pages/home";
import Games from "./pages/games"; // static games landing page
import Gameposts from "./pages/gameposts"; // published gameposts grid
import Community from "./pages/community";

import Login from "./pages/login";

// Public game page (detail)
import GamePage from "./pages/gamepost";

// ---------- Public Site Layout ----------
function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

// Backward-compat: /gamepost/:id -> /games/:gameId
function OldGameRouteRedirect() {
  const { id } = useParams();
  return <Navigate to={`/games/${id}`} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public app under one layout */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          {/* Static games marketing page */}
          <Route path="/games" element={<Games />} />
          {/* Published gameposts listing */}
          <Route path="/Gameposts" element={<Gameposts />} />
          <Route path="/gameposts" element={<Gameposts />} />
          <Route path="/games/:gameId" element={<GamePage />} />
          <Route path="/community" element={<Community />} />
         
          <Route path="/login" element={<Login />} />

          {/* Legacy redirect */}
          <Route path="/gamepost/:id" element={<OldGameRouteRedirect />} />
        </Route>

        {/* Admin routes (own layout/guard are inside adminRoutes) */}
        {adminRoutes}

        {/* Global fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

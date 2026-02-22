// App.jsx
import React, { lazy, Suspense, useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./Authentication/firebase";
import Login from "./Authentication/Login";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";

const Dashboard = lazy(() => import("./pages/Dashboard"));
const Research = lazy(() => import("./pages/Research"));
const XirrPage = lazy(() => import("./pages/XirrPage"));
const GoalProjections = lazy(() => import("./pages/GoalProjections"));
const ShareManager = lazy(() => import("./pages/ShareManager"));
const PublicShare = lazy(() => import("./pages/PublicShare"));
const HoldingDetail = lazy(() => import("./pages/HoldingDetail"));
const NewsPage = lazy(() => import("./pages/NewsPage"));
const WhatIf = lazy(() => import("./pages/WhatIf"));
const CompanyNotes = lazy(() => import("./pages/CompanyNotes"));
const InsightsPage = lazy(() => import("./pages/Insights"));

const PageSpinner = () => (
  <div className="flex justify-center items-center h-screen">
    <FontAwesomeIcon icon={faSpinner} className="fa-spin text-2xl" />
  </div>
);

function RequireAuth({ user, children }) {
  const location = useLocation();
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  return children;
}

const App = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <FontAwesomeIcon icon={faSpinner} className="fa-spin" />
      </div>
    );
  }

  return (
    <Router>
      <Suspense fallback={<PageSpinner />}>
      <Routes>
        <Route
          path="/dashboard"
          element={
            <RequireAuth user={user}>
              <Dashboard />
            </RequireAuth>
          }
        />
        <Route
          path="/research"
          element={
            <RequireAuth user={user}>
              <Research />
            </RequireAuth>
          }
        />
        <Route
          path="/xirr"
          element={
            <RequireAuth user={user}>
              <XirrPage />
            </RequireAuth>
          }
        />
        <Route
          path="/goals"
          element={
            <RequireAuth user={user}>
              <GoalProjections />
            </RequireAuth>
          }
        />
        <Route
          path="/insights"
          element={
            <RequireAuth user={user}>
              <InsightsPage />
            </RequireAuth>
          }
        />
        <Route
          path="/holding/:symbol"
          element={
            <RequireAuth user={user}>
              <HoldingDetail pid="default" />
            </RequireAuth>
          } />
        <Route
          path="/news"
          element={
            <RequireAuth user={user}>
              <NewsPage pid="default" />
            </RequireAuth>
          } />
        <Route
          path="/whatif"
          element={
            <RequireAuth user={user}>
              <WhatIf />
            </RequireAuth>
          } />

        <Route path="/share" element={<ShareManager />} />
        <Route path="/s/:id" element={<PublicShare />} />

        <Route path="/notes" element={<CompanyNotes />} />
        <Route path="/notes/:code" element={<CompanyNotes />} />

        <Route
          path="/login"
          element={!user ? <Login /> : <Navigate to="/dashboard" replace />}
        />
        <Route
          path="/"
          element={user ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />}
        />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
      </Suspense>
    </Router>
  );
};

export default App;

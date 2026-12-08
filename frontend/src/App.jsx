
import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";

import LoginPage from "./pages/LoginPage";
import BookParcelPage from "./pages/BookParcelPage";
import MyParcelsPage from "./pages/MyParcelsPage";

import NavBar from "./components/NavBar";
import ProtectedRoute from "./components/ProtectedRoute";

const AgentPanel = lazy(() => import("./pages/AgentPanel"));

function App() {
  return (
    <>
      <NavBar />

      <Routes>
        <Route path="/" element={<LoginPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/book" element={<BookParcelPage />} />
          <Route path="/my-parcels" element={<MyParcelsPage />} />
        </Route>

        <Route element={<ProtectedRoute requiredRole="agent" />}>
          <Route
            path="/agent"
            element={
              <Suspense fallback={<h2>Loading agent tools...</h2>}>
                <AgentPanel />
              </Suspense>
            }
          />
        </Route>
      </Routes>
    </>
  );
}

export default App;

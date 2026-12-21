import { lazy, Suspense, useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Youtube from "./pages/Youtube";
import Edition, { About } from "./pages/Edition";
import Products from "./pages/Products";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ProtectedRoute from "./routes/ProtectedRoute";
import Privacy from "./pages/Privacy";
import Portfolio from "./pages/Portfolio";
import Booking from "./pages/Booking";

import { Language } from "./studio/data";

const Workspace = lazy(() => import("./studio/Workspace"));

export default function App() {
  const [en, select] = useState(
    () => localStorage.getItem("sowe-language") === "en",
  );
  useEffect(() => {
    document.documentElement.lang = en ? "en" : "pt-BR";
  }, [en]);
  function toggle() {
    localStorage.setItem("sowe-language", en ? "pt" : "en");
    select(!en);
  }
  return (
    <Language.Provider value={(pt, english) => (en ? english : pt)}>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout toggle={toggle} />}>
            <Route path="/" element={<Home />} />
            <Route path="/youtube" element={<Youtube />} />
            <Route
              path="/cs2"
              element={<Navigate replace to="/youtube#cs2" />}
            />
            <Route path="/edition" element={<Edition />} />
            <Route path="/products" element={<Products />} />
            <Route path="/sobre" element={<About />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/websites"
              element={<Navigate replace to="/portfolio?tipo=site" />}
            />
            <Route path="/privacidade" element={<Privacy />} />
            <Route path="/portfolio" element={<Portfolio />} />
            <Route path="/agendar" element={<Booking />} />
            <Route path="/loja" element={<Navigate replace to="/products" />} />
            <Route
              path="/servicos"
              element={<Navigate replace to="/edition" />}
            />
            <Route
              path="/canais"
              element={<Navigate replace to="/youtube" />}
            />
          </Route>
          {["/admin/*", "/dashboard/*"].map((path) => (
            <Route
              key={path}
              path={path}
              element={
                <ProtectedRoute>
                  <Suspense fallback={<p>Carregando…</p>}>
                    <Workspace toggle={toggle} />
                  </Suspense>
                </ProtectedRoute>
              }
            />
          ))}
          <Route path="*" element={<Navigate replace to="/" />} />
        </Routes>
      </BrowserRouter>
    </Language.Provider>
  );
}

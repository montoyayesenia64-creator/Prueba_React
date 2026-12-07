import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "bootstrap/dist/css/bootstrap.min.css";
import "./assets/iconos.css";
import Cliente from "./pages/Cliente/Cliente.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Cliente />
  </StrictMode>
);
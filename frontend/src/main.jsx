import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import keycloak from "./scripts/keycloak";
import App from "./App";

keycloak
  .init({
    onLoad: "login-required",
    pkceMethod: "S256",
    checkLoginIframe: false,
  })
  .then(() => {
    createRoot(document.getElementById("root")).render(
      <BrowserRouter>
        <App />
      </BrowserRouter>,
    );
  });

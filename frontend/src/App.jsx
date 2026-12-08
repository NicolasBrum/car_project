import { Routes, Route } from "react-router";
import Home from "./pages/Home";

function PosLogin() {
  return <div>Pos login</div>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/pos-login" element={<PosLogin />} />
    </Routes>
  );
}

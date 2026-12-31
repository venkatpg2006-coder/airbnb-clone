
import AdminDashboard from "./pages/AdminDashboard";
import HostRegister from "./pages/HostRegister";
import { Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ListingDetails from "./pages/ListingDetails";
import Dashboard from "./pages/Dashboard";
import MyBookings from "./pages/MyBookings";
import Messages from "./pages/Messages";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route path="/login" element={<Login />} />

      <Route path="/register" element={<Register />} />

      <Route path="/listing/:id" element={<ListingDetails />} />

      <Route path="/dashboard" element={<Dashboard />} />

      <Route path="/my-bookings" element={<MyBookings />} />

      <Route path="/messages" element={<Messages />} />

      <Route path="/host-register" element={<HostRegister />} />

      <Route path="/admin" element={<AdminDashboard />} />
    </Routes>
  );
}

export default App;

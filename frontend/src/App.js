import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"; // دمجناهم بصف واحد
import Navbar from "./Components/Navbar";
import Home from "./pages/Home";
import HotelDetails from "./pages/HotelDetails";
import Hotel from "./pages/Hotel";
import Favorites from "./pages/Favorits";
import AdminDashboard from "./Admin/AdminDashboard";
import Login from "./pages/Login";
import Payment from "./pages/Payment";
import MyBooking from "./Components/MyBooking";
import ExploreSection from "./pages/ExploreSection";
function App() {
  // هاد السطر بيسحب بيانات المستخدم
  const user = JSON.parse(localStorage.getItem("user"));

  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/hotels" element={<Hotel />} />
        <Route path="/hotel/:id" element={<HotelDetails />} />
        <Route path="/favorites" element={<Favorites />} />
<Route path="/login" element={<Login />} />
<Route path="/payment" element={<Payment />} />
<Route path="/MyBookings" element={<MyBooking/>} />
<Route path="/ExploreSection" element={<ExploreSection/>} />
        {/* صفحة الأدمن - الحماية */}
        <Route 
          path="/admin-dashboard" 
          element={
            user && user.role === "admin" ? (
              <AdminDashboard />
            ) : (
              <Navigate to="/" />
            )
          } 
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
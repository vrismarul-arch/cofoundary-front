// src/routes/AppRoutes.jsx
import React from "react";
import { Routes, Route } from "react-router-dom";

import Homeco from "../pages/Home/Homeco";
import AdminLogin from "../pages/admin/AdminLogin";

import AdminLayout from "../pages/admin/AdminLayout";
import PlansPage from "../pages/admin/PlansPage";
import BookingsPage from "../pages/admin/BookingsPage";
import ServiceAdmin from "../pages/admin/ServiceAdmin";
import ThankYouPage from "../cofoundry-form/ThankYouPage";
import DashboardPage from "../pages/admin/DashboardPage";
import AdminCookiesPage from "../pages/admin/AdminCookiesPage";

const AppRoutes = () => {
  return (
    <Routes>
      {/* USER ROUTES */}
      <Route path="/" element={<Homeco />} />
      <Route path="/thanks" element={<ThankYouPage />} />

      <Route path="/login" element={<AdminLogin />} />
      {/* ADMIN ROUTES */}
      <Route path="/admin" element={<AdminLayout />}>

        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="services" element={<ServiceAdmin />} />
        <Route path="plans" element={<PlansPage />} />
        <Route path="bookings" element={<BookingsPage />} />
        <Route path="cookies" element={<AdminCookiesPage />} />
      </Route>
    </Routes>
  );
};

export default AppRoutes;

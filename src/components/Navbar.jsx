// src/components/Navbar.jsx
import React from "react";
import { Link } from "react-router-dom";
import "./Navbar.css";

const Navbar = () => {
  return (
    <nav className="nav">
      <div className="nav-left">
        <Link to="/" className="logo">CoFoundry</Link>
      </div>

      <div className="nav-right">
        <Link to="/">Home</Link>
        <Link to="/booking">Book Now</Link>
        <Link to="/admin/services">Admin</Link>
      </div>
    </nav>
  );
};

export default Navbar;

import React, { useState } from "react";
import { Menu, Layout } from "antd";
import {
  DashboardOutlined,
  AppstoreOutlined,
  SettingOutlined,
  FileDoneOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from "@ant-design/icons";
import { Link, useLocation } from "react-router-dom";

const { Sider } = Layout;

export default function AdminSidebar() {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const toggleSidebar = () => setCollapsed(!collapsed);

  /* ---------- ACTIVE MENU ---------- */
  const selectedKey = location.pathname.includes("dashboard")
    ? "1"
    : location.pathname.includes("services")
    ? "2"
    : location.pathname.includes("plans")
    ? "3"
    : location.pathname.includes("bookings")
    ? "4"
    : location.pathname.includes("cookies")
    ? "5"
    : "1";

  /* ---------- MENU ITEMS ---------- */
  const menuItems = [
    {
      key: "1",
      icon: <DashboardOutlined />,
      label: <Link to="/admin/dashboard">Dashboard</Link>,
    },
    {
      key: "2",
      icon: <AppstoreOutlined />,
      label: <Link to="/admin/services">Services</Link>,
    },
    {
      key: "3",
      icon: <SettingOutlined />,
      label: <Link to="/admin/plans">Plans</Link>,
    },
    {
      key: "4",
      icon: <FileDoneOutlined />,
      label: <Link to="/admin/bookings">Bookings</Link>,
    },
    {
      key: "5",
      icon: <img 
        src="https://img.icons8.com/?size=100&id=39186&format=png&color=000000" 
        alt="cookies" 
        style={{ width: 16, height: 16 }} 
      />,
      label: <Link to="/admin/cookies">Cookies</Link>,
    },
  ];

  return (
    <Sider
      collapsible
      collapsed={collapsed}
      trigger={null}
      width={230}
      style={{
        height: "100vh",
        background: "#ffffff",
        borderRight: "1px solid #f0f0f0",
        position: "sticky",
        left: 0,
        top: 0,
      }}
    >
      {/* ================= LOGO HEADER ================= */}
      <div
        style={{
          height: 64,
          padding: "0 16px",
          display: "flex",
          alignItems: "center",
          justifyContent: collapsed ? "center" : "space-between",
          borderBottom: "1px solid #eee",
        }}
      >
        {/* LOGO */}
        <Link
          to="/admin/dashboard"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            fontWeight: 700,
            fontSize: 18,
            color: "#000000ff",
          }}
        >
          {/* Logo Icon */}
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 8,
              background: "#000000ff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              fontWeight: "bold",
            }}
          >
            C
          </div>

          {!collapsed && <span><img src="/logodark.png" alt="Admin Logo" style={{ height: 36, borderRadius: 8, objectFit: "cover" }} /></span>}
        </Link>

        {/* TOGGLE */}
        <div
          onClick={toggleSidebar}
          style={{
            cursor: "pointer",
            fontSize: 18,
            color: "#555",
          }}
        >
          {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
        </div>
      </div>

      {/* ================= MENU ================= */}
      <Menu
        mode="inline"
        theme="light"
        selectedKeys={[selectedKey]}
        style={{
          fontWeight: 500,
          borderRight: "none",
        }}
        items={menuItems}
      />
    </Sider>
  );
}
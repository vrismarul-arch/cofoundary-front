// src/admin/BookingsPage.jsx
import React, { useEffect, useState } from "react";
import { Table, Tag } from "antd";
import api from "../../utils/api/api.js";

export default function BookingsPage() {
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    api.get("/admin/bookings").then((r) => setBookings(r.data));
  }, []);

  const columns = [
    { title: "Name", dataIndex: "name" },
    { title: "Business", dataIndex: "businessName" },
    { title: "Phone", dataIndex: "phoneNumber" },
    { title: "Email", dataIndex: "mailId" },
    {
      title: "Service",
      dataIndex: "service",
      render: (t) => <Tag color="gold">{t}</Tag>,
    },
    {
      title: "Plan",
      dataIndex: "plan",
      render: (t) => <Tag color="blue">{t}</Tag>,
    },
  ];

  return (
    <>
      <h1>Booking Requests</h1>
      <Table columns={columns} dataSource={bookings} rowKey="_id" />
    </>
  );
}

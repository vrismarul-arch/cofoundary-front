import React, { useEffect, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import api from "../../api/axios";
import {
  Drawer,
  Descriptions,
  Tag,
  Card,
  Row,
  Col,
  DatePicker,
} from "antd";
import dayjs from "dayjs";
import "./Dashboard.css";

export default function DashboardPage() {
  const [events, setEvents] = useState([]);
  const [allBookings, setAllBookings] = useState([]);
  const [selected, setSelected] = useState(null);
  const [open, setOpen] = useState(false);

  const [stats, setStats] = useState({
    total: 0,
    approved: 0,
    pending: 0,
    cancelled: 0,
  });

  /* ---------------- FORMAT DATE ---------------- */
  const formatDate = (dateStr) => {
    return dayjs(dateStr).format("DD-MM-YYYY");
  };

  /* ---------------- FETCH BOOKINGS ---------------- */
  const fetchBookings = async () => {
    try {
      const res = await api.get("/bookings/admin/bookings");
      const bookings = res.data.bookings || [];
      setAllBookings(bookings);
      applyFilter(bookings, null);
    } catch (err) {
      console.error("Failed to load bookings");
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  /* ---------------- APPLY FILTER ---------------- */
  const applyFilter = (bookings, filterDate) => {
    let filtered = bookings;

    if (filterDate) {
      const target = dayjs(filterDate).format("YYYY-MM-DD");
      filtered = bookings.filter(
        (b) => dayjs(b.startDate).format("YYYY-MM-DD") === target
      );
    }

    /* -------- FIXED EVENT FORMATTER -------- */
    const formattedEvents = filtered.map((b) => {
      const date = dayjs(b.startDate).format("YYYY-MM-DD");

      let time = "09:00"; // fallback

      // handle both formats safely
      if (b.startTime?.includes("T")) {
        time = dayjs(b.startTime).format("HH:mm");
      } else if (b.startTime?.includes(":")) {
        time = b.startTime;
      }

      return {
        id: b._id,
        title: `${time} • ${b.plan}`,
        start: `${date}T${time}`,
        backgroundColor:
          b.status === "Approved"
            ? "#22c55e"
            : b.status === "Cancelled"
            ? "#ef4444"
            : "#f59e0b",
        borderColor: "transparent",
        extendedProps: {
          ...b,
          time,
        },
      };
    });

    setEvents(formattedEvents);

    /* ---------------- STATS ---------------- */
    setStats({
      total: filtered.length,
      approved: filtered.filter((b) => b.status === "Approved").length,
      pending: filtered.filter((b) => b.status === "Pending").length,
      cancelled: filtered.filter((b) => b.status === "Cancelled").length,
    });
  };

  /* ---------------- DATE FILTER ---------------- */
  const onDateChange = (date) => {
    applyFilter(allBookings, date);
  };

  /* ---------------- EVENT CLICK ---------------- */
  const handleEventClick = (info) => {
    setSelected(info.event.extendedProps);
    setOpen(true);
  };

  return (
    <div className="dashboard-container">
      <h2 className="dashboard-title">🏥 Admin Dashboard</h2>

      {/* -------- DATE FILTER -------- */}
      <div style={{ marginBottom: 20 }}>
        <DatePicker
          format="DD-MM-YYYY"
          onChange={onDateChange}
          style={{ width: 250 }}
          placeholder="Filter by Date"
        />
      </div>

      {/* -------- STATS CARDS -------- */}
      <Row gutter={16} className="dashboard-cards">
        <Col xs={24} sm={12} md={6}>
          <Card className="dash-card total">
            <h3>{stats.total}</h3>
            <p>Total Bookings</p>
          </Card>
        </Col>

        <Col xs={24} sm={12} md={6}>
          <Card className="dash-card approved">
            <h3>{stats.approved}</h3>
            <p>Approved</p>
          </Card>
        </Col>

        <Col xs={24} sm={12} md={6}>
          <Card className="dash-card pending">
            <h3>{stats.pending}</h3>
            <p>Pending</p>
          </Card>
        </Col>

        <Col xs={24} sm={12} md={6}>
          <Card className="dash-card cancelled">
            <h3>{stats.cancelled}</h3>
            <p>Cancelled</p>
          </Card>
        </Col>
      </Row>

      {/* -------- CALENDAR -------- */}
      <FullCalendar
        plugins={[dayGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        events={events}
        height="80vh"
        eventClick={handleEventClick}
        eventDisplay="block"
        dayMaxEvents={3}
      />

      {/* -------- DETAILS DRAWER -------- */}
      <Drawer
        title="📌 Booking Details"
        placement="right"
        width={420}
        open={open}
        onClose={() => setOpen(false)}
      >
        {selected && (
          <Descriptions column={1} bordered size="small">
            <Descriptions.Item label="Customer">
              {selected.name}
            </Descriptions.Item>

            <Descriptions.Item label="Service">
              {selected.service}
            </Descriptions.Item>

            <Descriptions.Item label="Plan">
              {selected.plan}
            </Descriptions.Item>

            <Descriptions.Item label="Pricing">
              ₹{selected.pricing}
            </Descriptions.Item>

            <Descriptions.Item label="Status">
              <Tag
                color={
                  selected.status === "Approved"
                    ? "green"
                    : selected.status === "Cancelled"
                    ? "red"
                    : "orange"
                }
              >
                {selected.status}
              </Tag>
            </Descriptions.Item>

            <Descriptions.Item label="Start Date">
              {formatDate(selected.startDate)}
            </Descriptions.Item>

            <Descriptions.Item label="Start Time">
              {selected.time}
            </Descriptions.Item>

            <Descriptions.Item label="Phone">
              {selected.phoneNumber}
            </Descriptions.Item>

            <Descriptions.Item label="Email">
              {selected.mailId}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Drawer>
    </div>
  );
}

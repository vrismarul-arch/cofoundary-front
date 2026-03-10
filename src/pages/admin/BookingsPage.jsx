// BookingsPage.jsx
import React, { useEffect, useState } from "react";
import dayjs from "dayjs";
import {
  Table,
  Tag,
  Button,
  Drawer,
  Tooltip,
  Descriptions,
  Select,
  Input,
  DatePicker,
  TimePicker,
  Popconfirm,
} from "antd";
import { EyeOutlined, PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import toast from "react-hot-toast";
import api from "../../api/axios";
import "./AdminModal.css";

const HANDLERS = ["Sharukh", "Feroze", "Vijay", "Abdul"];

// Business Nature options
const BUSINESS_NATURE_OPTIONS = [
  "Proprietorship",
  "Partnership",
  "Private Limited",
  "Public Limited",
  "LLP",
  "Other"
];

const BookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [plans, setPlans] = useState([]);
  const [services, setServices] = useState([]);
  const [selected, setSelected] = useState(null);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState("view");
  const [createOpen, setCreateOpen] = useState(false);
  const [newBooking, setNewBooking] = useState({ 
    businessType: "new",
    businessNature: "Proprietorship", // Default value
    pricing: "0" 
  });
  const [loading, setLoading] = useState(false);

  // Fetch bookings
  const fetchBookings = async () => {
    try {
      const res = await api.get("/bookings/admin/bookings");
      setBookings(res.data.bookings || []);
    } catch {
      toast.error("❌ Failed to load bookings");
    }
  };

  // Fetch plans
  const fetchPlans = async () => {
    try {
      const res = await api.get("/plans");
      setPlans(res.data.plans || res.data || []);
    } catch (error) {
      console.error("Failed to load plans:", error);
      toast.error("❌ Failed to load plans");
    }
  };

  // Fetch services
  const fetchServices = async () => {
    try {
      const res = await api.get("/services");
      setServices(res.data.services || []);
    } catch {
      toast.error("❌ Failed to load services");
    }
  };

  useEffect(() => {
    fetchBookings();
    fetchPlans();
    fetchServices();
  }, []);

  // Format price from string
  const parsePrice = (priceString) => {
    if (!priceString) return 0;
    return parseFloat(priceString.replace(/[₹,]/g, '')) || 0;
  };

  // Format price to display
  const formatPrice = (price) => {
    if (!price) return "—";
    return `₹${price.toLocaleString('en-IN')}`;
  };

  // Updated columns with Booking ID
  const columns = [
    { 
      title: "Booking ID", 
      dataIndex: "bookingId",
      key: "bookingId",
      render: (id) => id ? <Tag color="geekblue">{id}</Tag> : "—",
      width: 120,
    },
    { 
      title: "Name", 
      dataIndex: "name",
      key: "name",
    },
    { 
      title: "Phone", 
      dataIndex: "phoneNumber",
      key: "phoneNumber",
    },
    { 
      title: "Service", 
      dataIndex: "service", 
      key: "service",
      render: (_, record) => record.service || record.serviceId?.title || "—"
    },
    {
      title: "Business Nature",
      dataIndex: "businessNature",
      key: "businessNature",
      render: (nature) => nature ? <Tag color="purple">{nature}</Tag> : "—",
    },
    {
      title: "Plan",
      dataIndex: "planTitle",
      key: "planTitle",
      render: (_, record) => record.planTitle || record.planId?.title || "—",
    },
    {
      title: "Price",
      dataIndex: "pricing",
      key: "pricing",
      render: (price) => formatPrice(parsePrice(price)),
    },
    {
      title: "Created Date",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date) => dayjs(date).format("DD MMM YYYY, hh:mm A"),
    },
    {
      title: "Handler",
      dataIndex: "handler",
      key: "handler",
      render: (h) => <Tag color="blue">{h || "Unassigned"}</Tag>,
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (s) => (
        <Tag color={s === "Approved" ? "green" : s === "Cancelled" ? "red" : "orange"}>
          {s}
        </Tag>
      ),
    },
    {
      title: "Action",
      key: "action",
      render: (_, record) => (
        <div style={{ display: "flex", gap: 8 }}>
          <Tooltip title="View">
            <Button
              shape="circle"
              icon={<EyeOutlined />}
              onClick={() => openDrawer(record, "view")}
            />
          </Tooltip>
          <Tooltip title="Edit">
            <Button
              shape="circle"
              type="primary"
              icon={<EditOutlined />}
              onClick={() => openDrawer(record, "edit")}
            />
          </Tooltip>
          <Popconfirm
            title="Delete booking?"
            description="This action cannot be undone"
            onConfirm={() => deleteBooking(record._id)}
          >
            <Tooltip title="Delete">
              <Button shape="circle" danger icon={<DeleteOutlined />} />
            </Tooltip>
          </Popconfirm>
        </div>
      ),
    }
  ];

  const openDrawer = (record, type) => {
    setSelected({ ...record });
    setMode(type);
    setOpen(true);
  };

  const closeDrawer = () => {
    setSelected(null);
    setOpen(false);
  };

  const updateBooking = async () => {
    try {
      setLoading(true);
      await api.put(`/bookings/admin/bookings/${selected._id}`, selected);
      toast.success("✔ Booking Updated");
      fetchBookings();
      closeDrawer();
    } catch {
      toast.error("❌ Update failed");
    } finally {
      setLoading(false);
    }
  };

  const deleteBooking = async (id) => {
    try {
      await api.delete(`/bookings/admin/bookings/${id}`);
      toast.success("✔ Booking deleted");
      fetchBookings();
    } catch {
      toast.error("❌ Delete failed");
    }
  };

  const createBooking = async () => {
    try {
      setLoading(true);
      await api.post("/bookings", newBooking);
      toast.success("✔ Manual booking added");
      setCreateOpen(false);
      setNewBooking({ 
        businessType: "new", 
        businessNature: "Proprietorship",
        pricing: "0" 
      });
      fetchBookings();
    } catch (error) {
      console.error("Create booking error:", error);
      toast.error("❌ Failed to create booking");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-bookings-container">
      <h1>📦 Booking Requests</h1>

      <Button
        type="primary"
        icon={<PlusOutlined />}
        style={{ marginBottom: 15 }}
        onClick={() => setCreateOpen(true)}
      >
        Add Manual Booking
      </Button>

      <Table 
        columns={columns} 
        dataSource={bookings} 
        rowKey="_id"
        scroll={{ x: 1500 }}
        pagination={{ pageSize: 10 }}
      />

      {/* VIEW / EDIT DRAWER */}
      <Drawer
        title={
          <span>
            {mode === "view" ? "View Booking" : "Edit Booking"}
            {selected?.bookingId && <Tag color="geekblue" style={{ marginLeft: 10 }}>{selected.bookingId}</Tag>}
          </span>
        }
        placement="right"
        width={550}
        onClose={closeDrawer}
        open={open}
      >
        {selected && (
          <>
            <Descriptions column={1} bordered>
              {/* Booking ID Display */}
              <Descriptions.Item label="Booking ID">
                <Tag color="geekblue">{selected.bookingId || "—"}</Tag>
              </Descriptions.Item>

              {[
                ["Name", "name"],
                ["Phone", "phoneNumber"],
                ["Email", "mailId"],
                ["Business Name", "businessName"],
                ["Designation", "designation"],
                ["Kind of Business", "kindOfBusiness"],
              ].map(([label, key]) => (
                <Descriptions.Item key={key} label={label}>
                  <Input
                    disabled={mode === "view"}
                    value={selected[key] || ""}
                    onChange={(e) =>
                      setSelected({ ...selected, [key]: e.target.value })
                    }
                  />
                </Descriptions.Item>
              ))}

              {/* Business Nature Dropdown */}
              <Descriptions.Item label="Business Nature">
                <Select
                  disabled={mode === "view"}
                  style={{ width: "100%" }}
                  value={selected.businessNature || "Proprietorship"}
                  onChange={(v) =>
                    setSelected({ ...selected, businessNature: v })
                  }
                >
                  {BUSINESS_NATURE_OPTIONS.map((option) => (
                    <Select.Option key={option} value={option}>
                      {option}
                    </Select.Option>
                  ))}
                </Select>
              </Descriptions.Item>

              {/* Service Selection */}
              <Descriptions.Item label="Service">
                <Select
                  disabled={mode === "view"}
                  style={{ width: "100%" }}
                  value={selected.serviceId?._id || selected.serviceId}
                  onChange={(v) => {
                    const selectedService = services.find(s => s._id === v);
                    setSelected({ 
                      ...selected, 
                      serviceId: v,
                      service: selectedService?.title 
                    });
                  }}
                >
                  <Select.Option value="">Select Service</Select.Option>
                  {services.map((service) => (
                    <Select.Option key={service._id} value={service._id}>
                      {service.title}
                    </Select.Option>
                  ))}
                </Select>
              </Descriptions.Item>

              {/* Plan Selection */}
              <Descriptions.Item label="Plan">
                <Select
                  disabled={mode === "view"}
                  style={{ width: "100%" }}
                  value={selected.planId?._id || selected.planId}
                  onChange={(v) => {
                    const selectedPlan = plans.find(p => p._id === v);
                    setSelected({ 
                      ...selected, 
                      planId: v,
                      planTitle: selectedPlan?.title,
                      pricing: selectedPlan?.pricing || selected.pricing
                    });
                  }}
                >
                  <Select.Option value="">Select Plan</Select.Option>
                  {plans.map((plan) => (
                    <Select.Option key={plan._id} value={plan._id}>
                      {plan.title} - {plan.pricing}
                    </Select.Option>
                  ))}
                </Select>
              </Descriptions.Item>

              {/* Price Display/Input */}
              <Descriptions.Item label="Price">
                <Input
                  disabled={mode === "view"}
                  value={selected.pricing || ""}
                  onChange={(e) =>
                    setSelected({ ...selected, pricing: e.target.value })
                  }
                  placeholder="e.g., ₹5,000/month"
                />
              </Descriptions.Item>

              <Descriptions.Item label="Business Type">
                <Select
                  disabled={mode === "view"}
                  value={selected.businessType}
                  onChange={(v) =>
                    setSelected({ ...selected, businessType: v })
                  }
                >
                  <Select.Option value="new">New</Select.Option>
                  <Select.Option value="existing">Existing</Select.Option>
                </Select>
              </Descriptions.Item>

              {selected.businessType === "existing" && (
                <Descriptions.Item label="GST Number">
                  <Input
                    disabled={mode === "view"}
                    value={selected.gstNumber}
                    onChange={(e) =>
                      setSelected({ ...selected, gstNumber: e.target.value })
                    }
                  />
                </Descriptions.Item>
              )}

              <Descriptions.Item label="Current Address">
                <Input.TextArea
                  disabled={mode === "view"}
                  value={selected.currentAddress}
                  onChange={(e) =>
                    setSelected({ ...selected, currentAddress: e.target.value })
                  }
                  rows={3}
                />
              </Descriptions.Item>

              <Descriptions.Item label="Start Date">
                <DatePicker
                  style={{ width: "100%" }}
                  disabled={mode === "view"}
                  value={selected.startDate ? dayjs(selected.startDate) : null}
                  onChange={(d) =>
                    setSelected({ ...selected, startDate: d?.toISOString() })
                  }
                />
              </Descriptions.Item>

              {selected.startTime && (
                <Descriptions.Item label="Start Time">
                  <TimePicker
                    style={{ width: "100%" }}
                    disabled={mode === "view"}
                    value={selected.startTime ? dayjs(selected.startTime, "HH:mm") : null}
                    onChange={(t) =>
                      setSelected({ ...selected, startTime: t?.format("HH:mm") })
                    }
                  />
                </Descriptions.Item>
              )}

              <Descriptions.Item label="Handler">
                <Select
                  style={{ width: "100%" }}
                  disabled={mode === "view"}
                  value={selected.handler || undefined}
                  onChange={(v) =>
                    setSelected({ ...selected, handler: v })
                  }
                >
                  {HANDLERS.map((h) => (
                    <Select.Option key={h} value={h}>
                      {h}
                    </Select.Option>
                  ))}
                </Select>
              </Descriptions.Item>

              <Descriptions.Item label="Status">
                <Select
                  disabled={mode === "view"}
                  value={selected.status}
                  onChange={(v) =>
                    setSelected({ ...selected, status: v })
                  }
                >
                  <Select.Option value="Pending">Pending</Select.Option>
                  <Select.Option value="Approved">Approved</Select.Option>
                  <Select.Option value="Cancelled">Cancelled</Select.Option>
                </Select>
              </Descriptions.Item>
            </Descriptions>

            {mode === "edit" && (
              <Button
                type="primary"
                block
                style={{ marginTop: 15 }}
                loading={loading}
                onClick={updateBooking}
              >
                Save Changes
              </Button>
            )}
          </>
        )}
      </Drawer>

      {/* CREATE MANUAL DRAWER */}
    <Drawer
  title="Add Manual Booking"
  placement="right"
  width={450}
  open={createOpen}
  onClose={() => setCreateOpen(false)}
>
  {/* Full Name */}
  <div style={{ marginBottom: 16 }}>
    <div style={{ marginBottom: 4, fontWeight: 500, color: '#333' }}>Full Name *</div>
    <Input
      placeholder="Enter full name"
      onChange={(e) =>
        setNewBooking({ ...newBooking, name: e.target.value })
      }
    />
  </div>
  
  {/* Phone Number */}
  <div style={{ marginBottom: 16 }}>
    <div style={{ marginBottom: 4, fontWeight: 500, color: '#333' }}>Phone Number *</div>
    <Input
      placeholder="Enter phone number"
      onChange={(e) =>
        setNewBooking({ ...newBooking, phoneNumber: e.target.value })
      }
    />
  </div>
  
  {/* Email */}
  <div style={{ marginBottom: 16 }}>
    <div style={{ marginBottom: 4, fontWeight: 500, color: '#333' }}>Email</div>
    <Input
      placeholder="Enter email address"
      onChange={(e) =>
        setNewBooking({ ...newBooking, mailId: e.target.value })
      }
    />
  </div>
  
  {/* Business Name */}
  <div style={{ marginBottom: 16 }}>
    <div style={{ marginBottom: 4, fontWeight: 500, color: '#333' }}>Business Name</div>
    <Input
      placeholder="Enter business name"
      onChange={(e) =>
        setNewBooking({ ...newBooking, businessName: e.target.value })
      }
    />
  </div>
  
  {/* Designation */}
  <div style={{ marginBottom: 16 }}>
    <div style={{ marginBottom: 4, fontWeight: 500, color: '#333' }}>Designation</div>
    <Input
      placeholder="Enter designation"
      onChange={(e) =>
        setNewBooking({ ...newBooking, designation: e.target.value })
      }
    />
  </div>

  {/* Kind of Business */}
  <div style={{ marginBottom: 16 }}>
    <div style={{ marginBottom: 4, fontWeight: 500, color: '#333' }}>Kind of Business</div>
    <Input
      placeholder="Enter kind of business"
      onChange={(e) =>
        setNewBooking({ ...newBooking, kindOfBusiness: e.target.value })
      }
    />
  </div>

  {/* Business Nature Dropdown */}
  <div style={{ marginBottom: 16 }}>
    <div style={{ marginBottom: 4, fontWeight: 500, color: '#333' }}>Business Nature</div>
    <Select
      style={{ width: "100%" }}
      placeholder="Select Business Nature"
      value={newBooking.businessNature}
      onChange={(v) =>
        setNewBooking({ ...newBooking, businessNature: v })
      }
    >
      {BUSINESS_NATURE_OPTIONS.map((option) => (
        <Select.Option key={option} value={option}>
          {option}
        </Select.Option>
      ))}
    </Select>
  </div>

  {/* Service Selection */}
  <div style={{ marginBottom: 16 }}>
    <div style={{ marginBottom: 4, fontWeight: 500, color: '#333' }}>Service</div>
    <Select
      style={{ width: "100%" }}
      placeholder="Select Service"
      onChange={(v) => {
        const selectedService = services.find(s => s._id === v);
        setNewBooking({ 
          ...newBooking, 
          serviceId: v,
          service: selectedService?.title 
        });
      }}
    >
      <Select.Option value="">Select Service</Select.Option>
      {services.map((service) => (
        <Select.Option key={service._id} value={service._id}>
          {service.title}
        </Select.Option>
      ))}
    </Select>
  </div>

  {/* Plan Selection */}
  <div style={{ marginBottom: 16 }}>
    <div style={{ marginBottom: 4, fontWeight: 500, color: '#333' }}>Plan</div>
    <Select
      style={{ width: "100%" }}
      placeholder="Select Plan"
      onChange={(v) => {
        const selectedPlan = plans.find(p => p._id === v);
        setNewBooking({ 
          ...newBooking, 
          planId: v,
          planTitle: selectedPlan?.title,
          pricing: selectedPlan?.pricing
        });
      }}
    >
      <Select.Option value="">Select Plan</Select.Option>
      {plans.map((plan) => (
        <Select.Option key={plan._id} value={plan._id}>
          {plan.title} - {plan.pricing}
        </Select.Option>
      ))}
    </Select>
  </div>

  {/* Manual Price Input */}
  <div style={{ marginBottom: 16 }}>
    <div style={{ marginBottom: 4, fontWeight: 500, color: '#333' }}>Price</div>
    <Input
      placeholder="Enter price (e.g., ₹5,000/month)"
      value={newBooking.pricing}
      onChange={(e) =>
        setNewBooking({ ...newBooking, pricing: e.target.value })
      }
    />
  </div>

  {/* Business Type */}
  <div style={{ marginBottom: 16 }}>
    <div style={{ marginBottom: 4, fontWeight: 500, color: '#333' }}>Business Type</div>
    <Select
      style={{ width: "100%" }}
      value={newBooking.businessType}
      onChange={(v) =>
        setNewBooking({ ...newBooking, businessType: v })
      }
    >
      <Select.Option value="new">New Business</Select.Option>
      <Select.Option value="existing">Existing Business</Select.Option>
    </Select>
  </div>

  {/* GST Number (conditional) */}
  {newBooking.businessType === "existing" && (
    <div style={{ marginBottom: 16 }}>
      <div style={{ marginBottom: 4, fontWeight: 500, color: '#333' }}>GST Number</div>
      <Input
        placeholder="Enter GST number"
        onChange={(e) =>
          setNewBooking({ ...newBooking, gstNumber: e.target.value })
        }
      />
    </div>
  )}

  {/* Current Address */}
  <div style={{ marginBottom: 16 }}>
    <div style={{ marginBottom: 4, fontWeight: 500, color: '#333' }}>Current Address</div>
    <Input.TextArea
      placeholder="Enter current address"
      rows={3}
      onChange={(e) =>
        setNewBooking({ ...newBooking, currentAddress: e.target.value })
      }
    />
  </div>

  {/* Start Date */}
  <div style={{ marginBottom: 16 }}>
    <div style={{ marginBottom: 4, fontWeight: 500, color: '#333' }}>Start Date</div>
    <DatePicker
      style={{ width: "100%" }}
      placeholder="Select start date"
      onChange={(d) =>
        setNewBooking({ ...newBooking, startDate: d?.toISOString() })
      }
    />
  </div>

  {/* Submit Button */}
  <Button type="primary" block loading={loading} onClick={createBooking}>
    Create Booking
  </Button>
</Drawer>
    </div>
  );
};

export default BookingsPage;
// src/admin/ServicesPage.jsx
import React, { useEffect, useState } from "react";
import { Table, Button, Modal, Form, Input, Space, message } from "antd";
import { EditOutlined, DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import api from "../../utils/api/api.js";
import "./AdminModal.css";
import { Popconfirm } from "antd"; // ⬅️ Add at top
export default function ServicesPage() {
  const [services, setServices] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();

  const fetchServices = async () => {
    const res = await api.get("/services");
    setServices(res.data);
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const saveService = async () => {
    const values = await form.validateFields();

    if (editing) {
      await api.put(`/services/${editing._id}`, values);
      message.success("Updated successfully!");
    } else {
      await api.post("/services", values);
      message.success("Service created!");
    }

    setOpen(false);
    setEditing(null);
    fetchServices();
  };

  const deleteService = async (id) => {
    await api.delete(`/services/${id}`);
    message.success("Deleted!");
    fetchServices();
  };

  const columns = [
    { title: "Title", dataIndex: "title" },
    { title: "Description", dataIndex: "desc" },
    { title: "Pricing", dataIndex: "pricing" },
    {
  title: "Actions",
  render: (record) => (
    <Space>
      <Popconfirm
        title="Are you sure?"
        description="This will permanently delete the service"
        okText="Delete"
        cancelText="Cancel"
        okButtonProps={{ danger: true }}
        onConfirm={() => deleteService(record._id)}
      >
        <Button danger>
          Delete
        </Button>
      </Popconfirm>
    </Space>
  ),
},
  ];

  return (
    <>
      <h1>Manage Services</h1>

      <Button
        type="primary"
        icon={<PlusOutlined />}
        onClick={() => {
          form.resetFields();
          setEditing(null);
          setOpen(true);
        }}
      >
        Add Service
      </Button>

      <Table
        columns={columns}
        dataSource={services}
        style={{ marginTop: 20 }}
        rowKey="_id"
      />

      <Modal
        open={open}
        title={editing ? "Edit Service" : "Add Service"}
        onCancel={() => setOpen(false)}
        onOk={saveService}
        destroyOnClose
      >
        <Form layout="vertical" form={form}>
          <Form.Item
            label="Service Title"
            name="title"
            rules={[{ required: true, message: "Enter service title" }]}
          >
            <Input placeholder="Enter Title" />
          </Form.Item>

          <Form.Item
            label="Description"
            name="desc"
            rules={[{ required: true, message: "Enter description" }]}
          >
            <Input placeholder="Enter Description" />
          </Form.Item>

          <Form.Item
            label="Base Pricing"
            name="pricing"
            rules={[{ required: true, message: "Enter base pricing" }]}
          >
            <Input placeholder="₹12000 + GST" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}

import { useEffect, useState } from "react";
import {
  Table,
  Button,
  Drawer,
  Form,
  Input,
  Space,
  Popconfirm,
} from "antd";
import toast from "react-hot-toast"; // 🔥 Toast import
import API from "../../api/axios";

export default function ServiceAdmin() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [wordCount, setWordCount] = useState(0); // live word count

  const [form] = Form.useForm();

  const loadServices = async () => {
    try {
      setLoading(true);
      const res = await API.get("/services");
      setData(res.data.services || []);
    } catch (error) {
      toast.error("Failed to load services ❌");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, []);

  const handleSubmit = async (values) => {
    try {
      setLoading(true);

      if (editing) {
        await API.put(`/services/${editing._id}`, values);
        toast.success("Service Updated Successfully! ✨");
      } else {
        const payload = { ...values, combos: [] };
        await API.post("/services", payload);
        toast.success("Service Added Successfully! 🚀");
      }

      form.resetFields();
      setEditing(null);
      setWordCount(0);
      setOpen(false);
      loadServices();
    } catch (error) {
      toast.error("Failed to save service ❌");
    } finally {
      setLoading(false);
    }
  };

  const deleteService = async (id) => {
    try {
      await API.delete(`/services/${id}`);
      toast.success("Service Deleted 🗑️");
      loadServices();
    } catch {
      toast.error("Failed to delete service ❌");
    }
  };

  const columns = [
    { title: "Service Name", dataIndex: "title" },
    { title: "Description", dataIndex: "desc" },
    { title: "Pricing", dataIndex: "pricing" },
    {
      title: "Plans Count",
      render: (record) => <b>{record.combos?.length || 0}</b>,
    },
    {
      title: "Actions",
      render: (record) => (
        <Space>
          <Button
            type="primary"
            onClick={() => {
              setEditing(record);
              form.setFieldsValue(record);
              setWordCount(record.desc ? record.desc.trim().split(/\s+/).length : 0);
              setOpen(true);
            }}
          >
            Edit
          </Button>

          <Popconfirm
            title="Delete service?"
            okText="Delete"
            cancelText="Cancel"
            okButtonProps={{ danger: true }}
            onConfirm={() => deleteService(record._id)}
          >
            <Button danger>Delete</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 20 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 15,
        }}
      >
        <h2>Manage Services</h2>
        <Button
          type="primary"
          onClick={() => {
            form.resetFields();
            setEditing(null);
            setWordCount(0);
            setOpen(true);
          }}
        >
          + Add Service
        </Button>
      </div>

      <Table
        loading={loading}
        dataSource={data}
        columns={columns}
        rowKey="_id"
        bordered
      />

      <Drawer
        title={editing ? "Edit Service" : "Add New Service"}
        placement="right"
        width={420}
        open={open}
        onClose={() => setOpen(false)}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="title"
            label="Service Name"
            rules={[{ required: true, message: "Please enter service name" }]}
          >
            <Input placeholder="Eg: Virtual Office" />
          </Form.Item>

          <Form.Item
            name="desc"
            label={
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Description</span>
                <span style={{ fontSize: 12, color: "#888" }}>
                  {wordCount}/90 words
                </span>
              </div>
            }
            rules={[
              { required: true, message: "Please enter description" },
              {
                validator: (_, value) => {
                  if (!value) return Promise.resolve();
                  const words = value.trim().split(/\s+/).filter(Boolean);
                  if (words.length > 90) {
                    return Promise.reject(
                      new Error(
                        `Description cannot exceed 90 words (currently ${words.length})`
                      )
                    );
                  }
                  return Promise.resolve();
                },
              },
            ]}
          >
            <Input.TextArea
              placeholder="Short service details (max 90 words)"
              autoSize={{ minRows: 3, maxRows: 10 }} // <-- auto-expand
              onChange={(e) => {
                const words = e.target.value.trim().split(/\s+/).filter(Boolean);
                setWordCount(words.length);
              }}
            />
          </Form.Item>

          <Form.Item
            name="pricing"
            label="Base Price"
            rules={[{ required: true, message: "Enter price" }]}
          >
            <Input placeholder="₹12000 + GST" />
          </Form.Item>

          <Button type="primary" htmlType="submit" block loading={loading}>
            {editing ? "Update Service" : "Save Service"}
          </Button>
        </Form>
      </Drawer>
    </div>
  );
}

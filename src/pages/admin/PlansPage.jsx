import React, { useEffect, useState } from "react";
import {
  Table,
  Button,
  Drawer,
  Form,
  Input,
  Select,
  Space,
  Tag,
} from "antd";
import {
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  CloseOutlined,
} from "@ant-design/icons";
import api from "../../api/axios";
import toast from "react-hot-toast";
import "./PlansPage.css";

import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

export default function PlansPage() {
  const [services, setServices] = useState([]);
  const [plans, setPlans] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();
  const [featureInput, setFeatureInput] = useState("");
  const [features, setFeatures] = useState([]);

  const sensors = useSensors(useSensor(PointerSensor));

  const SortableTag = ({ id }) => {
    const { attributes, listeners, setNodeRef, transform, transition } =
      useSortable({ id });

    return (
      <Tag
        ref={setNodeRef}
        {...attributes}
        {...listeners}
        closable
        onClose={(e) => {
          e.preventDefault();
          const updated = features.filter((item) => item !== id);
          setFeatures(updated);
          form.setFieldsValue({ features: updated });
        }}
        style={{
          marginBottom: 8,
          marginRight: 8,
          background: "#e6f4ff",
          border: "1px solid #1677ff",
          cursor: "grab",
          transform: CSS.Transform.toString(transform),
          transition,
          padding: "8px 10px",
          fontSize: 14,
        }}
      >
        {id}
      </Tag>
    );
  };

  const fetchData = async () => {
    try {
      const s = await api.get("/services");
      const p = await api.get("/plans");
      setServices(s.data.services || []);
      setPlans(p.data.plans || []);
    } catch {
      toast.error("Failed to load ❌");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onDragEnd = (e) => {
    const { active, over } = e;
    if (!over || active.id === over.id) return;

    const oldIndex = features.indexOf(active.id);
    const newIndex = features.indexOf(over.id);
    const sorted = arrayMove(features, oldIndex, newIndex);

    setFeatures(sorted);
    form.setFieldsValue({ features: sorted });
  };

  const savePlan = async () => {
    try {
      const values = await form.validateFields();
      values.features = features;

      const selected = services.find((s) => s._id === values.serviceId);

      const payload = {
        ...values,
        serviceName: selected?.title,
        pricing: values.pricingInfo,
      };

      if (editing) {
        await api.put(`/plans/${editing._id}`, payload);
        toast.success("Updated ✨");
      } else {
        await api.post("/plans", payload);
        toast.success("Created 🚀");
      }

      setOpen(false);
      setFeatures([]);
      form.resetFields();
      fetchData();
    } catch {
      toast.error("Failed ❌");
    }
  };

  const deletePlan = async (id) => {
    if (!window.confirm("Sure?")) return;
    await api.delete(`/plans/${id}`);
    toast.success("Deleted 🗑️");
    fetchData();
  };

  const columns = [
    { title: "Plan Title", dataIndex: "title" },
    { title: "Service", dataIndex: "serviceName" },
    { title: "Price", dataIndex: "pricing" },
    {
      title: "Features",
      dataIndex: "features",
      render: (arr) =>
        arr?.length ? (
          <ul>{arr.map((f, i) => <li key={i}>{f}</li>)}</ul>
        ) : (
          "No Features"
        ),
    },
    {
      title: "Actions",
      render: (_, row) => (
        <Space>
          <Button
            icon={<EditOutlined />}
            onClick={() => {
              setEditing(row);
              form.setFieldsValue({
                serviceId: row.serviceId,
                title: row.title,
                pricingInfo: row.pricing,
                features: row.features,
              });
              setFeatures(row.features || []);
              setOpen(true);
            }}
          />
          <Button
            danger
            icon={<DeleteOutlined />}
            onClick={() => deletePlan(row._id)}
          />
        </Space>
      ),
    },
  ];

  return (
    <>
      <div className="plans-header">
        <h2>Manage Plans / Combos</h2>

        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => {
            form.resetFields();
            setFeatures([]);
            setEditing(null);
            setOpen(true);
          }}
        >
          Add Plan
        </Button>
      </div>

      <Table
        rowKey="_id"
        columns={columns}
        dataSource={plans}
        pagination={{ pageSize: 5 }}
        style={{ marginTop: 20 }}
      />

      <Drawer
        title={editing ? "Edit Plan" : "Add Plan"}
        width={450}
        onClose={() => setOpen(false)}
        open={open}
        extra={<Button danger icon={<CloseOutlined />} onClick={() => setOpen(false)}>Close</Button>}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="serviceId" label="Service" rules={[{ required: true }]}>
            <Select placeholder="Choose Service">
              {services.map((s) => (
                <Select.Option key={s._id} value={s._id}>
                  {s.title}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item name="title" label="Plan Title" rules={[{ required: true }]}>
            <Input placeholder="Premium Plan" />
          </Form.Item>

          <Form.Item name="pricingInfo" label="Price" rules={[{ required: true }]}>
            <Input placeholder="₹10,000 / month" />
          </Form.Item>

          {/* ⭐ FEATURES - DND TAGS */}
          <Form.Item label="Features" required>
            <Input
              placeholder="Enter & press Enter"
              value={featureInput}
              onChange={(e) => setFeatureInput(e.target.value)}
              onPressEnter={(e) => {
                e.preventDefault();
                if (!featureInput.trim()) return;
                const updated = [...features, featureInput.trim()];
                setFeatures(updated);
                form.setFieldsValue({ features: updated });
                setFeatureInput("");
              }}
            />

            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
              <SortableContext items={features} strategy={verticalListSortingStrategy}>
                <div style={{ marginTop: 12 }}>
                  {features.map((id) => (
                    <SortableTag key={id} id={id} />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          </Form.Item>

          <Button type="primary" onClick={savePlan} block style={{ height: 42 }}>
            {editing ? "Update Plan" : "Create Plan"}
          </Button>
        </Form>
      </Drawer>
    </>
  );
}

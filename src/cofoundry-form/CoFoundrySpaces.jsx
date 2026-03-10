import React, { useEffect, useState } from "react";
import {
  Button,
  Input,
  Select,
  Form,
  Row,
  Col,
  message,
  Steps,
  DatePicker,
  TimePicker,
} from "antd";

import api from "../api/axios";
import "./CoFoundrySpaces.css";
import "./FormStyles.css";

const { Option } = Select;
const { TextArea } = Input;

const INDUSTRY_OPTIONS = [
  "IT & Software",
  "Consulting",
  "E-commerce",
  "Finance",
  "Manufacturing",
  "Other",
];

const NATURE_OPTIONS = [
  "Sole Proprietor",
  "Partnership",
  "Private Limited",
  "LLP",
];

export default function CoFoundryFlow() {
  const [step] = useState(4);
  const [form] = Form.useForm();

  const [services, setServices] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [businessType, setBusinessType] = useState(null);

  useEffect(() => {
    loadServices();
  }, []);

  const loadServices = async () => {
    try {
      const res = await api.get("/services");
      setServices(res.data.services || []);
    } catch {
      message.error("Unable to load services");
    }
  };

  const handleServiceChange = (serviceId) => {
    const service = services.find((s) => s._id === serviceId);
    setSelectedService(service);
    form.setFieldsValue({ startTime: undefined });
  };

  const isMeetingRoom =
    selectedService?.title?.toLowerCase().includes("meeting");

  const handleBusinessTypeChange = (value) => {
    setBusinessType(value);
    if (value === "new") {
      form.setFieldsValue({ gstNumber: undefined });
    }
  };

  const handleSubmitBooking = async (values) => {
    try {
      await api.post("/bookings", values);
      message.success("Booking Submitted Successfully!");
      form.resetFields();
      window.location.href = "/thanks";
    } catch {
      message.error("Booking Failed!");
    }
  };

  const steps = [{ title: "Cofoundry spaces" }];

  return (
    <div className="cf-container">
      <h1 className="cf-header">
        <img src="/logo.png" alt="logo" />
      </h1>

      <Steps current={0} items={steps} className="cf-steps text-white" />

      {step === 4 && (
        <div className="cf-form-card">
          <h2 className="cf-subtitle">Enter Your Details</h2>

          <Form form={form} layout="vertical" onFinish={handleSubmitBooking}>
            <Row gutter={[20, 15]}>
               <Col xs={24} md={12}>
                <Form.Item
                  label="Business Name"
                  name="businessName"
                  rules={[{ required: true }]}
                >
                  <Input />
                </Form.Item>
              </Col>
              {/* Service */}
              <Col xs={24} md={12}>
                <Form.Item
                  label="Service"
                  name="serviceId"
                  rules={[{ required: true }]}
                >
                  <Select onChange={handleServiceChange}>
                    {services.map((service) => (
                      <Option key={service._id} value={service._id}>
                        {service.title}
                      </Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>

              {/* Business Type */}
              <Col xs={24} md={12}>
                <Form.Item
                  label="Business Type"
                  name="businessType"
                  rules={[{ required: true, message: "Select Business Type" }]}
                >
                  <Select onChange={handleBusinessTypeChange}>
                    <Option value="existing">Existing Business</Option>
                    <Option value="new">New Business</Option>
                  </Select>
                </Form.Item>
              </Col>

              {/* GST Number – ONLY FOR EXISTING BUSINESS */}
              {businessType === "existing" && (
                <Col xs={24} md={12}>
                  <Form.Item
                    label="GST Number"
                    name="gstNumber"
                    rules={[
                      { required: false, message: "Enter GST Number" },
                      { len: 15, message: "GST must be 15 characters" },
                    ]}
                  >
                    <Input placeholder="22AAAAA0000A1Z5" />
                  </Form.Item>
                </Col>
              )}

              {/* Start Date */}


              {/* Start Time – ONLY FOR MEETING ROOM */}
              

              {/* Full Name */}
             

              <Col xs={24} md={12}>
                <Form.Item
                  label="Business Nature"
                  name="businessNature"
                  rules={[{ required: false }]}
                >
                  <Select>
                    {NATURE_OPTIONS.map((opt) => (
                      <Option key={opt}>{opt}</Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
             
              {/* Business Nature */}

              {/* Business Name */}


              {/* Designation */}
              <Col xs={24} md={12}>
                <Form.Item
                  label="Designation"
                  name="designation"
                  rules={[{ required: false }]}
                >
                  <Input />
                </Form.Item>
              </Col>

              {/* Industry */}
              <Col xs={24} md={12}>
                <Form.Item
                  label="Industry Type"
                  name="kindOfBusiness"
                  rules={[{ required: false }]}
                >
                  <Select>
                    {INDUSTRY_OPTIONS.map((opt) => (
                      <Option key={opt}>{opt}</Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>

 <Col xs={24} md={12}>
                <Form.Item
                  label="Start Date"
                  name="startDate"
                  rules={[{ required: true }]}
                >
                  <DatePicker style={{ width: "100%" }} />
                </Form.Item>
              </Col>
              {isMeetingRoom && (
                <Col xs={24} md={12}>
                  <Form.Item
                    label="Start Time"
                    name="startTime"
                    rules={[{ required: true }]}
                  >
                    <TimePicker
                      style={{ width: "100%" }}
                      use12Hours
                      format="h:mm A"
                    />
                  </Form.Item>
                </Col>
              )}
              <Col xs={24} md={12}>
                <Form.Item label="Full Name" name="name" rules={[{ required: true }]}>
                  <Input />
                </Form.Item>
              </Col>
              {/* Phone */}
              <Col xs={24} md={12}>
                <Form.Item
                  label="Phone Number"
                  name="phoneNumber"
                  rules={[{ required: true }]}
                >
                  <Input maxLength={10} />
                </Form.Item>
              </Col>

              {/* Email */}
              <Col xs={24} md={12}>
                <Form.Item
                  label="Email"
                  name="mailId"
                  rules={[{ required: true, type: "email" }]}
                >
                  <Input />
                </Form.Item>
              </Col>

              {/* Address */}
              <Col xs={24}>
                <Form.Item
                  label="Address"
                  name="currentAddress"
                  rules={[{ required: true }]}
                >
                  <TextArea rows={3} />
                </Form.Item>
              </Col>
            </Row>

            <Button className="cf-btn-confirm" htmlType="submit">
              Submit
            </Button>
          </Form>
        </div>
      )}
    </div>
  );
}

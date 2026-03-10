import { useState } from "react";
import { Form, Input, Button, Card } from "antd";
import { LockOutlined, MailOutlined } from "@ant-design/icons";
import toast from "react-hot-toast";
import API from "../../api/axios";
import { useNavigate } from "react-router-dom";
import "./AdminLogin.css";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleLogin = async (values) => {
    try {
      setLoading(true);
      const res = await API.post("/admin/login", values);

      if (res.data.success) {
        localStorage.setItem("token", res.data.token);
        toast.success("Welcome back, Admin 👋");
        navigate("/admin/dashboard");
      } else {
        toast.error("Invalid credentials ❌");
      }
    } catch (err) {
      toast.error("Invalid email or password ❌");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-container">
      <Card className="admin-login-card" bordered={false}>
        <div className="brand">
          <h2>Admin Portal</h2>
          <p>Sign in to manage your dashboard</p>
        </div>

        <Form layout="vertical" onFinish={handleLogin}>
          <Form.Item
            name="email"
            rules={[{ required: true, message: "Email is required" }]}
          >
            <Input
              size="large"
              prefix={<MailOutlined />}
              placeholder="admin@gmail.com"
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[{ required: true, message: "Password is required" }]}
          >
            <Input.Password
              size="large"
              prefix={<LockOutlined />}
              placeholder="••••••••"
            />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            size="large"
            loading={loading}
            block
            className="login-btn"
          >
            Sign In
          </Button>
        </Form>

        <p className="footer-text">© {new Date().getFullYear()} Admin System</p>
      </Card>
    </div>
  );
}

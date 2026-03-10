import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Table,
  Spin,
  Alert,
  Tag,
  Button,
  Popconfirm,
} from "antd";
import {
  fetchCookies,
  deleteCookieEntry,
} from "../../features/cookiesSlice";

const AdminCookiesPage = () => {
  const dispatch = useDispatch();
  const { items, loading, error } = useSelector(
    (state) => state.cookies
  );

  useEffect(() => {
    dispatch(fetchCookies());
  }, [dispatch]);

  const columns = [
    {
      title: "Created",
      dataIndex: "createdAt",
      render: (d) => new Date(d).toLocaleString(),
    },
    {
      title: "Cookie ID",
      dataIndex: "cookie_id",
      ellipsis: true,
    },
    {
      title: "Decision",
      dataIndex: "accepted",
      render: (acc) => (
        <Tag color={acc ? "green" : "red"}>
          {acc ? "ACCEPTED" : "DENIED"}
        </Tag>
      ),
    },
    {
      title: "Device",
      dataIndex: "device_type",
      render: (d) => d || "-",
    },
    {
      title: "Language",
      dataIndex: "language",
      render: (l) => l || "-",
    },
    {
      title: "Screen",
      dataIndex: "screen_resolution",
      render: (s) => s || "-",
    },
    {
      title: "Referrer",
      dataIndex: "referrer",
      ellipsis: true,
      render: (url) =>
        url ? (
          <a href={url} target="_blank" rel="noreferrer">
            {url}
          </a>
        ) : (
          "-"
        ),
    },
    {
      title: "Page",
      dataIndex: "site_page",
      ellipsis: true,
      render: (url) =>
        url ? (
          <a href={url} target="_blank" rel="noreferrer">
            {url}
          </a>
        ) : (
          "-"
        ),
    },
    {
      title: "IP",
      dataIndex: "ip",
      render: (ip) => ip || "-",
    },
    {
      title: "Action",
      render: (_, record) => (
        <Popconfirm
          title="Delete this entry?"
          onConfirm={() =>
            dispatch(deleteCookieEntry(record._id))
          }
        >
          <Button danger size="small">
            Delete
          </Button>
        </Popconfirm>
      ),
    },
  ];

  return (
    <>
      <h1>Cookie Tracking</h1>

      {error && <Alert type="error" message={error} />}

      {loading ? (
        <Spin size="large" />
      ) : (
        <Table
          rowKey="_id"
          dataSource={items}
          columns={columns}
          bordered
          scroll={{ x: 1500 }}
        />
      )}
    </>
  );
};

export default AdminCookiesPage;

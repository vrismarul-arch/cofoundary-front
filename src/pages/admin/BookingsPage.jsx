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
  Radio,
  Dropdown,
  Menu,
  Modal,
  message,
  Tabs,
  Badge,
  Space,
} from "antd";
import { 
  EyeOutlined, 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined,
  DownloadOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  FilterOutlined,
  AppstoreOutlined,
  FileTextOutlined,
} from "@ant-design/icons";
import toast from "react-hot-toast";
import api from "../../api/axios";
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import "./AdminModal.css";

const { TabPane } = Tabs;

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

// Lead Source options
const LEAD_SOURCE_OPTIONS = [
  { label: "Instagram", value: "instagram" },
  { label: "Reference", value: "reference" },
  { label: "Other", value: "other" },
];

// Updated Status options
const STATUS_OPTIONS = [
  "Pending", 
  "Confirmed", 
  "Docs Yet to receive", 
  "Draft Sent", 
  "Signed", 
  "Invoiced"
];

// Status colors mapping
const STATUS_COLORS = {
  "Pending": "orange",
  "Confirmed": "green",
  "Docs Yet to receive": "gold",
  "Draft Sent": "blue",
  "Signed": "purple",
  "Invoiced": "cyan",
  "Cancelled": "red",
  "Approved": "green"
};

const BookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [filteredBookings, setFilteredBookings] = useState([]);
  const [autoBookings, setAutoBookings] = useState([]);
  const [manualBookings, setManualBookings] = useState([]);
  const [plans, setPlans] = useState([]);
  const [services, setServices] = useState([]);
  const [selected, setSelected] = useState(null);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState("view");
  const [createOpen, setCreateOpen] = useState(false);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  
  // Filter states
  const [filters, setFilters] = useState({
    leadSource: "",
    status: "",
    handler: "",
    serviceId: "",
    planId: "",
    dateRange: [],
  });

  const [newBooking, setNewBooking] = useState({ 
    businessType: "new",
    businessNature: "Proprietorship",
    pricing: "0",
    leadSource: "other",
    bookingIdType: "auto",
  });
  const [loading, setLoading] = useState(false);

  // Fetch bookings
  const fetchBookings = async () => {
    try {
      const res = await api.get("/bookings/admin/bookings");
      const allBookings = res.data.bookings || [];
      setBookings(allBookings);
      
      // Separate auto and manual bookings
      const auto = allBookings.filter(b => b.bookingId?.startsWith('COID-'));
      const manual = allBookings.filter(b => b.bookingId && !b.bookingId.startsWith('COID-'));
      
      setAutoBookings(auto);
      setManualBookings(manual);
      setFilteredBookings(allBookings);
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

  // Get current bookings based on active tab
  const getCurrentBookings = () => {
    switch(activeTab) {
      case "auto":
        return autoBookings;
      case "manual":
        return manualBookings;
      default:
        return filteredBookings;
    }
  };

  // Apply filters
  const applyFilters = () => {
    let filtered = [...bookings];

    if (filters.leadSource) {
      filtered = filtered.filter(b => b.leadSource === filters.leadSource);
    }

    if (filters.status) {
      filtered = filtered.filter(b => b.status === filters.status);
    }

    if (filters.handler) {
      filtered = filtered.filter(b => b.handler === filters.handler);
    }

    if (filters.serviceId) {
      filtered = filtered.filter(b => 
        b.serviceId?._id === filters.serviceId || b.serviceId === filters.serviceId
      );
    }

    if (filters.planId) {
      filtered = filtered.filter(b => 
        b.planId?._id === filters.planId || b.planId === filters.planId
      );
    }

    if (filters.dateRange && filters.dateRange.length === 2) {
      const startDate = filters.dateRange[0].startOf('day');
      const endDate = filters.dateRange[1].endOf('day');
      filtered = filtered.filter(b => 
        dayjs(b.createdAt).isBetween(startDate, endDate, null, '[]')
      );
    }

    setFilteredBookings(filtered);
    
    // Update tab-specific arrays
    setAutoBookings(filtered.filter(b => b.bookingId?.startsWith('COID-')));
    setManualBookings(filtered.filter(b => b.bookingId && !b.bookingId.startsWith('COID-')));
    
    setFilterModalVisible(false);
    message.success(`Found ${filtered.length} bookings`);
  };

  // Reset filters
  const resetFilters = () => {
    setFilters({
      leadSource: "",
      status: "",
      handler: "",
      serviceId: "",
      planId: "",
      dateRange: [],
    });
    setFilteredBookings(bookings);
    setAutoBookings(bookings.filter(b => b.bookingId?.startsWith('COID-')));
    setManualBookings(bookings.filter(b => b.bookingId && !b.bookingId.startsWith('COID-')));
    setFilterModalVisible(false);
  };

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

  // Generate random 8-character alphanumeric ID
  const generateManualId = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  // ============= EXPORT FUNCTIONS =============

  // Prepare data for export
  const prepareExportData = (dataToExport = getCurrentBookings()) => {
    return dataToExport.map((b, index) => ({
      'S.No': index + 1,
      'Booking ID': b.bookingId || '—',
      'Type': b.bookingId?.startsWith('COID-') ? 'Auto' : 'Manual',
      'Lead Source': b.leadSource === 'instagram' 
        ? `Instagram (${b.instagramHandle || ''})` 
        : b.leadSource === 'reference'
        ? `Reference (${b.referencePerson || ''})`
        : 'Other',
      'Name': b.name || '—',
      'Phone': b.phoneNumber || '—',
      'Email': b.mailId || '—',
      'Business Name': b.businessName || '—',
      'Business Nature': b.businessNature || '—',
      'Business Type': b.businessType || '—',
      'GST Number': b.gstNumber || '—',
      'Service': b.service || b.serviceId?.title || '—',
      'Plan': b.planTitle || b.planId?.title || '—',
      'Price': b.pricing || '—',
      'Start Date': b.startDate ? dayjs(b.startDate).format('DD/MM/YYYY') : '—',
      'Start Time': b.startTime || '—',
      'Handler': b.handler || 'Unassigned',
      'Status': b.status || '—',
      'Created Date': dayjs(b.createdAt).format('DD/MM/YYYY HH:mm'),
      'Current Address': b.currentAddress || '—',
    }));
  };

  // Export to Excel
  const exportToExcel = () => {
    try {
      setExportLoading(true);
      const currentData = getCurrentBookings();
      const exportData = prepareExportData(currentData);
      
      const ws = XLSX.utils.json_to_sheet(exportData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Bookings");
      
      // Auto-size columns
      const colWidths = [];
      for (let i = 0; i < Object.keys(exportData[0] || {}).length; i++) {
        colWidths.push({ wch: 20 });
      }
      ws['!cols'] = colWidths;

      // Generate filename with date and tab name
      const fileName = `bookings_${activeTab}_${dayjs().format('YYYYMMDD_HHmmss')}.xlsx`;
      
      XLSX.writeFile(wb, fileName);
      toast.success(`✅ Exported ${exportData.length} bookings to Excel`);
    } catch (error) {
      console.error("Export error:", error);
      toast.error("❌ Failed to export to Excel");
    } finally {
      setExportLoading(false);
    }
  };

  // Export to PDF
  const exportToPDF = () => {
    try {
      setExportLoading(true);
      const currentData = getCurrentBookings();
      const exportData = prepareExportData(currentData);
      
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });

      const tableColumn = Object.keys(exportData[0] || {});
      const tableRows = exportData.map(item => Object.values(item));

      doc.autoTable({
        head: [tableColumn],
        body: tableRows,
        startY: 20,
        styles: { fontSize: 8, cellPadding: 2 },
        headStyles: { fillColor: [41, 128, 185], textColor: 255, fontSize: 8 },
        alternateRowStyles: { fillColor: [245, 245, 245] },
        margin: { top: 20 },
      });

      // Add title
      doc.setFontSize(16);
      doc.text(`${activeTab.toUpperCase()} Bookings Export - ${dayjs().format('DD/MM/YYYY HH:mm')}`, 14, 15);
      doc.setFontSize(10);
      doc.text(`Total Records: ${exportData.length}`, 14, 22);

      const fileName = `bookings_${activeTab}_${dayjs().format('YYYYMMDD_HHmmss')}.pdf`;
      doc.save(fileName);
      
      toast.success(`✅ Exported ${exportData.length} bookings to PDF`);
    } catch (error) {
      console.error("Export error:", error);
      toast.error("❌ Failed to export to PDF");
    } finally {
      setExportLoading(false);
    }
  };

  // Export as CSV
  const exportToCSV = () => {
    try {
      setExportLoading(true);
      const currentData = getCurrentBookings();
      const exportData = prepareExportData(currentData);
      
      const ws = XLSX.utils.json_to_sheet(exportData);
      const csv = XLSX.utils.sheet_to_csv(ws);
      
      // Create blob and download
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `bookings_${activeTab}_${dayjs().format('YYYYMMDD_HHmmss')}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success(`✅ Exported ${exportData.length} bookings to CSV`);
    } catch (error) {
      console.error("Export error:", error);
      toast.error("❌ Failed to export to CSV");
    } finally {
      setExportLoading(false);
    }
  };

  // Export filtered summary
  const exportSummary = () => {
    try {
      setExportLoading(true);
      const currentData = getCurrentBookings();
      
      const summary = {
        'Tab': activeTab.toUpperCase(),
        'Total Bookings': currentData.length,
        'By Status': {
          'Pending': currentData.filter(b => b.status === 'Pending').length,
          'Confirmed': currentData.filter(b => b.status === 'Confirmed').length,
          'Docs Yet to receive': currentData.filter(b => b.status === 'Docs Yet to receive').length,
          'Draft Sent': currentData.filter(b => b.status === 'Draft Sent').length,
          'Signed': currentData.filter(b => b.status === 'Signed').length,
          'Invoiced': currentData.filter(b => b.status === 'Invoiced').length,
        },
        'By Lead Source': {
          'Instagram': currentData.filter(b => b.leadSource === 'instagram').length,
          'Reference': currentData.filter(b => b.leadSource === 'reference').length,
          'Other': currentData.filter(b => !b.leadSource || b.leadSource === 'other').length,
        },
        'By Handler': HANDLERS.reduce((acc, handler) => {
          acc[handler] = currentData.filter(b => b.handler === handler).length;
          return acc;
        }, { 'Unassigned': currentData.filter(b => !b.handler).length }),
        'Export Date': dayjs().format('DD/MM/YYYY HH:mm:ss'),
      };

      // Create summary worksheet
      const summaryData = [
        [`${activeTab.toUpperCase()} Bookings Summary Report`],
        ['Generated On', dayjs().format('DD/MM/YYYY HH:mm:ss')],
        [''],
        ['Total Bookings', summary['Total Bookings']],
        [''],
        ['Status Breakdown'],
        ...Object.entries(summary['By Status']).map(([key, value]) => [key, value]),
        [''],
        ['Lead Source Breakdown'],
        ...Object.entries(summary['By Lead Source']).map(([key, value]) => [key, value]),
        [''],
        ['Handler Breakdown'],
        ...Object.entries(summary['By Handler']).map(([key, value]) => [key, value]),
      ];

      const ws = XLSX.utils.aoa_to_sheet(summaryData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Summary");
      
      // Add detailed data as second sheet
      const detailsWS = XLSX.utils.json_to_sheet(prepareExportData(currentData));
      XLSX.utils.book_append_sheet(wb, detailsWS, "Detailed Bookings");

      const fileName = `bookings_${activeTab}_summary_${dayjs().format('YYYYMMDD_HHmmss')}.xlsx`;
      XLSX.writeFile(wb, fileName);
      
      toast.success(`✅ Summary exported successfully`);
    } catch (error) {
      console.error("Export error:", error);
      toast.error("❌ Failed to export summary");
    } finally {
      setExportLoading(false);
    }
  };

  // Export menu
  const exportMenu = (
    <Menu>
      <Menu.Item key="excel" icon={<FileExcelOutlined />} onClick={exportToExcel}>
        Export to Excel
      </Menu.Item>
      <Menu.Item key="pdf" icon={<FilePdfOutlined />} onClick={exportToPDF}>
        Export to PDF
      </Menu.Item>
      <Menu.Item key="csv" onClick={exportToCSV}>
        Export to CSV
      </Menu.Item>
      <Menu.Divider />
      <Menu.Item key="summary" onClick={exportSummary}>
        Export Summary Report
      </Menu.Item>
    </Menu>
  );

  const columns = [
    { 
      title: "Booking ID", 
      dataIndex: "bookingId",
      key: "bookingId",
      render: (id) => {
        const isManual = id && !id.startsWith('COID-');
        return id ? (
          <Tag color={isManual ? "green" : "geekblue"}>
            {id}
          </Tag>
        ) : "—";
      },
      width: 120,
      sorter: (a, b) => (a.bookingId || '').localeCompare(b.bookingId || ''),
    },
    { 
      title: "Type", 
      key: "type",
      render: (_, record) => {
        const isManual = record.bookingId && !record.bookingId.startsWith('COID-');
        return (
          <Tag color={isManual ? "green" : "geekblue"}>
            {isManual ? "MANUAL" : "AUTO"}
          </Tag>
        );
      },
      width: 80,
    },
    { 
      title: "Name", 
      dataIndex: "name",
      key: "name",
      sorter: (a, b) => (a.name || '').localeCompare(b.name || ''),
    },
    { 
      title: "Phone", 
      dataIndex: "phoneNumber",
      key: "phoneNumber",
    },
    {
      title: "Lead Source",
      key: "leadSource",
      render: (_, record) => {
        if (record.leadSource === "instagram") {
          return <Tag color="pink">Instagram {record.instagramHandle && `(@${record.instagramHandle})`}</Tag>;
        } else if (record.leadSource === "reference") {
          return <Tag color="cyan">Reference: {record.referencePerson || "—"}</Tag>;
        }
        return <Tag color="default">Other</Tag>;
      },
      filters: [
        { text: 'Instagram', value: 'instagram' },
        { text: 'Reference', value: 'reference' },
        { text: 'Other', value: 'other' },
      ],
      onFilter: (value, record) => record.leadSource === value,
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
      sorter: (a, b) => parsePrice(a.pricing) - parsePrice(b.pricing),
    },
    {
      title: "Created Date",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date) => dayjs(date).format("DD MMM YYYY, hh:mm A"),
      sorter: (a, b) => dayjs(a.createdAt).unix() - dayjs(b.createdAt).unix(),
    },
    {
      title: "Handler",
      dataIndex: "handler",
      key: "handler",
      render: (h) => <Tag color="blue">{h || "Unassigned"}</Tag>,
      filters: HANDLERS.map(h => ({ text: h, value: h })),
      onFilter: (value, record) => record.handler === value,
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (s) => (
        <Tag color={STATUS_COLORS[s] || "default"}>
          {s}
        </Tag>
      ),
      filters: STATUS_OPTIONS.map(status => ({ text: status, value: status })),
      onFilter: (value, record) => record.status === value,
    },
    {
      title: "Action",
      key: "action",
      fixed: 'right',
      width: 120,
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="View">
            <Button
              size="small"
              icon={<EyeOutlined />}
              onClick={() => openDrawer(record, "view")}
            />
          </Tooltip>
          <Tooltip title="Edit">
            <Button
              size="small"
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
              <Button size="small" danger icon={<DeleteOutlined />} />
            </Tooltip>
          </Popconfirm>
        </Space>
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
      
      const bookingData = { ...newBooking };
      
      if (newBooking.bookingIdType === "manual") {
        if (!bookingData.bookingId) {
          bookingData.bookingId = generateManualId();
        }
      } else {
        delete bookingData.bookingId;
      }
      
      delete bookingData.bookingIdType;
      
      await api.post("/bookings", bookingData);
      toast.success("✔ Manual booking added");
      setCreateOpen(false);
      setNewBooking({ 
        businessType: "new", 
        businessNature: "Proprietorship",
        pricing: "0",
        leadSource: "other",
        bookingIdType: "auto",
      });
      fetchBookings();
    } catch (error) {
      console.error("Create booking error:", error);
      toast.error(error.response?.data?.message || "❌ Failed to create booking");
    } finally {
      setLoading(false);
    }
  };

  // Handle tab change
  const onTabChange = (key) => {
    setActiveTab(key);
  };

  // Get tab badge count
  const getTabCount = (type) => {
    if (type === 'all') return bookings.length;
    if (type === 'auto') return autoBookings.length;
    if (type === 'manual') return manualBookings.length;
    return 0;
  };

  return (
    <div className="admin-bookings-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
        <h1>📦 Booking Requests</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          
          <Dropdown overlay={exportMenu} placement="bottomRight">
            <Button 
              type="primary" 
              icon={<DownloadOutlined />}
              loading={exportLoading}
            >
              Export
            </Button>
          </Dropdown>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setCreateOpen(true)}
          >
            Add Manual Booking
          </Button>
        </div>
      </div>

      <Tabs 
        activeKey={activeTab} 
        onChange={onTabChange}
        type="card"
        size="large"
        style={{ marginBottom: 20 }}
      >
        <TabPane 
          tab={
            <span>
              <AppstoreOutlined />
              All Bookings
              <Badge count={getTabCount('all')} style={{ marginLeft: 8, backgroundColor: '#1890ff' }} />
            </span>
          } 
          key="all"
        />
        <TabPane 
          tab={
            <span>
              <FileTextOutlined style={{ color: '#geekblue' }} />
              Auto (COID)
              <Badge count={getTabCount('auto')} style={{ marginLeft: 8, backgroundColor: '#52c41a' }} />
            </span>
          } 
          key="auto"
        />
        <TabPane 
          tab={
            <span>
              <FileTextOutlined style={{ color: '#52c41a' }} />
              Manual (8 Char)
              <Badge count={getTabCount('manual')} style={{ marginLeft: 8, backgroundColor: '#fa8c16' }} />
            </span>
          } 
          key="manual"
        />
      </Tabs>

      <Table 
        columns={columns} 
        dataSource={getCurrentBookings()} 
        rowKey="_id"
        scroll={{ x: 2000 }}
        pagination={{ 
          pageSize: 10,
          showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`
        }}
        bordered
        size="middle"
        summary={() => (
          <Table.Summary fixed>
            <Table.Summary.Row>
              <Table.Summary.Cell index={0} colSpan={columns.length}>
                <strong>Total: {getCurrentBookings().length} bookings</strong>
              </Table.Summary.Cell>
            </Table.Summary.Row>
          </Table.Summary>
        )}
      />

      {/* FILTER MODAL */}
      <Modal
        title="Filter Bookings"
        open={filterModalVisible}
        onOk={applyFilters}
        onCancel={() => setFilterModalVisible(false)}
        width={600}
        footer={[
          <Button key="reset" onClick={resetFilters}>
            Reset Filters
          </Button>,
          <Button key="cancel" onClick={() => setFilterModalVisible(false)}>
            Cancel
          </Button>,
          <Button key="apply" type="primary" onClick={applyFilters}>
            Apply Filters
          </Button>,
        ]}
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div>
            <label style={{ fontWeight: 500, display: 'block', marginBottom: 4, color: '#000000' }}>Lead Source</label>
            <Select
              style={{ width: '100%' }}
              placeholder="All Lead Sources"
              value={filters.leadSource}
              onChange={(v) => setFilters({ ...filters, leadSource: v })}
              allowClear
            >
              {LEAD_SOURCE_OPTIONS.map(opt => (
                <Select.Option key={opt.value} value={opt.value}>{opt.label}</Select.Option>
              ))}
            </Select>
          </div>

          <div>
            <label style={{ fontWeight: 500, display: 'block', marginBottom: 4, color: '#000000' }}>Status</label>
            <Select
              style={{ width: '100%' }}
              placeholder="All Statuses"
              value={filters.status}
              onChange={(v) => setFilters({ ...filters, status: v })}
              allowClear
            >
              {STATUS_OPTIONS.map(status => (
                <Select.Option key={status} value={status}>{status}</Select.Option>
              ))}
            </Select>
          </div>

          <div>
            <label style={{ fontWeight: 500, display: 'block', marginBottom: 4, color: '#000000' }}>Handler</label>
            <Select
              style={{ width: '100%' }}
              placeholder="All Handlers"
              value={filters.handler}
              onChange={(v) => setFilters({ ...filters, handler: v })}
              allowClear
            >
              {HANDLERS.map(handler => (
                <Select.Option key={handler} value={handler}>{handler}</Select.Option>
              ))}
            </Select>
          </div>

          <div>
            <label style={{ fontWeight: 500, display: 'block', marginBottom: 4, color: '#000000' }}>Service</label>
            <Select
              style={{ width: '100%' }}
              placeholder="All Services"
              value={filters.serviceId}
              onChange={(v) => setFilters({ ...filters, serviceId: v })}
              allowClear
            >
              {services.map(service => (
                <Select.Option key={service._id} value={service._id}>{service.title}</Select.Option>
              ))}
            </Select>
          </div>

          <div>
            <label style={{ fontWeight: 500, display: 'block', marginBottom: 4, color: '#000000' }}>Plan</label>
            <Select
              style={{ width: '100%' }}
              placeholder="All Plans"
              value={filters.planId}
              onChange={(v) => setFilters({ ...filters, planId: v })}
              allowClear
            >
              {plans.map(plan => (
                <Select.Option key={plan._id} value={plan._id}>{plan.title}</Select.Option>
              ))}
            </Select>
          </div>

          <div>
            <label style={{ fontWeight: 500, display: 'block', marginBottom: 4, color: '#000000' }}>Date Range</label>
            <DatePicker.RangePicker
              style={{ width: '100%' }}
              value={filters.dateRange}
              onChange={(dates) => setFilters({ ...filters, dateRange: dates })}
            />
          </div>
        </div>

        <div style={{ marginTop: 16, padding: 8, background: '#f5f5f5', borderRadius: 4 }}>
          <strong>Showing:</strong> {getCurrentBookings().length} of {bookings.length} bookings
        </div>
      </Modal>

      {/* VIEW / EDIT DRAWER */}
      <Drawer
        title={
          <span>
            {mode === "view" ? "View Booking" : "Edit Booking"}
            {selected?.bookingId && (
              <Tag color={selected.bookingId.startsWith('COID-') ? "geekblue" : "green"} style={{ marginLeft: 10 }}>
                {selected.bookingId}
              </Tag>
            )}
          </span>
        }
        placement="right"
        width={550}
        onClose={closeDrawer}
        open={open}
        className="booking-drawer"
      >
        {selected && (
          <>
            <Descriptions 
              column={1} 
              bordered
              labelStyle={{ color: '#000000', fontWeight: 500 }}
              contentStyle={{ color: '#333333' }}
            >
              {/* Booking ID Display */}
              <Descriptions.Item label="Booking ID">
                <Input
                  disabled={mode === "view"}
                  value={selected.bookingId || ""}
                  onChange={(e) =>
                    setSelected({ ...selected, bookingId: e.target.value })
                  }
                  placeholder="Auto-generated or 8-char alphanumeric"
                />
                {selected.bookingId && !selected.bookingId.startsWith('COID-') && (
                  <small style={{ color: '#666' }}>Manual ID (8 chars)</small>
                )}
              </Descriptions.Item>

              {/* Type Display */}
              <Descriptions.Item label="Type">
                <Tag color={selected.bookingId?.startsWith('COID-') ? "geekblue" : "green"}>
                  {selected.bookingId?.startsWith('COID-') ? "AUTO (COID)" : "MANUAL (8 Char)"}
                </Tag>
              </Descriptions.Item>

              {/* Lead Source */}
              <Descriptions.Item label="Lead Source">
                <Radio.Group
                  disabled={mode === "view"}
                  value={selected.leadSource || "other"}
                  onChange={(e) =>
                    setSelected({ ...selected, leadSource: e.target.value })
                  }
                  options={LEAD_SOURCE_OPTIONS}
                />
              </Descriptions.Item>

              {/* Instagram Handle (conditional) */}
              {selected.leadSource === "instagram" && (
                <Descriptions.Item label="Instagram Handle">
                  <Input
                    disabled={mode === "view"}
                    value={selected.instagramHandle || ""}
                    onChange={(e) =>
                      setSelected({ ...selected, instagramHandle: e.target.value })
                    }
                    placeholder="@username"
                    prefix="@"
                  />
                </Descriptions.Item>
              )}

              {/* Reference Person (conditional) */}
              {selected.leadSource === "reference" && (
                <Descriptions.Item label="Reference Person">
                  <Input
                    disabled={mode === "view"}
                    value={selected.referencePerson || ""}
                    onChange={(e) =>
                      setSelected({ ...selected, referencePerson: e.target.value })
                    }
                    placeholder="Name of referrer"
                  />
                </Descriptions.Item>
              )}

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
                  {STATUS_OPTIONS.map(status => (
                    <Select.Option key={status} value={status}>{status}</Select.Option>
                  ))}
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
        {/* Booking ID Type Selection */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ marginBottom: 4, fontWeight: 500, color: '#000000' }}>Booking ID Type</div>
          <Radio.Group
            value={newBooking.bookingIdType}
            onChange={(e) =>
              setNewBooking({ ...newBooking, bookingIdType: e.target.value, bookingId: "" })
            }
          >
            <Radio.Button value="auto">Auto (COID-XXX)</Radio.Button>
            <Radio.Button value="manual">Manual (8 chars)</Radio.Button>
          </Radio.Group>
        </div>

        {/* Manual Booking ID Input (if manual selected) */}
        {newBooking.bookingIdType === "manual" && (
          <div style={{ marginBottom: 16 }}>
            <div style={{ marginBottom: 4, fontWeight: 500, color: '#000000' }}>
              Manual Booking ID (8 chars, letters & numbers only)
            </div>
            <Input
              placeholder="e.g., ABC123XY"
              value={newBooking.bookingId}
              onChange={(e) =>
                setNewBooking({ ...newBooking, bookingId: e.target.value.toUpperCase() })
              }
              maxLength={8}
              style={{ textTransform: 'uppercase' }}
            />
            <Button 
              size="small" 
              style={{ marginTop: 4 }}
              onClick={() => setNewBooking({ ...newBooking, bookingId: generateManualId() })}
            >
              Generate Random
            </Button>
          </div>
        )}

        {/* Lead Source */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ marginBottom: 4, fontWeight: 500, color: '#000000' }}>Lead Source</div>
          <Radio.Group
            value={newBooking.leadSource}
            onChange={(e) =>
              setNewBooking({ ...newBooking, leadSource: e.target.value })
            }
            options={LEAD_SOURCE_OPTIONS}
          />
        </div>

        {/* Instagram Handle (conditional) */}
        {newBooking.leadSource === "instagram" && (
          <div style={{ marginBottom: 16 }}>
            <div style={{ marginBottom: 4, fontWeight: 500, color: '#000000' }}>Instagram Handle</div>
            <Input
              placeholder="@username"
              value={newBooking.instagramHandle}
              onChange={(e) =>
                setNewBooking({ ...newBooking, instagramHandle: e.target.value })
              }
              prefix="@"
            />
          </div>
        )}

        {/* Reference Person (conditional) */}
        {newBooking.leadSource === "reference" && (
          <div style={{ marginBottom: 16 }}>
            <div style={{ marginBottom: 4, fontWeight: 500, color: '#000000' }}>Reference Person</div>
            <Input
              placeholder="Name of referrer"
              value={newBooking.referencePerson}
              onChange={(e) =>
                setNewBooking({ ...newBooking, referencePerson: e.target.value })
              }
            />
          </div>
        )}

        {/* Full Name */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ marginBottom: 4, fontWeight: 500, color: '#000000' }}>Full Name *</div>
          <Input
            placeholder="Enter full name"
            onChange={(e) =>
              setNewBooking({ ...newBooking, name: e.target.value })
            }
          />
        </div>
        
        {/* Phone Number */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ marginBottom: 4, fontWeight: 500, color: '#000000' }}>Phone Number *</div>
          <Input
            placeholder="Enter phone number"
            onChange={(e) =>
              setNewBooking({ ...newBooking, phoneNumber: e.target.value })
            }
          />
        </div>
        
        {/* Email */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ marginBottom: 4, fontWeight: 500, color: '#000000' }}>Email</div>
          <Input
            placeholder="Enter email address"
            onChange={(e) =>
              setNewBooking({ ...newBooking, mailId: e.target.value })
            }
          />
        </div>
        
        {/* Business Name */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ marginBottom: 4, fontWeight: 500, color: '#000000' }}>Business Name</div>
          <Input
            placeholder="Enter business name"
            onChange={(e) =>
              setNewBooking({ ...newBooking, businessName: e.target.value })
            }
          />
        </div>
        
        {/* Designation */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ marginBottom: 4, fontWeight: 500, color: '#000000' }}>Designation</div>
          <Input
            placeholder="Enter designation"
            onChange={(e) =>
              setNewBooking({ ...newBooking, designation: e.target.value })
            }
          />
        </div>

        {/* Kind of Business */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ marginBottom: 4, fontWeight: 500, color: '#000000' }}>Kind of Business</div>
          <Input
            placeholder="Enter kind of business"
            onChange={(e) =>
              setNewBooking({ ...newBooking, kindOfBusiness: e.target.value })
            }
          />
        </div>

        {/* Business Nature Dropdown */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ marginBottom: 4, fontWeight: 500, color: '#000000' }}>Business Nature</div>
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
          <div style={{ marginBottom: 4, fontWeight: 500, color: '#000000' }}>Service</div>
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
          <div style={{ marginBottom: 4, fontWeight: 500, color: '#000000' }}>Plan</div>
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
          <div style={{ marginBottom: 4, fontWeight: 500, color: '#000000' }}>Price</div>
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
          <div style={{ marginBottom: 4, fontWeight: 500, color: '#000000' }}>Business Type</div>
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
            <div style={{ marginBottom: 4, fontWeight: 500, color: '#000000' }}>GST Number</div>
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
          <div style={{ marginBottom: 4, fontWeight: 500, color: '#000000' }}>Current Address</div>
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
          <div style={{ marginBottom: 4, fontWeight: 500, color: '#000000' }}>Start Date</div>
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
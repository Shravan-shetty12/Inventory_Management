import React, { useState } from "react";
import axios from "axios";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend,
} from "recharts";
import "./App.css";

const PIE_COLORS = [
  "var(--color-primary)",
  "#06b6d4",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#ec4899",
];

function App() {
  const [file, setFile] = useState(null);
  const [lowStock, setLowStock] = useState([]);
  const [totalValue, setTotalValue] = useState(0);
  const [categoryData, setCategoryData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [valueData, setValueData] = useState([]);
  const [topItems, setTopItems] = useState([]);

  const handleUpload = async () => {
    const formData = new FormData();
    formData.append("file", file);
    setLoading(true);
    await axios.post("http://localhost:5001/upload", formData);
    alert("File uploaded successfully");
    setLoading(false);
  };

  const handleSearch = async () => {
    const res = await axios.get(
      `http://localhost:5001/search?q=${searchQuery}`
    );
    setSearchResults(res.data);
  };

  const fetchValueData = async () => {
    const res = await axios.get("http://localhost:5001/value-per-item");
    setValueData(res.data);
  };

  const fetchLowStock = async () => {
    const res = await axios.get("http://localhost:5001/low-stock");
    setLowStock(res.data);
  };

  const fetchTotalValue = async () => {
    const res = await axios.get("http://localhost:5001/total-value");
    setTotalValue(res.data.total);
  };

  const fetchCategory = async () => {
    const res = await axios.get("http://localhost:5001/category-distribution");
    setCategoryData(res.data);
  };

  const fetchTopItems = async () => {
    const res = await axios.get("http://localhost:5001/top-items");
    setTopItems(res.data);
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <span className="app-header-icon">📦</span>
        <h1>Inventory Dashboard</h1>
        <span className="app-header-sub">Inventory Management</span>
      </header>

      <main className="app-body">

        {/* Upload */}
        <div className="card">
          <p className="card-title">Upload Inventory</p>
          <div className="upload-area">
            <label className="file-label">
              <span>📁</span>
              <span>{file ? "Change file" : "Choose CSV file"}</span>
              <input
                type="file"
                onChange={(e) => setFile(e.target.files[0])}
              />
            </label>
            {file && <span className="file-name">{file.name}</span>}
            <button
              className="btn btn-primary"
              onClick={handleUpload}
              disabled={!file || loading}
            >
              {loading ? "Uploading…" : "Upload"}
            </button>
          </div>
        </div>

        {/* Analytics actions */}
        <div className="card">
          <p className="card-title">Analytics</p>
          {lowStock.length > 0 && (
            <p className="low-stock-count">
              ⚠️ {lowStock.length} low stock item{lowStock.length !== 1 ? "s" : ""}
            </p>
          )}
          <div className="action-row">
            <button className="btn btn-ghost" onClick={fetchLowStock}>
              ⚠️ Low Stock
            </button>
            <button className="btn btn-ghost" onClick={fetchTotalValue}>
              💰 Total Value
            </button>
            <button className="btn btn-ghost" onClick={fetchCategory}>
              📊 Category Distribution
            </button>
            <button className="btn btn-ghost" onClick={fetchValueData}>
              📈 Value per Item
            </button>
            <button className="btn btn-ghost" onClick={fetchTopItems}>
              🏆 Top Items
            </button>
          </div>
        </div>

        {/* Total Value stat */}
        {totalValue > 0 && (
          <div className="card">
            <p className="card-title">Total Inventory Value</p>
            <p className="stat-value">₹{totalValue.toLocaleString("en-IN")}</p>
            <p className="stat-label">Across all items in stock</p>
          </div>
        )}

        {/* Search */}
        <div className="card">
          <p className="card-title">Search Item</p>
          <div className="search-row">
            <input
              className="input-text"
              type="text"
              placeholder="Enter item name…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            />
            <button className="btn btn-primary" onClick={handleSearch}>
              Search
            </button>
          </div>
          {searchResults.length > 0 ? (
            <ul className="item-list">
              {searchResults.map((item, i) => (
                <li className="item-row" key={i}>
                  <span className="item-name">{item.name}</span>
                  <div className="item-meta">
                    <span className="badge badge-muted">Qty {item.quantity}</span>
                    <span className="item-price">₹{item.price}</span>
                  </div>
                </li>
              ))}
            </ul>
          ) : searchResults.length === 0 && searchQuery && (
            <p className="empty-state">No items found for "{searchQuery}"</p>
          )}
        </div>

        {/* Low Stock */}
        {lowStock.length > 0 && (
          <div className="card">
            <p className="card-title">Low Stock Items</p>
            <ul className="item-list">
              {lowStock.map((item, i) => (
                <li className="item-row" key={i}>
                  <span className="item-name">{item.name}</span>
                  <span className="badge badge-danger">Qty {item.quantity}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Category Distribution — Bar + Pie side by side */}
        {categoryData.length > 0 && (
          <div className="card">
            <p className="card-title">Category Distribution</p>
            <div className="chart-grid">

              <div className="chart-wrapper">
                <p className="chart-sub-label">By Quantity (Bar)</p>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart
                    data={categoryData}
                    margin={{ top: 4, right: 8, left: -16, bottom: 4 }}
                  >
                    <XAxis
                      dataKey="_id"
                      tick={{ fontSize: 12, fill: "var(--color-text-muted)" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 12, fill: "var(--color-text-muted)" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--color-primary-subtle)" }} />
                    <Bar dataKey="totalQuantity" radius={[4, 4, 0, 0]}>
                      {categoryData.map((_, index) => (
                        <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="chart-wrapper">
                <p className="chart-sub-label">By Quantity (Pie)</p>
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="totalQuantity"
                      nameKey="_id"
                      outerRadius={90}
                      paddingAngle={3}
                    >
                      {categoryData.map((_, index) => (
                        <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend
                      iconType="circle"
                      iconSize={8}
                      wrapperStyle={{ fontSize: "12px", color: "var(--color-text-muted)" }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

            </div>
          </div>
        )}

        {/* Value per Item */}
        {valueData.length > 0 && (
          <div className="card">
            <p className="card-title">Value per Item</p>
            <div className="chart-wrapper">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart
                  data={valueData}
                  margin={{ top: 4, right: 8, left: -16, bottom: 4 }}
                >
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 12, fill: "var(--color-text-muted)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: "var(--color-text-muted)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--color-primary-subtle)" }} />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {valueData.map((_, index) => (
                      <Cell key={index} fill="#06b6d4" />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Top Items */}
        {topItems.length > 0 && (
          <div className="card">
            <p className="card-title">Top Items by Price</p>
            <div className="chart-wrapper">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart
                  data={topItems}
                  margin={{ top: 4, right: 8, left: -16, bottom: 4 }}
                >
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 12, fill: "var(--color-text-muted)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: "var(--color-text-muted)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--color-primary-subtle)" }} />
                  <Bar dataKey="price" radius={[4, 4, 0, 0]}>
                    {topItems.map((_, index) => (
                      <Cell key={index} fill="#10b981" />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}

const tooltipStyle = {
  background: "var(--color-surface)",
  border: "1px solid var(--color-border)",
  borderRadius: "var(--radius-md)",
  fontSize: "13px",
  boxShadow: "var(--shadow-md)",
};

export default App;

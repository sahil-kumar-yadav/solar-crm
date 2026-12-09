"use client";

import { FormEvent, useEffect, useState } from "react";

type Lead = {
  id: string;
  name: string;
  email: string;
  phone: string;
  score: "hot" | "warm" | "cold";
  status: string;
  monthlyBill: number;
  territory: string | null;
  nextAction: string | null;
  createdAt: string;
};

type Overview = {
  counts: Record<string, number>;
  leads: Lead[];
  proposals: Array<{
    id: string;
    proposalNumber: string;
    systemSizeKw: number;
    cashPrice: number;
    status: string;
    lead: { name: string };
  }>;
  activities: Array<{
    id: string;
    type: string;
    notes: string | null;
    createdAt: string;
    lead: { name: string };
  }>;
  utilities: Array<Record<string, unknown>>;
  territories: Array<Record<string, unknown>>;
  financing: Array<Record<string, unknown>>;
  incentives: Array<Record<string, unknown>>;
  ahjs: Array<Record<string, unknown>>;
  products: Array<{
    id: string;
    name: string;
    sku: string;
    category: string;
    description: string;
    price: number;
    stock: number;
    unit: string;
    active: boolean;
  }>;
  orders: Array<{
    id: string;
    orderNumber: string;
    quantity: number;
    unitPrice: number;
    totalAmount: number;
    customerName: string;
    customerEmail: string;
    status: string;
    createdAt: string;
    product: { name: string; sku: string; category: string };
  }>;
};

const initialForm = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  address: "",
  zipCode: "",
  state: "",
  monthlyElectricBill: "",
  propertyType: "residential",
  homeOwner: true,
  financing: "unknown",
  roofType: "asphalt",
  creditRange: "",
  utilityId: "",
  notes: "",
};

const initialOrder = {
  productId: "",
  quantity: "1",
  customerName: "",
  customerEmail: "",
  customerPhone: "",
  shippingAddress: "",
  state: "",
  zipCode: "",
  notes: "",
};

const navItems = [
  ["Overview", "overview"],
  ["Leads", "leads"],
  ["Proposals", "proposals"],
  ["Sell", "sell"],
  ["Activities", "activities"],
  ["Data tables", "data"],
] as const;

function formatMoney(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

export default function Home() {
  const [activeView, setActiveView] = useState("overview");
  const [overview, setOverview] = useState<Overview | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showLeadForm, setShowLeadForm] = useState(false);
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [formData, setFormData] = useState(initialForm);
  const [orderData, setOrderData] = useState(initialOrder);
  const [error, setError] = useState("");

  async function loadOverview() {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/overview");
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to load admin data");
      setOverview(data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Failed to load admin data");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOverview();
  }, []);

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) {
    const target = event.target;
    setFormData((current) => ({
      ...current,
      [target.name]:
        target instanceof HTMLInputElement && target.type === "checkbox"
          ? target.checked
          : target.value,
    }));
  }

  async function createLead(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          monthlyElectricBill: Number(formData.monthlyElectricBill),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to create lead");
      setFormData(initialForm);
      setShowLeadForm(false);
      await loadOverview();
      setActiveView("leads");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Failed to create lead");
    } finally {
      setSaving(false);
    }
  }

  function openOrder(productId?: string) {
      setOrderData((current) => ({
        ...current,
        productId: productId || current.productId,
      }));
      setShowOrderForm(true);
  }

  async function createOrder(event: FormEvent<HTMLFormElement>) {
      event.preventDefault();
      setSaving(true);
      setError("");
      try {
        const response = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...orderData,
            quantity: Number(orderData.quantity),
          }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Failed to create order");
        setOrderData(initialOrder);
        setShowOrderForm(false);
        await loadOverview();
        setActiveView("sell");
      } catch (submitError) {
        setError(submitError instanceof Error ? submitError.message : "Failed to create order");
      } finally {
        setSaving(false);
      }
  }

  if (loading && !overview) {
    return <div className="loading-state">Loading admin workspace...</div>;
  }

  const counts = overview?.counts ?? {};

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">S</div>
          <div>
            <strong>SolarCRM</strong>
            <span>Admin workspace</span>
          </div>
        </div>
        <nav className="nav-list" aria-label="Admin navigation">
          {navItems.map(([label, id]) => (
            <button
              key={id}
              className={activeView === id ? "nav-item active" : "nav-item"}
              onClick={() => setActiveView(id)}
              type="button"
            >
              {label}
            </button>
          ))}
        </nav>
        <div className="admin-profile">
          <div className="avatar">A</div>
          <div>
            <strong>Administrator</strong>
            <span>Full access</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="eyebrow">Workspace</p>
            <h1>{navItems.find((item) => item[1] === activeView)?.[0]}</h1>
          </div>
          <button
            className="primary-button"
            type="button"
            onClick={() => activeView === "sell" ? openOrder() : setShowLeadForm(true)}
          >
            {activeView === "sell" ? "Create order" : "Add lead"}
          </button>
        </header>

        {error && (
          <div className="error-banner" role="alert">
            {error}
            <button type="button" onClick={() => setError("")}>Dismiss</button>
          </div>
        )}

        {activeView === "overview" && (
          <>
            <section className="stats-grid" aria-label="CRM summary">
              <article className="stat-card"><span>Total leads</span><strong>{counts.leads ?? 0}</strong></article>
              <article className="stat-card"><span>Hot leads</span><strong>{counts.hotLeads ?? 0}</strong></article>
              <article className="stat-card"><span>Proposals</span><strong>{counts.proposals ?? 0}</strong></article>
              <article className="stat-card"><span>Activities</span><strong>{counts.activities ?? 0}</strong></article>
              <article className="stat-card"><span>Product orders</span><strong>{overview?.orders.length ?? 0}</strong></article>
            </section>
            <section className="panel">
              <div className="panel-header">
                <div><p className="eyebrow">Pipeline</p><h2>Recent leads</h2></div>
                <button className="text-button" type="button" onClick={() => setActiveView("leads")}>View all</button>
              </div>
              <LeadTable leads={overview?.leads.slice(0, 8) ?? []} />
            </section>
          </>
        )}

        {activeView === "leads" && (
          <section className="panel">
            <div className="panel-header">
              <div><p className="eyebrow">CRM</p><h2>All leads</h2></div>
              <span className="count-badge">{overview?.leads.length ?? 0} records</span>
            </div>
            <LeadTable leads={overview?.leads ?? []} />
          </section>
        )}

        {activeView === "proposals" && (
          <section className="panel">
            <div className="panel-header"><div><p className="eyebrow">Sales</p><h2>Proposals</h2></div></div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Proposal</th><th>Lead</th><th>System</th><th>Cash price</th><th>Status</th></tr></thead>
                <tbody>
                  {overview?.proposals.map((proposal) => (
                    <tr key={proposal.id}>
                      <td className="strong-cell">{proposal.proposalNumber}</td>
                      <td>{proposal.lead.name}</td>
                      <td>{proposal.systemSizeKw} kW</td>
                      <td>{formatMoney(proposal.cashPrice)}</td>
                      <td><span className="status-neutral">{proposal.status}</span></td>
                    </tr>
                  ))}
                  {!overview?.proposals.length && <tr><td colSpan={5} className="empty-cell">No proposals created yet.</td></tr>}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeView === "sell" && (
          <>
            <section className="product-section">
              <div className="section-heading">
                <div><p className="eyebrow">Catalog</p><h2>Solar products</h2></div>
                <span className="count-badge">{overview?.products.length ?? 0} products</span>
              </div>
              <div className="product-grid">
                {overview?.products.map((product) => (
                  <article className="product-card" key={product.id}>
                    <div className="product-card-top">
                      <span>{product.category}</span>
                      <small>{product.sku}</small>
                    </div>
                    <h3>{product.name}</h3>
                    <p>{product.description}</p>
                    <div className="product-card-footer">
                      <div>
                        <strong>{formatMoney(product.price)}</strong>
                        <small>{product.stock} in stock / {product.unit}</small>
                      </div>
                      <button
                        className="secondary-button"
                        type="button"
                        disabled={!product.active || product.stock === 0}
                        onClick={() => openOrder(product.id)}
                      >
                        {product.stock === 0 ? "Out of stock" : "Order"}
                      </button>
                    </div>
                  </article>
                ))}
                {!overview?.products.length && (
                  <div className="empty-state panel">No products in the catalog.</div>
                )}
              </div>
            </section>

            <section className="panel">
              <div className="panel-header">
                <div><p className="eyebrow">Sales</p><h2>Product orders</h2></div>
                <span className="count-badge">{overview?.orders.length ?? 0} orders</span>
              </div>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Order</th><th>Customer</th><th>Product</th><th>Quantity</th><th>Total</th><th>Status</th><th>Created</th></tr></thead>
                  <tbody>
                    {overview?.orders.map((order) => (
                      <tr key={order.id}>
                        <td className="strong-cell">{order.orderNumber}</td>
                        <td><div className="contact-cell"><span>{order.customerName}</span><small>{order.customerEmail}</small></div></td>
                        <td>{order.product.name}</td>
                        <td>{order.quantity}</td>
                        <td>{formatMoney(order.totalAmount)}</td>
                        <td><span className="status-neutral">{order.status}</span></td>
                        <td>{formatDate(order.createdAt)}</td>
                      </tr>
                    ))}
                    {!overview?.orders.length && <tr><td colSpan={7} className="empty-cell">No product orders yet.</td></tr>}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        {activeView === "activities" && (
          <section className="panel">
            <div className="panel-header"><div><p className="eyebrow">Timeline</p><h2>Recent activity</h2></div></div>
            <div className="activity-list">
              {overview?.activities.map((activity) => (
                <article key={activity.id} className="activity-item">
                  <div className="activity-dot" />
                  <div><strong>{activity.lead.name}</strong><p>{activity.notes || activity.type}</p></div>
                  <time>{formatDate(activity.createdAt)}</time>
                </article>
              ))}
              {!overview?.activities.length && <div className="empty-state">No activity recorded.</div>}
            </div>
          </section>
        )}

        {activeView === "data" && (
          <DataTables overview={overview} />
        )}
      </main>

      {showLeadForm && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setShowLeadForm(false)}>
          <section className="lead-modal" role="dialog" aria-modal="true" aria-labelledby="lead-title" onMouseDown={(event) => event.stopPropagation()}>
            <div className="panel-header">
              <div><p className="eyebrow">New record</p><h2 id="lead-title">Add lead</h2></div>
              <button className="icon-button" type="button" onClick={() => setShowLeadForm(false)} aria-label="Close">×</button>
            </div>
            <form className="lead-form" onSubmit={createLead}>
              <div className="form-grid">
                <label>First name<input name="firstName" value={formData.firstName} onChange={handleChange} required /></label>
                <label>Last name<input name="lastName" value={formData.lastName} onChange={handleChange} required /></label>
                <label>Email<input type="email" name="email" value={formData.email} onChange={handleChange} required /></label>
                <label>Phone<input name="phone" value={formData.phone} onChange={handleChange} required /></label>
                <label className="span-two">Address<input name="address" value={formData.address} onChange={handleChange} required /></label>
                <label>ZIP code<input name="zipCode" value={formData.zipCode} onChange={handleChange} required /></label>
                <label>State<select name="state" value={formData.state} onChange={handleChange} required><option value="">Select state</option><option>CA</option><option>TX</option><option>FL</option><option>NY</option></select></label>
                <label>Monthly bill ($)<input type="number" name="monthlyElectricBill" value={formData.monthlyElectricBill} onChange={handleChange} required /></label>
                <label>Utility<select name="utilityId" value={formData.utilityId} onChange={handleChange} required><option value="">Select utility</option>{overview?.utilities.map((utility) => <option key={String(utility.id)} value={String(utility.id)}>{String(utility.name)}</option>)}</select></label>
                <label>Property type<select name="propertyType" value={formData.propertyType} onChange={handleChange}><option value="residential">Residential</option><option value="commercial">Commercial</option><option value="non-profit">Non-profit</option></select></label>
                <label>Roof type<select name="roofType" value={formData.roofType} onChange={handleChange}><option value="asphalt">Asphalt</option><option value="metal">Metal</option><option value="tile">Tile</option><option value="flat">Flat</option></select></label>
                <label>Financing<select name="financing" value={formData.financing} onChange={handleChange}><option value="unknown">Unknown</option><option value="cash">Cash</option><option value="loan">Loan</option><option value="lease">Lease</option></select></label>
                <label>Credit range<select name="creditRange" value={formData.creditRange} onChange={handleChange}><option value="">Not specified</option><option value="excellent">Excellent</option><option value="good">Good</option><option value="fair">Fair</option><option value="poor">Poor</option></select></label>
                <label className="checkbox-label"><input type="checkbox" name="homeOwner" checked={formData.homeOwner} onChange={handleChange} /> Homeowner</label>
                <label className="span-two">Notes<textarea name="notes" value={formData.notes} onChange={handleChange} rows={3} /></label>
              </div>
              <div className="form-actions">
                <button className="secondary-button" type="button" onClick={() => setShowLeadForm(false)}>Cancel</button>
                <button className="primary-button" type="submit" disabled={saving}>{saving ? "Saving..." : "Create lead"}</button>
              </div>
            </form>
          </section>
        </div>
      )}

      {showOrderForm && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setShowOrderForm(false)}>
          <section className="lead-modal" role="dialog" aria-modal="true" aria-labelledby="order-title" onMouseDown={(event) => event.stopPropagation()}>
            <div className="panel-header">
              <div><p className="eyebrow">New sale</p><h2 id="order-title">Create product order</h2></div>
              <button className="icon-button" type="button" onClick={() => setShowOrderForm(false)} aria-label="Close">×</button>
            </div>
            <form className="lead-form" onSubmit={createOrder}>
              <div className="form-grid">
                <label className="span-two">Product
                  <select
                    name="productId"
                    value={orderData.productId}
                    onChange={(event) => setOrderData((current) => ({ ...current, productId: event.target.value }))}
                    required
                  >
                    <option value="">Select product</option>
                    {overview?.products.filter((product) => product.active && product.stock > 0).map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name} - {formatMoney(product.price)}
                      </option>
                    ))}
                  </select>
                </label>
                <label>Quantity
                  <input
                    type="number"
                    min="1"
                    name="quantity"
                    value={orderData.quantity}
                    onChange={(event) => setOrderData((current) => ({ ...current, quantity: event.target.value }))}
                    required
                  />
                </label>
                <label>Customer name
                  <input name="customerName" value={orderData.customerName} onChange={(event) => setOrderData((current) => ({ ...current, customerName: event.target.value }))} required />
                </label>
                <label>Email
                  <input type="email" name="customerEmail" value={orderData.customerEmail} onChange={(event) => setOrderData((current) => ({ ...current, customerEmail: event.target.value }))} required />
                </label>
                <label>Phone
                  <input name="customerPhone" value={orderData.customerPhone} onChange={(event) => setOrderData((current) => ({ ...current, customerPhone: event.target.value }))} required />
                </label>
                <label className="span-two">Shipping address
                  <input name="shippingAddress" value={orderData.shippingAddress} onChange={(event) => setOrderData((current) => ({ ...current, shippingAddress: event.target.value }))} required />
                </label>
                <label>State
                  <select name="state" value={orderData.state} onChange={(event) => setOrderData((current) => ({ ...current, state: event.target.value }))} required>
                    <option value="">Select state</option><option>CA</option><option>TX</option><option>FL</option><option>NY</option>
                  </select>
                </label>
                <label>ZIP code
                  <input name="zipCode" value={orderData.zipCode} onChange={(event) => setOrderData((current) => ({ ...current, zipCode: event.target.value }))} required />
                </label>
                <label className="span-two">Order notes
                  <textarea name="notes" rows={3} value={orderData.notes} onChange={(event) => setOrderData((current) => ({ ...current, notes: event.target.value }))} />
                </label>
              </div>
              <div className="form-actions">
                <button className="secondary-button" type="button" onClick={() => setShowOrderForm(false)}>Cancel</button>
                <button className="primary-button" type="submit" disabled={saving}>{saving ? "Creating..." : "Create order"}</button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

function LeadTable({ leads }: { leads: Lead[] }) {
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>Lead</th><th>Contact</th><th>Score</th><th>Status</th><th>Monthly bill</th><th>Territory</th><th>Created</th></tr></thead>
        <tbody>
          {leads.map((lead) => (
            <tr key={lead.id}>
              <td><div className="lead-name"><span>{lead.name.split(" ").map((part) => part[0]).join("").slice(0, 2)}</span><strong>{lead.name}</strong></div></td>
              <td><div className="contact-cell"><span>{lead.email}</span><small>{lead.phone}</small></div></td>
              <td><span className={`score-badge ${lead.score}`}>{lead.score}</span></td>
              <td><span className="status-neutral">{lead.status}</span></td>
              <td>{formatMoney(lead.monthlyBill)}</td>
              <td>{lead.territory || "Unassigned"}</td>
              <td>{formatDate(lead.createdAt)}</td>
            </tr>
          ))}
          {!leads.length && <tr><td colSpan={7} className="empty-cell">No leads found.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

function DataTables({ overview }: { overview: Overview | null }) {
  const tables = [
    ["Products", overview?.products ?? [], ["name", "sku", "category", "price", "stock", "active"]],
    ["Utilities", overview?.utilities ?? [], ["name", "state", "zipCode", "baseRatePerKwh", "netMeteringAvailable"]],
    ["Territories", overview?.territories ?? [], ["name", "state", "zipCodes", "salesRepId"]],
    ["Financing", overview?.financing ?? [], ["lenderName", "programName", "state", "interestRate", "loanTermYears"]],
    ["Incentives", overview?.incentives ?? [], ["name", "type", "state", "incentiveAmount", "isPercentage"]],
    ["AHJs", overview?.ahjs ?? [], ["countyName", "state", "city", "avgPermitDays", "permitCostBaseline"]],
  ] as const;

  return (
    <div className="data-grid">
      {tables.map(([title, rows, columns]) => (
        <section className="panel" key={title}>
          <div className="panel-header"><div><p className="eyebrow">Reference data</p><h2>{title}</h2></div><span className="count-badge">{rows.length}</span></div>
          <div className="table-wrap">
            <table>
              <thead><tr>{columns.map((column) => <th key={column}>{column.replace(/([A-Z])/g, " $1")}</th>)}</tr></thead>
              <tbody>{rows.map((row, index) => <tr key={String((row as Record<string, unknown>).id ?? index)}>{columns.map((column) => <td key={column}>{String((row as Record<string, unknown>)[column] ?? "-")}</td>)}</tr>)}</tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  );
}

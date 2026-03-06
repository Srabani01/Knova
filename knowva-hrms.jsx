import { useState, useEffect, useCallback } from "react";

// ============================================================
// KNOWVA HRMS — Light Theme, High-Visibility Redesign
// ============================================================

// ---- UTILITIES ----
const generateId = (prefix = "ID") =>
  `${prefix}${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 100)}`;

const generateEmpId = (company) => {
  const count = (company?.employeeCount || 0) + 101;
  return `EMP${count}`;
};

const generatePassword = () => {
  const specials = ["@", "#", "$", "!"];
  const s = specials[Math.floor(Math.random() * specials.length)];
  const num = Math.floor(Math.random() * 900) + 100;
  return `Knowva${s}${num}`;
};

const hashPassword = (p) => btoa(p + "_knowva");
const checkPassword = (input, hashed) => btoa(input + "_knowva") === hashed;

const validatePassword = (p) => {
  if (p.length < 8) return "Minimum 8 characters required";
  if (!/[A-Z]/.test(p)) return "Must include an uppercase letter";
  if (!/[a-z]/.test(p)) return "Must include a lowercase letter";
  if (!/[0-9]/.test(p)) return "Must include a number";
  if (!/[^A-Za-z0-9]/.test(p)) return "Must include a special character";
  return null;
};

const getDaysRemaining = (deadline) => {
  const diff = Math.ceil((new Date(deadline) - new Date()) / (1000 * 60 * 60 * 24));
  return diff;
};

const formatDate = (d) => {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

// ---- STORAGE ----
const STORAGE_KEY = "knowva_v2";
const loadData = () => {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {
      companies: [], users: [], tasks: [], sops: [],
      leaveRequests: [], resignationRequests: [], exitClearance: [],
      currentUser: null, currentCompany: null,
    };
  } catch { return { companies: [], users: [], tasks: [], sops: [], leaveRequests: [], resignationRequests: [], exitClearance: [], currentUser: null, currentCompany: null }; }
};
const saveData = (d) => { try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(d)); } catch {} };

// ============================================================
// DESIGN TOKENS — Bright Light Theme
// ============================================================
const C = {
  // Brand
  indigo: "#4F46E5",
  indigoLight: "#EEF2FF",
  indigoDark: "#3730A3",
  // Backgrounds
  pageBg: "#F1F5F9",
  cardBg: "#FFFFFF",
  sidebarBg: "#FFFFFF",
  // Text — strong contrast
  textPrimary: "#0F172A",
  textSecondary: "#475569",
  textMuted: "#94A3B8",
  // Borders
  border: "#E2E8F0",
  borderHover: "#CBD5E1",
  // Status
  green: "#059669",
  greenBg: "#ECFDF5",
  greenText: "#065F46",
  yellow: "#D97706",
  yellowBg: "#FFFBEB",
  yellowText: "#92400E",
  red: "#DC2626",
  redBg: "#FEF2F2",
  redText: "#991B1B",
  blue: "#2563EB",
  blueBg: "#EFF6FF",
  blueText: "#1E40AF",
  purple: "#7C3AED",
  purpleBg: "#F5F3FF",
  purpleText: "#4C1D95",
  // Sidebar accent
  sidebarActive: "#EEF2FF",
  sidebarActiveText: "#4F46E5",
};

// ============================================================
// SVG ICONS
// ============================================================
const Icon = ({ name, size = 18, color = "currentColor", className = "" }) => {
  const paths = {
    dashboard: "M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z",
    employees: "M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z",
    tasks: "M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z",
    sop: "M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zM6 20V4h7v5h5v11H6z",
    exit: "M10.09 15.59L11.5 17l5-5-5-5-1.41 1.41L12.67 11H3v2h9.67l-2.58 2.59zM19 3H5c-1.11 0-2 .9-2 2v4h2V5h14v14H5v-4H3v4c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z",
    succession: "M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z",
    analytics: "M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z",
    leave: "M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2zm3 18H5V8h14v11z",
    settings: "M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z",
    logout: "M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z",
    add: "M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z",
    check: "M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z",
    close: "M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z",
    download: "M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z",
    upload: "M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z",
    eye: "M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z",
    star: "M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z",
    info: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z",
    transfer: "M6.99 11L3 15l3.99 4v-3H14v-2H6.99v-3zM21 9l-3.99-4v3H10v2h7.01v3L21 9z",
    user: "M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z",
    warning: "M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z",
    menu: "M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z",
    chevron: "M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z",
    resignation: "M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z",
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color} className={className}>
      <path d={paths[name] || paths.info} />
    </svg>
  );
};

// ============================================================
// COMPONENTS
// ============================================================

const Btn = ({ children, onClick, variant = "primary", size = "md", disabled, icon, full, className = "" }) => {
  const base = "inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-150 cursor-pointer select-none";
  const sizes = { sm: "px-3 py-1.5 text-xs", md: "px-4 py-2.5 text-sm", lg: "px-6 py-3 text-base" };
  const variants = {
    primary:   "bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shadow-indigo-200",
    secondary: "bg-white hover:bg-slate-50 text-slate-700 border-2 border-slate-200 hover:border-slate-300",
    success:   "bg-emerald-600 hover:bg-emerald-700 text-white",
    danger:    "bg-red-600 hover:bg-red-700 text-white",
    warning:   "bg-amber-500 hover:bg-amber-600 text-white",
    outline:   "border-2 border-indigo-600 text-indigo-600 hover:bg-indigo-50",
    ghost:     "text-slate-600 hover:bg-slate-100",
    light:     "bg-indigo-50 hover:bg-indigo-100 text-indigo-700",
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${sizes[size]} ${variants[variant]} ${full ? "w-full" : ""} ${disabled ? "opacity-40 cursor-not-allowed" : ""} ${className}`}
    >
      {icon && <Icon name={icon} size={size === "sm" ? 13 : 15} />}
      {children}
    </button>
  );
};

const Badge = ({ children, color = "slate" }) => {
  const colors = {
    slate:   "bg-slate-100 text-slate-700",
    indigo:  "bg-indigo-100 text-indigo-700",
    green:   "bg-emerald-100 text-emerald-700",
    yellow:  "bg-amber-100 text-amber-700",
    red:     "bg-red-100 text-red-700",
    blue:    "bg-blue-100 text-blue-700",
    purple:  "bg-purple-100 text-purple-700",
  };
  return <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${colors[color]}`}>{children}</span>;
};

const Card = ({ children, className = "", onClick, noPad }) => (
  <div
    onClick={onClick}
    className={`bg-white rounded-2xl border border-slate-200 shadow-sm ${noPad ? "" : ""} ${onClick ? "cursor-pointer hover:shadow-md transition-shadow" : ""} ${className}`}
  >
    {children}
  </div>
);

const Field = ({ label, value, onChange, type = "text", placeholder, required, error, hint, disabled, className = "" }) => (
  <div className={`flex flex-col gap-1.5 ${className}`}>
    {label && (
      <label className="text-sm font-semibold text-slate-700">
        {label}{required && <span className="text-red-500 ml-1">*</span>}
      </label>
    )}
    <input
      type={type}
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      disabled={disabled}
      className={`px-4 py-2.5 rounded-xl border-2 text-sm text-slate-800 placeholder-slate-400 outline-none transition-all
        ${error ? "border-red-400 bg-red-50 focus:border-red-500" : "border-slate-200 bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"}
        ${disabled ? "bg-slate-50 text-slate-400 cursor-not-allowed" : ""}`}
    />
    {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
    {hint && !error && <p className="text-xs text-slate-500">{hint}</p>}
  </div>
);

const Dropdown = ({ label, value, onChange, options, required, error, placeholder = "Select…" }) => (
  <div className="flex flex-col gap-1.5">
    {label && (
      <label className="text-sm font-semibold text-slate-700">
        {label}{required && <span className="text-red-500 ml-1">*</span>}
      </label>
    )}
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      className={`px-4 py-2.5 rounded-xl border-2 text-sm text-slate-800 bg-white outline-none transition-all
        ${error ? "border-red-400" : "border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"}`}
    >
      <option value="">{placeholder}</option>
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
    {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
  </div>
);

const TextArea = ({ label, value, onChange, placeholder, rows = 3, required }) => (
  <div className="flex flex-col gap-1.5">
    {label && (
      <label className="text-sm font-semibold text-slate-700">
        {label}{required && <span className="text-red-500 ml-1">*</span>}
      </label>
    )}
    <textarea
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      className="px-4 py-2.5 rounded-xl border-2 border-slate-200 bg-white text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 transition-all resize-none"
    />
  </div>
);

const Dialog = ({ title, children, onClose, size = "md" }) => {
  const sizes = { sm: "max-w-md", md: "max-w-xl", lg: "max-w-2xl", xl: "max-w-4xl" };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(15,23,42,0.5)" }}>
      <div className={`bg-white rounded-2xl shadow-2xl w-full ${sizes[size]} max-h-[90vh] overflow-y-auto`}>
        <div className="flex items-center justify-between px-6 py-4 border-b-2 border-slate-100">
          <h3 className="text-lg font-bold text-slate-800">{title}</h3>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 transition-colors">
            <Icon name="close" size={18} color="#475569" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};

const Stat = ({ label, value, icon, iconBg, iconColor, sub }) => (
  <Card className="p-5">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm font-semibold text-slate-500 mb-1">{label}</p>
        <p className="text-3xl font-black text-slate-800">{value}</p>
        {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
      </div>
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${iconBg}`}>
        <Icon name={icon} size={22} color={iconColor} />
      </div>
    </div>
  </Card>
);

const Empty = ({ icon, title, desc, action }) => (
  <div className="flex flex-col items-center justify-center py-16 text-center px-4">
    <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center mb-4">
      <Icon name={icon} size={28} color="#4F46E5" />
    </div>
    <h3 className="text-base font-bold text-slate-700 mb-1">{title}</h3>
    <p className="text-sm text-slate-500 mb-5 max-w-xs">{desc}</p>
    {action}
  </div>
);

const FileBtn = ({ onFile, label = "Upload File", accept = "*" }) => {
  const pick = () => {
    const inp = document.createElement("input");
    inp.type = "file"; inp.accept = accept;
    inp.onchange = e => {
      const f = e.target.files[0];
      if (f) onFile({ name: f.name, url: URL.createObjectURL(f), size: f.size, type: f.type });
    };
    inp.click();
  };
  return (
    <button onClick={pick}
      className="flex items-center gap-2 px-4 py-2.5 border-2 border-dashed border-slate-300 rounded-xl text-sm font-semibold text-slate-600 hover:border-indigo-500 hover:text-indigo-600 hover:bg-indigo-50 transition-all">
      <Icon name="upload" size={15} />
      {label}
    </button>
  );
};

const Toast = ({ type, msg, onClose }) => {
  const styles = {
    success: "bg-emerald-50 border-emerald-400 text-emerald-800",
    error:   "bg-red-50 border-red-400 text-red-800",
    info:    "bg-indigo-50 border-indigo-400 text-indigo-800",
    warning: "bg-amber-50 border-amber-400 text-amber-800",
  };
  return (
    <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 mb-4 ${styles[type]}`}>
      <Icon name={type === "success" ? "check" : type === "error" ? "close" : "info"} size={16} />
      <p className="text-sm font-semibold flex-1">{msg}</p>
      {onClose && <button onClick={onClose}><Icon name="close" size={14} /></button>}
    </div>
  );
};

// ============================================================
// LOGIN PAGE
// ============================================================
const LoginPage = ({ onLogin, onGoRegister }) => {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = () => {
    setErr("");
    if (!email || !pass) { setErr("Please fill in all fields."); return; }
    setBusy(true);
    setTimeout(() => {
      setBusy(false);
      const r = onLogin(email, pass);
      if (!r.success) setErr(r.message);
    }, 500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-200">
              <span className="text-white font-black text-xl">K</span>
            </div>
            <span className="text-3xl font-black text-slate-800">Knowva</span>
          </div>
          <p className="text-sm text-slate-500 font-medium">Knowledge Retention · HR Intelligence</p>
        </div>

        <Card className="p-8">
          <h2 className="text-2xl font-black text-slate-800 mb-1">Sign In</h2>
          <p className="text-sm text-slate-500 mb-6">Access your workspace</p>

          {err && <Toast type="error" msg={err} onClose={() => setErr("")} />}

          <div className="space-y-4">
            <Field label="Email or Employee ID" value={email} onChange={setEmail} placeholder="admin@company.com or EMP102" required />
            <Field label="Password" value={pass} onChange={setPass} type="password" placeholder="Enter your password" required />
          </div>

          <Btn onClick={submit} disabled={busy} full className="mt-6 py-3 text-base">
            {busy ? "Signing in…" : "Sign In →"}
          </Btn>

          <p className="text-center text-sm text-slate-500 mt-5">
            New company?{" "}
            <button onClick={onGoRegister} className="text-indigo-600 font-bold hover:underline">Register here</button>
          </p>
        </Card>

        <p className="text-center text-xs text-slate-400 mt-4">
          © 2025 Knowva · Secure Multi-Tenant HRMS
        </p>
      </div>
    </div>
  );
};

// ============================================================
// REGISTER PAGE
// ============================================================
const RegisterPage = ({ onRegister, onGoLogin }) => {
  const [f, setF] = useState({ companyName: "", adminName: "", adminEmail: "", phone: "", password: "", confirm: "" });
  const [errs, setErrs] = useState({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const set = k => v => setF(p => ({ ...p, [k]: v }));

  const validate = () => {
    const e = {};
    if (!f.companyName.trim()) e.companyName = "Company name required";
    if (!f.adminName.trim()) e.adminName = "Admin name required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.adminEmail)) e.adminEmail = "Valid email required";
    if (!/^\d{10}$/.test(f.phone)) e.phone = "10-digit phone required";
    const pe = validatePassword(f.password);
    if (pe) e.password = pe;
    if (f.password !== f.confirm) e.confirm = "Passwords do not match";
    return e;
  };

  const submit = () => {
    const e = validate();
    setErrs(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    setTimeout(() => { setBusy(false); onRegister(f); setDone(true); }, 700);
  };

  if (done) return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-slate-50 flex items-center justify-center p-4">
      <Card className="p-10 max-w-md w-full text-center">
        <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
          <Icon name="check" size={28} color="#059669" />
        </div>
        <h2 className="text-2xl font-black text-slate-800 mb-2">Company Registered!</h2>
        <p className="text-sm text-slate-500 mb-6">Your workspace is ready. Sign in with your admin credentials.</p>
        <Btn full onClick={onGoLogin} className="py-3 text-base">Go to Sign In →</Btn>
      </Card>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-200">
              <span className="text-white font-black text-xl">K</span>
            </div>
            <span className="text-3xl font-black text-slate-800">Knowva</span>
          </div>
          <p className="text-sm text-slate-500 font-medium">Register your company workspace</p>
        </div>

        <Card className="p-8">
          <h2 className="text-xl font-black text-slate-800 mb-6">Create Company Account</h2>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Company Name" value={f.companyName} onChange={set("companyName")} placeholder="Acme Corp" required error={errs.companyName} className="col-span-2" />
            <Field label="Admin Name" value={f.adminName} onChange={set("adminName")} placeholder="John Doe" required error={errs.adminName} />
            <Field label="Phone Number" value={f.phone} onChange={set("phone")} placeholder="9876543210" required error={errs.phone} />
            <Field label="Admin Email" value={f.adminEmail} onChange={set("adminEmail")} type="email" placeholder="admin@company.com" required error={errs.adminEmail} className="col-span-2" />
            <Field label="Password" value={f.password} onChange={set("password")} type="password" placeholder="Min 8 chars" required error={errs.password} />
            <Field label="Confirm Password" value={f.confirm} onChange={set("confirm")} type="password" placeholder="Repeat password" required error={errs.confirm} />
          </div>
          <div className="mt-4 p-3 rounded-xl bg-indigo-50 border border-indigo-100">
            <p className="text-xs text-indigo-700 font-semibold">Password rules: 8+ chars · 1 uppercase · 1 lowercase · 1 number · 1 special character</p>
          </div>
          <Btn full onClick={submit} disabled={busy} className="mt-5 py-3 text-base">
            {busy ? "Creating workspace…" : "Register Company →"}
          </Btn>
          <p className="text-center text-sm text-slate-500 mt-4">
            Already registered?{" "}
            <button onClick={onGoLogin} className="text-indigo-600 font-bold hover:underline">Sign in</button>
          </p>
        </Card>
      </div>
    </div>
  );
};

// ============================================================
// LAYOUT / SIDEBAR
// ============================================================
const ADMIN_NAV = [
  { id: "dashboard",  label: "Dashboard",          icon: "dashboard"   },
  { id: "employees",  label: "Employees",           icon: "employees"   },
  { id: "tasks",      label: "Tasks",               icon: "tasks"       },
  { id: "sop",        label: "SOP Vault",           icon: "sop"         },
  { id: "leave",      label: "Leave Management",    icon: "leave"       },
  { id: "exit",       label: "Resignations",        icon: "exit"        },
  { id: "clearance",  label: "Exit Clearance",      icon: "warning"     },
  { id: "succession", label: "Succession Planning", icon: "succession"  },
  { id: "analytics",  label: "Analytics",           icon: "analytics"   },
  { id: "settings",   label: "Settings",            icon: "settings"    },
];

const EMP_NAV = [
  { id: "dashboard",   label: "Dashboard",     icon: "dashboard"   },
  { id: "tasks",       label: "My Tasks",      icon: "tasks"       },
  { id: "sop",         label: "SOP Documents", icon: "sop"         },
  { id: "leave",       label: "Leave",         icon: "leave"       },
  { id: "resignation", label: "Resignation",   icon: "resignation" },
  { id: "settings",    label: "Settings",      icon: "settings"    },
];

const Layout = ({ user, company, active, setActive, onLogout, children }) => {
  const isAdmin = user?.role === "admin";
  const nav = isAdmin ? ADMIN_NAV : EMP_NAV;

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r-2 border-slate-100 fixed top-0 left-0 h-full z-30 flex flex-col">
        {/* Logo */}
        <div className="px-5 py-5 border-b-2 border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center shadow-sm shadow-indigo-200">
              <span className="text-white font-black text-base">K</span>
            </div>
            <div>
              <p className="text-slate-800 font-black text-base leading-none">Knowva</p>
              <p className="text-slate-500 text-xs mt-0.5 truncate max-w-[120px] font-medium">{company?.name}</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 px-3 space-y-0.5 overflow-y-auto">
          {nav.map(item => (
            <button
              key={item.id}
              onClick={() => setActive(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all
                ${active === item.id
                  ? "bg-indigo-50 text-indigo-700 border border-indigo-200"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-800"}`}
            >
              <Icon name={item.icon} size={17} color={active === item.id ? "#4F46E5" : "#64748B"} />
              {item.label}
            </button>
          ))}
        </nav>

        {/* User footer */}
        <div className="px-4 py-4 border-t-2 border-slate-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-black text-sm">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-slate-800 text-sm font-bold truncate">{user?.name}</p>
              <p className="text-slate-500 text-xs font-medium">{isAdmin ? "Admin" : user?.employeeId}</p>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-red-600 hover:bg-red-50 text-xs font-bold transition-all"
          >
            <Icon name="logout" size={14} color="#DC2626" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="ml-64 flex-1 p-6">{children}</main>
    </div>
  );
};

// ============================================================
// DASHBOARD
// ============================================================
const DashboardPage = ({ data, user, company, setActive }) => {
  const cid = company.id;
  const isAdmin = user.role === "admin";
  const employees  = data.users.filter(u => u.companyId === cid && u.role !== "admin");
  const tasks      = data.tasks.filter(t => t.companyId === cid);
  const sops       = data.sops.filter(s => s.companyId === cid);
  const leaves     = data.leaveRequests.filter(l => l.companyId === cid);
  const resigns    = data.resignationRequests.filter(r => r.companyId === cid);
  const clearances = data.exitClearance.filter(e => e.companyId === cid);

  if (isAdmin) {
    const pending       = tasks.filter(t => t.status === "pending").length;
    const pendingRes    = resigns.filter(r => r.status === "pending").length;
    const pendingClear  = clearances.filter(e => e.status === "pending").length;
    const approved      = resigns.filter(r => r.status === "approved").length;
    const attrition     = (employees.length + approved) > 0 ? ((approved / (employees.length + approved)) * 100).toFixed(1) : 0;

    return (
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-black text-slate-800">Welcome back, {user.name} 👋</h1>
          <p className="text-sm text-slate-500 font-medium mt-1">{company.name} · Admin Dashboard</p>
        </div>

        <div className="grid grid-cols-5 gap-4 mb-6">
          <Stat label="Employees"        value={employees.length} icon="employees"  iconBg="bg-indigo-100"  iconColor="#4F46E5" />
          <Stat label="Pending Tasks"    value={pending}          icon="tasks"      iconBg="bg-amber-100"   iconColor="#D97706" />
          <Stat label="Resignations"     value={pendingRes}       icon="exit"       iconBg="bg-red-100"     iconColor="#DC2626" />
          <Stat label="Exit Clearances"  value={pendingClear}     icon="warning"    iconBg="bg-orange-100"  iconColor="#EA580C" />
          <Stat label="Attrition Rate"   value={`${attrition}%`}  icon="analytics"  iconBg="bg-emerald-100" iconColor="#059669" />
        </div>

        <div className="grid grid-cols-2 gap-5">
          {/* Recent Employees */}
          <Card className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-black text-slate-800">Recent Employees</h3>
              <Btn variant="light" size="sm" onClick={() => setActive("employees")}>View all</Btn>
            </div>
            {employees.length === 0
              ? <Empty icon="employees" title="No employees yet" desc="Add your first employee to get started." />
              : employees.slice(-5).reverse().map(emp => (
                <div key={emp.id} className="flex items-center gap-3 py-2.5 border-b border-slate-100 last:border-0">
                  <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-black text-sm flex-shrink-0">{emp.name[0]}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-800 truncate">{emp.name}</p>
                    <p className="text-xs text-slate-500 font-medium">{emp.department} · {emp.employeeId}</p>
                  </div>
                  <Badge color="indigo">{emp.jobRole?.split(" ")[0]}</Badge>
                </div>
              ))
            }
          </Card>

          {/* Recent Tasks */}
          <Card className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-black text-slate-800">Recent Tasks</h3>
              <Btn variant="light" size="sm" onClick={() => setActive("tasks")}>View all</Btn>
            </div>
            {tasks.length === 0
              ? <Empty icon="tasks" title="No tasks yet" desc="Assign tasks to employees." />
              : tasks.slice(-5).reverse().map(task => {
                const assignee = data.users.find(u => u.id === task.assignedTo);
                const statusColor = { pending: "yellow", submitted: "blue", approved: "green", rejected: "red" }[task.status];
                return (
                  <div key={task.id} className="flex items-center gap-3 py-2.5 border-b border-slate-100 last:border-0">
                    <div className={`w-2 h-2 rounded-full flex-shrink-0 mt-0.5 ${task.status === "approved" ? "bg-emerald-500" : task.status === "rejected" ? "bg-red-500" : task.status === "submitted" ? "bg-blue-500" : "bg-amber-500"}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-slate-800 truncate">{task.title}</p>
                      <p className="text-xs text-slate-500 font-medium">{assignee?.name} · Due {formatDate(task.deadline)}</p>
                    </div>
                    <Badge color={statusColor}>{task.status}</Badge>
                  </div>
                );
              })
            }
          </Card>

          {/* Leave Requests */}
          <Card className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-black text-slate-800">Pending Leave Requests</h3>
              <Btn variant="light" size="sm" onClick={() => setActive("leave")}>View all</Btn>
            </div>
            {leaves.filter(l => l.status === "pending").length === 0
              ? <Empty icon="leave" title="No pending leaves" desc="All leave requests are reviewed." />
              : leaves.filter(l => l.status === "pending").map(l => {
                const emp = data.users.find(u => u.id === l.userId);
                return (
                  <div key={l.id} className="flex items-center gap-3 py-2.5 border-b border-slate-100 last:border-0">
                    <div className="w-9 h-9 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 font-black text-sm flex-shrink-0">{emp?.name?.[0]}</div>
                    <div className="flex-1">
                      <p className="text-sm font-bold text-slate-800">{emp?.name}</p>
                      <p className="text-xs text-slate-500 font-medium">{formatDate(l.startDate)} – {formatDate(l.endDate)}</p>
                    </div>
                    <Badge color="yellow">pending</Badge>
                  </div>
                );
              })
            }
          </Card>

          {/* Quick Actions */}
          <Card className="p-5">
            <h3 className="font-black text-slate-800 mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-3">
              <Btn variant="outline" onClick={() => setActive("employees")} icon="add" full>Add Employee</Btn>
              <Btn variant="outline" onClick={() => setActive("tasks")} icon="add" full>Assign Task</Btn>
              <Btn variant="outline" onClick={() => setActive("sop")} icon="add" full>Upload SOP</Btn>
              <Btn variant="outline" onClick={() => setActive("analytics")} icon="analytics" full>View Analytics</Btn>
            </div>

            {/* Stats summary */}
            <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-xs font-black text-slate-500 uppercase tracking-wide mb-3">Overview</p>
              <div className="space-y-2">
                {[
                  { label: "Total Tasks",    val: tasks.length,                  color: "bg-indigo-500"  },
                  { label: "Approved Tasks", val: tasks.filter(t => t.status === "approved").length, color: "bg-emerald-500" },
                  { label: "SOP Documents",  val: sops.length,                   color: "bg-blue-500"    },
                  { label: "Leave Requests", val: leaves.length,                 color: "bg-amber-500"   },
                ].map(s => (
                  <div key={s.label} className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${s.color}`} />
                    <span className="text-xs text-slate-600 font-medium flex-1">{s.label}</span>
                    <span className="text-xs font-black text-slate-800">{s.val}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  // Employee dashboard
  const myTasks    = tasks.filter(t => t.assignedTo === user.id);
  const mySops     = sops.filter(s => s.assignedEmployees?.includes(user.id) || s.department === user.department);
  const myLeaves   = leaves.filter(l => l.userId === user.id && l.status === "approved");
  const remaining  = 20 - myLeaves.length;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-black text-slate-800">Hello, {user.name} 👋</h1>
        <p className="text-sm text-slate-500 font-medium mt-1">{user.department} · {user.employeeId}</p>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <Stat label="My Tasks"      value={myTasks.length}  icon="tasks"     iconBg="bg-indigo-100"  iconColor="#4F46E5" />
        <Stat label="SOP Documents" value={mySops.length}   icon="sop"       iconBg="bg-emerald-100" iconColor="#059669" />
        <Stat label="Leave Balance" value={`${remaining}d`} icon="leave"     iconBg="bg-amber-100"   iconColor="#D97706" sub="days remaining" />
      </div>

      <div className="grid grid-cols-2 gap-5">
        <Card className="p-5">
          <h3 className="font-black text-slate-800 mb-4">My Active Tasks</h3>
          {myTasks.length === 0
            ? <Empty icon="tasks" title="No tasks assigned" desc="Tasks assigned to you will appear here." />
            : myTasks.map(task => {
              const days = getDaysRemaining(task.deadline);
              const sc = { pending: "yellow", submitted: "blue", approved: "green", rejected: "red" }[task.status];
              return (
                <div key={task.id} className="p-3 rounded-xl border-2 border-slate-100 hover:border-indigo-200 mb-3 last:mb-0 transition-colors">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-bold text-slate-800">{task.title}</p>
                    <Badge color={sc}>{task.status}</Badge>
                  </div>
                  <p className="text-xs text-slate-500 font-medium mt-1">
                    Due: {formatDate(task.deadline)} ·{" "}
                    <span className={days < 3 && task.status === "pending" ? "text-red-600 font-bold" : "text-slate-500"}>
                      {days > 0 ? `${days} days left` : "Overdue"}
                    </span>
                  </p>
                </div>
              );
            })
          }
        </Card>

        <Card className="p-5">
          <h3 className="font-black text-slate-800 mb-4">Leave Summary</h3>
          <div className="space-y-3 mb-4">
            {[
              { l: "Total Leave",    v: 20,            bg: "bg-indigo-50",  vColor: "text-indigo-700"  },
              { l: "Taken",          v: myLeaves.length, bg: "bg-red-50",   vColor: "text-red-600"     },
              { l: "Remaining",      v: remaining,     bg: "bg-emerald-50", vColor: "text-emerald-700" },
            ].map(s => (
              <div key={s.l} className={`flex justify-between items-center p-3 rounded-xl ${s.bg}`}>
                <span className="text-sm font-semibold text-slate-700">{s.l}</span>
                <span className={`text-lg font-black ${s.vColor}`}>{s.v} <span className="text-xs font-semibold">days</span></span>
              </div>
            ))}
          </div>
          <div className="mt-2">
            <div className="flex justify-between text-xs font-semibold text-slate-500 mb-1.5">
              <span>Leave used</span>
              <span>{Math.round((myLeaves.length / 20) * 100)}%</span>
            </div>
            <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-indigo-500 rounded-full transition-all" style={{ width: `${(myLeaves.length / 20) * 100}%` }} />
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

// ============================================================
// EMPLOYEES PAGE
// ============================================================
const EmployeesPage = ({ data, setData, company, user }) => {
  const [modal, setModal]     = useState(false);
  const [creds, setCreds]     = useState(null);
  const [search, setSearch]   = useState("");
  const [form, setForm]       = useState({ name: "", email: "", phone: "", dept: "", role: "", skills: "", exp: "" });
  const [errs, setErrs]       = useState({});

  const cid       = company.id;
  const employees = data.users.filter(u => u.companyId === cid && u.role !== "admin");
  const filtered  = employees.filter(e =>
    e.name.toLowerCase().includes(search.toLowerCase()) ||
    e.department?.toLowerCase().includes(search.toLowerCase()) ||
    e.employeeId?.toLowerCase().includes(search.toLowerCase())
  );
  const DEPTS = ["Engineering", "Marketing", "HR", "Finance", "Sales", "Operations", "Design", "Product", "Legal"];
  const set = k => v => setForm(p => ({ ...p, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name required";
    if (!form.email.includes("@")) e.email = "Valid email required";
    if (!form.dept) e.dept = "Department required";
    if (!form.role.trim()) e.role = "Role required";
    return e;
  };

  const create = () => {
    const e = validate();
    setErrs(e);
    if (Object.keys(e).length) return;
    const co      = data.companies.find(c => c.id === cid);
    const empId   = generateEmpId(co);
    const tempPwd = generatePassword();
    const emp = {
      id: generateId("USR"), companyId: cid,
      name: form.name, email: form.email, phone: form.phone,
      department: form.dept, jobRole: form.role,
      skills: form.skills.split(",").map(s => s.trim()).filter(Boolean),
      experience: parseInt(form.exp) || 0,
      employeeId: empId, password: hashPassword(tempPwd),
      role: "employee", createdAt: new Date().toISOString(),
      performance: Math.floor(Math.random() * 25) + 75,
    };
    setData(d => ({
      ...d,
      users: [...d.users, emp],
      companies: d.companies.map(c => c.id === cid ? { ...c, employeeCount: (c.employeeCount || 0) + 1 } : c),
    }));
    setCreds({ name: form.name, empId, tempPwd });
    setForm({ name: "", email: "", phone: "", dept: "", role: "", skills: "", exp: "" });
    setModal(false);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-slate-800">Employees</h1>
          <p className="text-sm text-slate-500 font-medium">{employees.length} total employees</p>
        </div>
        <Btn icon="add" onClick={() => setModal(true)}>Add Employee</Btn>
      </div>

      {/* Credentials card */}
      {creds && (
        <div className="mb-5 p-5 rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
              <Icon name="user" size={20} color="white" />
            </div>
            <div className="flex-1">
              <p className="font-black text-base mb-3">Credentials for {creds.name}</p>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-white/15">
                  <p className="text-xs text-white/70 font-semibold mb-1">Employee ID</p>
                  <p className="text-xl font-black font-mono">{creds.empId}</p>
                </div>
                <div className="p-3 rounded-xl bg-white/15">
                  <p className="text-xs text-white/70 font-semibold mb-1">Temporary Password</p>
                  <p className="text-xl font-black font-mono">{creds.tempPwd}</p>
                </div>
              </div>
              <p className="text-xs text-white/60 mt-2 font-medium">⚠️ Share these credentials manually with the employee and store securely.</p>
            </div>
            <button onClick={() => setCreds(null)} className="text-white/60 hover:text-white p-1">
              <Icon name="close" size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="mb-4">
        <Field value={search} onChange={setSearch} placeholder="Search by name, department, employee ID…" />
      </div>

      {/* Table */}
      {filtered.length === 0
        ? <Card><Empty icon="employees" title="No employees found" desc="Add your first employee." action={<Btn icon="add" onClick={() => setModal(true)}>Add Employee</Btn>} /></Card>
        : (
          <Card noPad>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50 border-b-2 border-slate-100">
                    {["Employee", "ID", "Department", "Job Role", "Skills", "Experience", "Performance"].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-black text-slate-500 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(emp => (
                    <tr key={emp.id} className="border-b border-slate-100 hover:bg-indigo-50/50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-black text-sm">{emp.name[0]}</div>
                          <div>
                            <p className="text-sm font-bold text-slate-800">{emp.name}</p>
                            <p className="text-xs text-slate-500">{emp.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3"><span className="text-sm font-black text-indigo-600 font-mono">{emp.employeeId}</span></td>
                      <td className="px-4 py-3"><span className="text-sm font-semibold text-slate-700">{emp.department}</span></td>
                      <td className="px-4 py-3"><span className="text-sm font-semibold text-slate-700">{emp.jobRole}</span></td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {(emp.skills || []).slice(0, 2).map((s, i) => <Badge key={i} color="indigo">{s}</Badge>)}
                          {(emp.skills || []).length > 2 && <Badge color="slate">+{emp.skills.length - 2}</Badge>}
                        </div>
                      </td>
                      <td className="px-4 py-3"><span className="text-sm font-semibold text-slate-700">{emp.experience} yrs</span></td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full rounded-full transition-all"
                              style={{ width: `${emp.performance}%`, backgroundColor: emp.performance >= 80 ? "#059669" : emp.performance >= 60 ? "#D97706" : "#DC2626" }} />
                          </div>
                          <span className="text-xs font-black text-slate-700">{emp.performance}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )
      }

      {modal && (
        <Dialog title="Add New Employee" onClose={() => setModal(false)} size="lg">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Full Name"            value={form.name}   onChange={set("name")}  required error={errs.name}  placeholder="Jane Smith" />
            <Field label="Email Address"         value={form.email}  onChange={set("email")} required error={errs.email} type="email" placeholder="jane@company.com" />
            <Field label="Phone Number"          value={form.phone}  onChange={set("phone")}                             placeholder="9876543210" />
            <Field label="Experience (years)"    value={form.exp}    onChange={set("exp")}   type="number"               placeholder="3" />
            <Dropdown label="Department" value={form.dept} onChange={set("dept")} options={DEPTS.map(d => ({ value: d, label: d }))} required error={errs.dept} />
            <Field label="Job Role / Designation" value={form.role}  onChange={set("role")}  required error={errs.role}  placeholder="Senior Developer" />
            <Field label="Skills (comma-separated)" value={form.skills} onChange={set("skills")} placeholder="React, Node.js, SQL" className="col-span-2" />
          </div>
          <div className="mt-6 flex gap-3 justify-end">
            <Btn variant="secondary" onClick={() => setModal(false)}>Cancel</Btn>
            <Btn onClick={create}>Create Employee</Btn>
          </div>
        </Dialog>
      )}
    </div>
  );
};

// ============================================================
// TASKS PAGE
// ============================================================
const TasksPage = ({ data, setData, company, user }) => {
  const [modal,    setModal]    = useState(false);
  const [viewTask, setViewTask] = useState(null);
  const [filter,   setFilter]   = useState("all");
  const [form,     setForm]     = useState({ title: "", desc: "", assignTo: "", deadline: "" });
  const [errs,     setErrs]     = useState({});

  const cid      = company.id;
  const isAdmin  = user.role === "admin";
  const allTasks = data.tasks.filter(t => t.companyId === cid);
  const myTasks  = isAdmin ? allTasks : allTasks.filter(t => t.assignedTo === user.id);
  const shown    = filter === "all" ? myTasks : myTasks.filter(t => t.status === filter);
  const emps     = data.users.filter(u => u.companyId === cid && u.role !== "admin");
  const set      = k => v => setForm(p => ({ ...p, [k]: v }));

  const create = () => {
    const e = {};
    if (!form.title.trim()) e.title = "Title required";
    if (!form.assignTo) e.assignTo = "Select an employee";
    if (!form.deadline) e.deadline = "Deadline required";
    setErrs(e);
    if (Object.keys(e).length) return;
    setData(d => ({
      ...d,
      tasks: [...d.tasks, { id: generateId("TASK"), companyId: cid, title: form.title, description: form.desc, assignedTo: form.assignTo, deadline: form.deadline, status: "pending", createdAt: new Date().toISOString(), completionFile: null }],
    }));
    setForm({ title: "", desc: "", assignTo: "", deadline: "" });
    setModal(false);
  };

  const submitFile = (taskId, file) => {
    setData(d => ({ ...d, tasks: d.tasks.map(t => t.id === taskId ? { ...t, completionFile: file, status: "submitted" } : t) }));
  };

  const approve = (taskId, yes) => {
    setData(d => ({ ...d, tasks: d.tasks.map(t => t.id === taskId ? { ...t, status: yes ? "approved" : "rejected" } : t) }));
    setViewTask(null);
  };

  const SC = { pending: "yellow", submitted: "blue", approved: "green", rejected: "red" };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-slate-800">{isAdmin ? "Task Management" : "My Tasks"}</h1>
          <p className="text-sm text-slate-500 font-medium">{myTasks.length} tasks</p>
        </div>
        {isAdmin && <Btn icon="add" onClick={() => setModal(true)}>Assign Task</Btn>}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {["all", "pending", "submitted", "approved", "rejected"].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-sm font-bold capitalize transition-all
              ${filter === f ? "bg-indigo-600 text-white shadow-sm" : "bg-white text-slate-600 border-2 border-slate-200 hover:border-slate-300"}`}>
            {f} ({f === "all" ? myTasks.length : myTasks.filter(t => t.status === f).length})
          </button>
        ))}
      </div>

      {shown.length === 0
        ? <Card><Empty icon="tasks" title="No tasks" desc={isAdmin ? "Assign tasks to employees." : "No tasks here."} action={isAdmin ? <Btn icon="add" onClick={() => setModal(true)}>Assign Task</Btn> : null} /></Card>
        : (
          <div className="space-y-3">
            {shown.map(task => {
              const assignee = data.users.find(u => u.id === task.assignedTo);
              const days = getDaysRemaining(task.deadline);
              return (
                <Card key={task.id} className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="font-black text-slate-800">{task.title}</h3>
                        <Badge color={SC[task.status]}>{task.status}</Badge>
                      </div>
                      {task.description && <p className="text-sm text-slate-600 mb-2">{task.description}</p>}
                      <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-500">
                        <span>👤 {assignee?.name || "Unknown"}</span>
                        <span>📅 {formatDate(task.deadline)}</span>
                        <span className={days < 3 && task.status === "pending" ? "text-red-600 font-bold" : ""}>
                          ⏱ {days > 0 ? `${days} days left` : "⚠️ Overdue"}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      {!isAdmin && task.status === "pending" && (
                        <FileBtn label="Submit File" onFile={f => submitFile(task.id, f)} accept=".pdf,.doc,.docx,.xlsx,.png,.jpg" />
                      )}
                      {task.completionFile && (
                        <Btn variant="secondary" size="sm" icon="eye" onClick={() => setViewTask(task)}>View</Btn>
                      )}
                      {isAdmin && task.status === "submitted" && (
                        <>
                          <Btn variant="success" size="sm" onClick={() => { setData(d => ({ ...d, tasks: d.tasks.map(t => t.id === task.id ? { ...t, status: "approved" } : t) })); }}>✓ Approve</Btn>
                          <Btn variant="danger"  size="sm" onClick={() => { setData(d => ({ ...d, tasks: d.tasks.map(t => t.id === task.id ? { ...t, status: "rejected" } : t) })); }}>✗ Reject</Btn>
                        </>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )
      }

      {isAdmin && modal && (
        <Dialog title="Assign New Task" onClose={() => setModal(false)}>
          <div className="space-y-4">
            <Field label="Task Title" value={form.title} onChange={set("title")} required error={errs.title} placeholder="Design new landing page" />
            <TextArea label="Description" value={form.desc} onChange={set("desc")} placeholder="Describe what needs to be done…" />
            <Dropdown label="Assign To" value={form.assignTo} onChange={set("assignTo")} options={emps.map(e => ({ value: e.id, label: `${e.name} (${e.employeeId})` }))} required error={errs.assignTo} />
            <Field label="Deadline" value={form.deadline} onChange={set("deadline")} type="date" required error={errs.deadline} />
          </div>
          <div className="flex gap-3 mt-6 justify-end">
            <Btn variant="secondary" onClick={() => setModal(false)}>Cancel</Btn>
            <Btn onClick={create}>Assign Task</Btn>
          </div>
        </Dialog>
      )}

      {viewTask && (
        <Dialog title="Task Submission" onClose={() => setViewTask(null)}>
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 border-2 border-slate-100">
              <p className="font-black text-slate-800">{viewTask.title}</p>
              {viewTask.description && <p className="text-sm text-slate-600 mt-1">{viewTask.description}</p>}
            </div>
            {viewTask.completionFile && (
              <div className="p-4 rounded-xl border-2 border-slate-200">
                <p className="text-sm font-black text-slate-700 mb-3">Submitted File</p>
                <div className="flex items-center gap-3 p-3 rounded-lg bg-indigo-50">
                  <Icon name="sop" size={20} color="#4F46E5" />
                  <span className="text-sm font-semibold text-slate-700 flex-1 truncate">{viewTask.completionFile.name}</span>
                  <a href={viewTask.completionFile.url} download={viewTask.completionFile.name}>
                    <Btn variant="secondary" size="sm" icon="download">Download</Btn>
                  </a>
                </div>
              </div>
            )}
            {isAdmin && viewTask.status === "submitted" && (
              <div className="flex gap-3">
                <Btn variant="success" full onClick={() => approve(viewTask.id, true)}>✓ Approve Task</Btn>
                <Btn variant="danger"  full onClick={() => approve(viewTask.id, false)}>✗ Reject Task</Btn>
              </div>
            )}
          </div>
        </Dialog>
      )}
    </div>
  );
};

// ============================================================
// SOP PAGE
// ============================================================
const SOPPage = ({ data, setData, company, user }) => {
  const [modal,   setModal]   = useState(false);
  const [form,    setForm]    = useState({ title: "", dept: "", ver: "", assigned: [] });
  const [file,    setFile]    = useState(null);
  const [errs,    setErrs]    = useState({});

  const cid     = company.id;
  const isAdmin = user.role === "admin";
  const sops    = data.sops.filter(s => s.companyId === cid);
  const mySops  = isAdmin ? sops : sops.filter(s => s.assignedEmployees?.includes(user.id) || s.department === user.department);
  const emps    = data.users.filter(u => u.companyId === cid && u.role !== "admin");
  const DEPTS   = ["Engineering","Marketing","HR","Finance","Sales","Operations","Design","Product","All Departments"];
  const set     = k => v => setForm(p => ({ ...p, [k]: v }));
  const toggleE = id => setForm(p => ({ ...p, assigned: p.assigned.includes(id) ? p.assigned.filter(e => e !== id) : [...p.assigned, id] }));

  const create = () => {
    const e = {};
    if (!form.title.trim()) e.title = "Title required";
    if (!form.dept) e.dept = "Department required";
    if (!file) e.file = "File required";
    setErrs(e);
    if (Object.keys(e).length) return;
    setData(d => ({
      ...d,
      sops: [...d.sops, { id: generateId("SOP"), companyId: cid, title: form.title, department: form.dept, version: form.ver || "1.0", assignedEmployees: form.assigned, file, createdAt: new Date().toISOString() }],
    }));
    setModal(false);
    setForm({ title: "", dept: "", ver: "", assigned: [] });
    setFile(null);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-slate-800">SOP Vault</h1>
          <p className="text-sm text-slate-500 font-medium">{mySops.length} documents</p>
        </div>
        {isAdmin && <Btn icon="add" onClick={() => setModal(true)}>Upload SOP</Btn>}
      </div>

      {mySops.length === 0
        ? <Card><Empty icon="sop" title="No SOPs yet" desc={isAdmin ? "Upload SOP documents for your team." : "No SOPs assigned yet."} action={isAdmin ? <Btn icon="add" onClick={() => setModal(true)}>Upload SOP</Btn> : null} /></Card>
        : (
          <div className="grid grid-cols-3 gap-4">
            {mySops.map(sop => (
              <Card key={sop.id} className="p-5">
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-11 h-11 rounded-2xl bg-indigo-100 flex items-center justify-center flex-shrink-0">
                    <Icon name="sop" size={22} color="#4F46E5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-black text-slate-800 text-sm leading-tight truncate">{sop.title}</p>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">{sop.department}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 mb-4">
                  <Badge color="indigo">v{sop.version}</Badge>
                  <span className="text-xs text-slate-400 font-medium">{formatDate(sop.createdAt)}</span>
                </div>
                {sop.file && (
                  <div className="p-2.5 rounded-xl bg-slate-50 border-2 border-slate-100 mb-3">
                    <p className="text-xs text-slate-600 font-semibold truncate">{sop.file.name}</p>
                  </div>
                )}
                <div className="flex gap-2">
                  {sop.file && (
                    <>
                      <a href={sop.file.url} target="_blank" rel="noreferrer" className="flex-1">
                        <Btn variant="light" size="sm" full icon="eye">View</Btn>
                      </a>
                      <a href={sop.file.url} download={sop.file.name} className="flex-1">
                        <Btn variant="secondary" size="sm" full icon="download">Save</Btn>
                      </a>
                    </>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )
      }

      {isAdmin && modal && (
        <Dialog title="Upload SOP Document" onClose={() => setModal(false)} size="lg">
          <div className="space-y-4">
            <Field label="SOP Title" value={form.title} onChange={set("title")} required error={errs.title} placeholder="Employee Onboarding Procedure" />
            <div className="grid grid-cols-2 gap-4">
              <Dropdown label="Department" value={form.dept} onChange={set("dept")} options={DEPTS.map(d => ({ value: d, label: d }))} required error={errs.dept} />
              <Field label="Version" value={form.ver} onChange={set("ver")} placeholder="1.0" />
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-700 block mb-2">Assign to Employees</label>
              <div className="max-h-40 overflow-y-auto border-2 border-slate-200 rounded-xl p-3 space-y-2 bg-slate-50">
                {emps.map(emp => (
                  <label key={emp.id} className="flex items-center gap-2 cursor-pointer hover:bg-white p-1 rounded-lg">
                    <input type="checkbox" checked={form.assigned.includes(emp.id)} onChange={() => toggleE(emp.id)} className="w-4 h-4 rounded accent-indigo-600" />
                    <span className="text-sm font-semibold text-slate-700">{emp.name}</span>
                    <span className="text-xs text-slate-400">({emp.department})</span>
                  </label>
                ))}
                {emps.length === 0 && <p className="text-sm text-slate-500 text-center py-2">No employees yet</p>}
              </div>
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-700 block mb-2">Upload File <span className="text-red-500">*</span></label>
              <FileBtn label={file ? `✓ ${file.name}` : "Choose PDF, DOCX, XLSX, PNG…"} onFile={setFile} accept=".pdf,.doc,.docx,.xlsx,.png,.jpg" />
              {errs.file && <p className="text-xs text-red-600 font-semibold mt-1">{errs.file}</p>}
            </div>
          </div>
          <div className="flex gap-3 mt-6 justify-end">
            <Btn variant="secondary" onClick={() => setModal(false)}>Cancel</Btn>
            <Btn onClick={create}>Upload SOP</Btn>
          </div>
        </Dialog>
      )}
    </div>
  );
};

// ============================================================
// LEAVE PAGE
// ============================================================
const LeavePage = ({ data, setData, company, user }) => {
  const [modal, setModal] = useState(false);
  const [form, setForm]   = useState({ start: "", end: "", reason: "" });
  const [errs, setErrs]   = useState({});

  const cid     = company.id;
  const isAdmin = user.role === "admin";
  const all     = data.leaveRequests.filter(l => l.companyId === cid);
  const shown   = isAdmin ? all : all.filter(l => l.userId === user.id);
  const set     = k => v => setForm(p => ({ ...p, [k]: v }));

  const submit = () => {
    const e = {};
    if (!form.start) e.start = "Required";
    if (!form.end) e.end = "Required";
    if (!form.reason.trim()) e.reason = "Reason required";
    setErrs(e);
    if (Object.keys(e).length) return;
    setData(d => ({
      ...d,
      leaveRequests: [...d.leaveRequests, { id: generateId("LV"), companyId: cid, userId: user.id, startDate: form.start, endDate: form.end, reason: form.reason, status: "pending", createdAt: new Date().toISOString() }],
    }));
    setForm({ start: "", end: "", reason: "" });
    setModal(false);
  };

  const action = (id, st) => setData(d => ({ ...d, leaveRequests: d.leaveRequests.map(l => l.id === id ? { ...l, status: st } : l) }));

  const SC = { pending: "yellow", approved: "green", rejected: "red" };

  const approved = all.filter(l => l.userId === user.id && l.status === "approved").length;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-slate-800">Leave Management</h1>
          <p className="text-sm text-slate-500 font-medium">{shown.length} requests</p>
        </div>
        {!isAdmin && <Btn icon="add" onClick={() => setModal(true)}>Apply for Leave</Btn>}
      </div>

      {!isAdmin && (
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { l: "Total Leave",    v: 20,            bg: "bg-indigo-50",  border: "border-indigo-200",  vc: "text-indigo-700" },
            { l: "Taken",          v: approved,      bg: "bg-red-50",     border: "border-red-200",     vc: "text-red-600"    },
            { l: "Remaining",      v: 20 - approved, bg: "bg-emerald-50", border: "border-emerald-200", vc: "text-emerald-700"},
          ].map(s => (
            <div key={s.l} className={`p-4 rounded-2xl border-2 ${s.bg} ${s.border}`}>
              <p className="text-sm font-semibold text-slate-600">{s.l}</p>
              <p className={`text-3xl font-black mt-1 ${s.vc}`}>{s.v}</p>
              <p className="text-xs text-slate-500 font-medium">days</p>
            </div>
          ))}
        </div>
      )}

      {shown.length === 0
        ? <Card><Empty icon="leave" title="No leave requests" desc={isAdmin ? "Employee leave requests will appear here." : "Apply for leave when needed."} action={!isAdmin ? <Btn icon="add" onClick={() => setModal(true)}>Apply for Leave</Btn> : null} /></Card>
        : (
          <Card noPad>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50 border-b-2 border-slate-100">
                    {[isAdmin && "Employee", "Start Date", "End Date", "Days", "Reason", "Status", isAdmin && "Actions"].filter(Boolean).map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-black text-slate-500 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {shown.map(l => {
                    const emp  = data.users.find(u => u.id === l.userId);
                    const days = Math.ceil((new Date(l.endDate) - new Date(l.startDate)) / 86400000) + 1;
                    return (
                      <tr key={l.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                        {isAdmin && (
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 text-xs font-black">{emp?.name?.[0]}</div>
                              <span className="text-sm font-bold text-slate-800">{emp?.name}</span>
                            </div>
                          </td>
                        )}
                        <td className="px-4 py-3 text-sm font-semibold text-slate-700">{formatDate(l.startDate)}</td>
                        <td className="px-4 py-3 text-sm font-semibold text-slate-700">{formatDate(l.endDate)}</td>
                        <td className="px-4 py-3 text-sm font-black text-slate-800">{days}</td>
                        <td className="px-4 py-3 text-sm text-slate-600 max-w-xs truncate">{l.reason}</td>
                        <td className="px-4 py-3"><Badge color={SC[l.status]}>{l.status}</Badge></td>
                        {isAdmin && (
                          <td className="px-4 py-3">
                            {l.status === "pending" && (
                              <div className="flex gap-2">
                                <Btn variant="success" size="sm" onClick={() => action(l.id, "approved")}>Approve</Btn>
                                <Btn variant="danger"  size="sm" onClick={() => action(l.id, "rejected")}>Reject</Btn>
                              </div>
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        )
      }

      {!isAdmin && modal && (
        <Dialog title="Apply for Leave" onClose={() => setModal(false)}>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Field label="Start Date" value={form.start} onChange={set("start")} type="date" required error={errs.start} />
              <Field label="End Date"   value={form.end}   onChange={set("end")}   type="date" required error={errs.end}   />
            </div>
            <TextArea label="Reason for Leave" value={form.reason} onChange={set("reason")} required placeholder="Please explain your reason…" rows={4} />
          </div>
          <div className="flex gap-3 mt-6 justify-end">
            <Btn variant="secondary" onClick={() => setModal(false)}>Cancel</Btn>
            <Btn onClick={submit}>Submit Request</Btn>
          </div>
        </Dialog>
      )}
    </div>
  );
};

// ============================================================
// RESIGNATION PAGE (Employee view)
// ============================================================
const ResignationPage = ({ data, setData, company, user }) => {
  const [modal, setModal]   = useState(false);
  const [form, setForm]     = useState({ reason: "", lastDay: "" });
  const [file, setFile]     = useState(null);

  const cid   = company.id;
  const mine  = data.resignationRequests.find(r => r.userId === user.id && r.companyId === cid);
  const set   = k => v => setForm(p => ({ ...p, [k]: v }));

  const submit = () => {
    if (!form.reason.trim() || !form.lastDay) return;
    setData(d => ({
      ...d,
      resignationRequests: [...d.resignationRequests, { id: generateId("RES"), companyId: cid, userId: user.id, reason: form.reason, lastWorkingDay: form.lastDay, handoverFile: file, status: "pending", createdAt: new Date().toISOString() }],
    }));
    setModal(false);
  };

  const SC = { pending: "yellow", approved: "green", rejected: "red" };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-black text-slate-800">Resignation</h1>
        <p className="text-sm text-slate-500 font-medium">Submit and track your resignation request</p>
      </div>

      {mine ? (
        <Card className="p-6 max-w-lg">
          <div className={`p-4 rounded-xl mb-5 border-2 ${mine.status === "approved" ? "bg-emerald-50 border-emerald-200" : mine.status === "rejected" ? "bg-red-50 border-red-200" : "bg-amber-50 border-amber-200"}`}>
            <div className="flex items-center gap-3">
              <Icon name={mine.status === "approved" ? "check" : mine.status === "rejected" ? "close" : "info"} size={22}
                color={mine.status === "approved" ? "#059669" : mine.status === "rejected" ? "#DC2626" : "#D97706"} />
              <div>
                <p className="font-black text-slate-800">
                  Resignation {mine.status === "approved" ? "Approved" : mine.status === "rejected" ? "Rejected" : "Under Review"}
                </p>
                <p className="text-sm text-slate-600 font-medium">Last working day: {formatDate(mine.lastWorkingDay)}</p>
              </div>
            </div>
          </div>
          <div className="space-y-3">
            {[
              { l: "Status",    v: <Badge color={SC[mine.status]}>{mine.status}</Badge> },
              { l: "Submitted", v: formatDate(mine.createdAt) },
              { l: "Reason",    v: mine.reason },
            ].map(row => (
              <div key={row.l}>
                <p className="text-xs font-black text-slate-500 uppercase tracking-wide mb-1">{row.l}</p>
                <p className="text-sm font-semibold text-slate-700">{row.v}</p>
              </div>
            ))}
          </div>
        </Card>
      ) : (
        <Card className="p-8 text-center max-w-md mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center mx-auto mb-4">
            <Icon name="exit" size={30} color="#DC2626" />
          </div>
          <h3 className="text-lg font-black text-slate-800 mb-2">Submit Resignation</h3>
          <p className="text-sm text-slate-500 mb-6 font-medium">Once submitted, your admin will review and respond. Please attach any optional handover documents.</p>
          <Btn variant="danger" onClick={() => setModal(true)} full className="py-3">Submit Resignation Request</Btn>
        </Card>
      )}

      {modal && (
        <Dialog title="Submit Resignation" onClose={() => setModal(false)}>
          <div className="space-y-4">
            <Field label="Last Working Day" value={form.lastDay} onChange={set("lastDay")} type="date" required />
            <TextArea label="Reason for Leaving" value={form.reason} onChange={set("reason")} required placeholder="Please provide your reason for resignation…" rows={4} />
            <div>
              <label className="text-sm font-semibold text-slate-700 block mb-2">Handover Documents (Optional)</label>
              <FileBtn label={file ? `✓ ${file.name}` : "Upload handover documents"} onFile={setFile} accept=".pdf,.doc,.docx,.xlsx" />
            </div>
          </div>
          <div className="flex gap-3 mt-6 justify-end">
            <Btn variant="secondary" onClick={() => setModal(false)}>Cancel</Btn>
            <Btn variant="danger" onClick={submit}>Submit Resignation</Btn>
          </div>
        </Dialog>
      )}
    </div>
  );
};

// ============================================================
// ADMIN RESIGNATIONS PAGE
// ============================================================
const AdminResignationsPage = ({ data, setData, company }) => {
  const cid  = company.id;
  const list = data.resignationRequests.filter(r => r.companyId === cid);
  const act  = (id, st) => setData(d => ({ ...d, resignationRequests: d.resignationRequests.map(r => r.id === id ? { ...r, status: st } : r) }));
  const SC   = { pending: "yellow", approved: "green", rejected: "red" };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-black text-slate-800">Resignation Requests</h1>
        <p className="text-sm text-slate-500 font-medium">{list.length} requests</p>
      </div>

      {list.length === 0
        ? <Card><Empty icon="exit" title="No resignation requests" desc="Employee resignation requests appear here." /></Card>
        : (
          <div className="space-y-4">
            {list.map(res => {
              const emp = data.users.find(u => u.id === res.userId);
              return (
                <Card key={res.id} className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-red-100 flex items-center justify-center text-red-600 font-black text-lg flex-shrink-0">{emp?.name?.[0]}</div>
                      <div>
                        <p className="font-black text-slate-800 text-base">{emp?.name}</p>
                        <p className="text-sm text-slate-500 font-medium">{emp?.department} · {emp?.employeeId}</p>
                        <p className="text-sm text-slate-600 mt-1">Last day: <span className="font-bold">{formatDate(res.lastWorkingDay)}</span></p>
                        <p className="text-sm text-slate-600 mt-1">{res.reason}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <Badge color={SC[res.status]}>{res.status}</Badge>
                      {res.status === "pending" && (
                        <>
                          <Btn variant="success" size="sm" onClick={() => act(res.id, "approved")}>Approve</Btn>
                          <Btn variant="danger"  size="sm" onClick={() => act(res.id, "rejected")}>Reject</Btn>
                        </>
                      )}
                    </div>
                  </div>
                  {res.handoverFile && (
                    <div className="mt-4 pt-4 border-t-2 border-slate-100 flex items-center gap-3 p-3 rounded-xl bg-slate-50">
                      <Icon name="sop" size={16} color="#4F46E5" />
                      <span className="text-sm font-semibold text-slate-700 flex-1">{res.handoverFile.name}</span>
                      <a href={res.handoverFile.url} download={res.handoverFile.name}>
                        <Btn variant="secondary" size="sm" icon="download">Download</Btn>
                      </a>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        )
      }
    </div>
  );
};

// ============================================================
// EXIT CLEARANCE PAGE
// ============================================================
const ExitClearancePage = ({ data, setData, company, user }) => {
  const [manage, setManage] = useState(null);
  const cid     = company.id;
  const isAdmin = user.role === "admin";
  const approvedRes = data.resignationRequests.filter(r => r.companyId === cid && r.status === "approved");

  useEffect(() => {
    const existing = data.exitClearance.filter(e => e.companyId === cid);
    const newOnes  = approvedRes.filter(r => !existing.find(e => e.resignationId === r.id))
      .map(r => ({ id: generateId("EXIT"), companyId: cid, resignationId: r.id, userId: r.userId, status: "pending", knowledgeFiles: [], createdAt: new Date().toISOString() }));
    if (newOnes.length) setData(d => ({ ...d, exitClearance: [...d.exitClearance, ...newOnes] }));
  }, [approvedRes.length]);

  const clearances = data.exitClearance.filter(e => e.companyId === cid);

  const uploadFile = (exitId, f) => setData(d => ({ ...d, exitClearance: d.exitClearance.map(e => e.id === exitId ? { ...e, knowledgeFiles: [...e.knowledgeFiles, f] } : e) }));

  const finalize = (exitId) => {
    const exit = clearances.find(e => e.id === exitId);
    const pending = data.tasks.filter(t => t.assignedTo === exit?.userId && t.status !== "approved").length;
    if (pending > 0) { alert(`${pending} incomplete tasks remaining.`); return; }
    if (!exit?.knowledgeFiles?.length) { alert("No knowledge transfer files uploaded."); return; }
    setData(d => ({ ...d, exitClearance: d.exitClearance.map(e => e.id === exitId ? { ...e, status: "completed" } : e) }));
    setManage(null);
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-black text-slate-800">Exit Clearance</h1>
        <p className="text-sm text-slate-500 font-medium">{clearances.length} clearances</p>
      </div>

      {clearances.length === 0
        ? <Card><Empty icon="exit" title="No exit clearances" desc="Exit clearances appear after resignations are approved." /></Card>
        : (
          <div className="space-y-4">
            {clearances.map(exit => {
              const emp    = data.users.find(u => u.id === exit.userId);
              const resign = data.resignationRequests.find(r => r.id === exit.resignationId);
              const allT   = data.tasks.filter(t => t.assignedTo === exit.userId);
              const doneT  = allT.filter(t => t.status === "approved").length;

              return (
                <Card key={exit.id} className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-orange-100 flex items-center justify-center text-orange-600 font-black text-lg">{emp?.name?.[0]}</div>
                      <div>
                        <p className="font-black text-slate-800">{emp?.name}</p>
                        <p className="text-sm text-slate-500 font-medium">{emp?.department} · Last day: {formatDate(resign?.lastWorkingDay)}</p>
                        <div className="flex items-center gap-4 mt-2">
                          <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2 py-1 rounded-lg">
                            Tasks: {doneT}/{allT.length} ✓
                          </span>
                          <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2 py-1 rounded-lg">
                            Files: {exit.knowledgeFiles?.length || 0} uploaded
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge color={exit.status === "completed" ? "green" : "yellow"}>{exit.status}</Badge>
                      {isAdmin && exit.status === "pending" && (
                        <Btn variant="secondary" size="sm" onClick={() => setManage(exit)}>Manage</Btn>
                      )}
                    </div>
                  </div>

                  {/* Employee upload section */}
                  {!isAdmin && exit.userId === user.id && exit.status === "pending" && (
                    <div className="mt-4 pt-4 border-t-2 border-slate-100">
                      <p className="text-sm font-black text-slate-700 mb-3">Upload Knowledge Transfer Files</p>
                      <div className="flex flex-wrap items-center gap-3">
                        <FileBtn label="Upload File" onFile={f => uploadFile(exit.id, f)} accept=".pdf,.doc,.docx,.xlsx" />
                        {exit.knowledgeFiles?.map((f, i) => <Badge key={i} color="green">{f.name}</Badge>)}
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        )
      }

      {manage && (
        <Dialog title="Manage Exit Clearance" onClose={() => setManage(null)} size="lg">
          {(() => {
            const emp    = data.users.find(u => u.id === manage.userId);
            const resign = data.resignationRequests.find(r => r.id === manage.resignationId);
            const allT   = data.tasks.filter(t => t.assignedTo === manage.userId);
            const doneT  = allT.filter(t => t.status === "approved").length;
            return (
              <div className="space-y-5">
                <div className="p-4 rounded-xl bg-slate-50 border-2 border-slate-200">
                  <p className="font-black text-slate-800">{emp?.name}</p>
                  <p className="text-sm text-slate-600 font-medium">{emp?.department} · Last day: {formatDate(resign?.lastWorkingDay)}</p>
                </div>

                <div>
                  <p className="text-sm font-black text-slate-700 mb-2">Task Completion Progress</p>
                  <div className="p-4 rounded-xl border-2 border-slate-200">
                    <div className="flex justify-between text-sm font-bold text-slate-700 mb-2">
                      <span>Completed</span>
                      <span>{doneT} / {allT.length}</span>
                    </div>
                    <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${allT.length > 0 ? (doneT / allT.length) * 100 : 0}%` }} />
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-black text-slate-700 mb-2">Knowledge Transfer Files</p>
                  {manage.knowledgeFiles?.length === 0
                    ? <p className="text-sm text-slate-500 p-3 rounded-xl bg-slate-50 border-2 border-slate-100">No files uploaded yet</p>
                    : (
                      <div className="space-y-2">
                        {manage.knowledgeFiles.map((f, i) => (
                          <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-indigo-50 border-2 border-indigo-100">
                            <Icon name="sop" size={16} color="#4F46E5" />
                            <span className="text-sm font-semibold text-slate-700 flex-1">{f.name}</span>
                            <a href={f.url} download={f.name}><Btn variant="secondary" size="sm" icon="download">Download</Btn></a>
                          </div>
                        ))}
                      </div>
                    )
                  }
                </div>

                {manage.status === "pending" && (
                  <Btn variant="success" full onClick={() => finalize(manage.id)} className="py-3">
                    ✓ Finalize Exit Clearance
                  </Btn>
                )}
              </div>
            );
          })()}
        </Dialog>
      )}
    </div>
  );
};

// ============================================================
// SUCCESSION PLANNING
// ============================================================
const SuccessionPage = ({ data, setData, company }) => {
  const [selected, setSelected]   = useState(null);
  const [successor, setSuccessor] = useState(null);

  const cid  = company.id;
  const emps = data.users.filter(u => u.companyId === cid && u.role !== "admin");
  const pending = data.resignationRequests.filter(r => r.companyId === cid && r.status === "approved" && !r.successorAssigned);

  const getSuggestions = (resignedId) => {
    const res = emps.find(e => e.id === resignedId);
    if (!res) return [];
    return emps.filter(e => e.id !== resignedId).map(e => {
      let s = 0;
      if (e.department === res.department) s += 40;
      s += (res.skills || []).filter(sk => (e.skills || []).map(x => x.toLowerCase()).includes(sk.toLowerCase())).length * 10;
      if (e.experience >= res.experience) s += 20;
      s += Math.round((e.performance || 70) * 0.3);
      s -= data.tasks.filter(t => t.assignedTo === e.id && t.status === "pending").length * 5;
      return { ...e, score: Math.min(Math.max(s, 0), 100) };
    }).sort((a, b) => b.score - a.score);
  };

  const confirm = (resId, succId) => {
    const res = data.resignationRequests.find(r => r.id === resId);
    setData(d => ({
      ...d,
      tasks: d.tasks.map(t => t.assignedTo === res.userId && t.companyId === cid ? { ...t, assignedTo: succId, transferredFrom: res.userId } : t),
      resignationRequests: d.resignationRequests.map(r => r.id === resId ? { ...r, successorAssigned: succId } : r),
    }));
    setSelected(null); setSuccessor(null);
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-black text-slate-800">Succession Planning</h1>
        <p className="text-sm text-slate-500 font-medium">Smart successor recommendations based on skills & performance</p>
      </div>

      {pending.length === 0
        ? <Card><Empty icon="succession" title="No pending successions" desc="Successor recommendations appear when resignations are approved." /></Card>
        : (
          <div className="space-y-5">
            {pending.map(res => {
              const emp  = emps.find(e => e.id === res.userId);
              const sugs = getSuggestions(res.userId);
              const top  = sugs[0];
              return (
                <Card key={res.id} className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-red-100 flex items-center justify-center text-red-600 font-black text-lg">{emp?.name?.[0]}</div>
                      <div>
                        <p className="font-black text-slate-800">{emp?.name} <span className="text-red-600">is leaving</span></p>
                        <p className="text-sm text-slate-500 font-medium">{emp?.department} · {emp?.jobRole}</p>
                      </div>
                    </div>
                    <Btn onClick={() => setSelected(res.id)} size="sm">View & Assign →</Btn>
                  </div>
                  {top && (
                    <div className="p-4 rounded-xl bg-indigo-50 border-2 border-indigo-200">
                      <div className="flex items-center gap-2 mb-2">
                        <Icon name="star" size={15} color="#4F46E5" />
                        <span className="text-sm font-black text-indigo-700">Top Recommendation</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-indigo-600 flex items-center justify-center text-white font-black text-sm">{top.name[0]}</div>
                        <div className="flex-1">
                          <p className="font-bold text-slate-800 text-sm">{top.name}</p>
                          <p className="text-xs text-slate-500 font-medium">{top.department} · {top.experience} yrs exp</p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-black text-indigo-600">{top.score}%</p>
                          <p className="text-xs text-slate-400 font-semibold">match</p>
                        </div>
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        )
      }

      {selected && (
        <Dialog title="Select Successor & Transfer Tasks" onClose={() => setSelected(null)} size="lg">
          {(() => {
            const res  = data.resignationRequests.find(r => r.id === selected);
            const emp  = emps.find(e => e.id === res?.userId);
            const sugs = getSuggestions(res?.userId);
            return (
              <div className="space-y-4">
                <div className="p-3 rounded-xl bg-red-50 border-2 border-red-200">
                  <p className="text-sm font-black text-red-700">Replacing: {emp?.name} ({emp?.department})</p>
                </div>
                <p className="text-sm font-black text-slate-700">Eligible Successors — ranked by match score</p>

                <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                  {sugs.map((s, i) => (
                    <div key={s.id}
                      onClick={() => setSuccessor(s.id)}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all
                        ${successor === s.id ? "border-indigo-500 bg-indigo-50" : "border-slate-200 hover:border-indigo-300 hover:bg-slate-50"}`}
                    >
                      <div className="flex items-center gap-3">
                        {i === 0 && <Icon name="star" size={14} color="#D97706" />}
                        <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-black text-sm">{s.name[0]}</div>
                        <div className="flex-1">
                          <p className="font-bold text-slate-800 text-sm">{s.name}</p>
                          <p className="text-xs text-slate-500 font-medium">{s.department} · {s.experience} yrs · {(s.skills || []).slice(0, 3).join(", ")}</p>
                        </div>
                        <p className="text-xl font-black"
                          style={{ color: s.score >= 70 ? "#059669" : s.score >= 40 ? "#D97706" : "#DC2626" }}>
                          {s.score}%
                        </p>
                        {successor === s.id && (
                          <div className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center"><Icon name="check" size={12} color="white" /></div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {successor && (
                  <div className="p-3 rounded-xl bg-amber-50 border-2 border-amber-200">
                    <div className="flex items-center gap-2">
                      <Icon name="transfer" size={16} color="#D97706" />
                      <p className="text-sm font-semibold text-amber-800">
                        All tasks from <strong>{emp?.name}</strong> will auto-transfer to <strong>{emps.find(e => e.id === successor)?.name}</strong>
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex gap-3 justify-end">
                  <Btn variant="secondary" onClick={() => setSelected(null)}>Cancel</Btn>
                  <Btn disabled={!successor} onClick={() => confirm(selected, successor)}>
                    Confirm Successor & Transfer Tasks
                  </Btn>
                </div>
              </div>
            );
          })()}
        </Dialog>
      )}
    </div>
  );
};

// ============================================================
// ANALYTICS PAGE
// ============================================================
const AnalyticsPage = ({ data, company }) => {
  const cid      = company.id;
  const emps     = data.users.filter(u => u.companyId === cid && u.role !== "admin");
  const tasks    = data.tasks.filter(t => t.companyId === cid);
  const leaves   = data.leaveRequests.filter(l => l.companyId === cid);
  const resigns  = data.resignationRequests.filter(r => r.companyId === cid && r.status === "approved");

  const deptCount = {};
  emps.forEach(e => { deptCount[e.department] = (deptCount[e.department] || 0) + 1; });

  const deptAttr = {};
  resigns.forEach(r => { const e = data.users.find(u => u.id === r.userId); if (e) deptAttr[e.department] = (deptAttr[e.department] || 0) + 1; });

  const maxDC = Math.max(...Object.values(deptCount), 1);
  const maxDA = Math.max(...Object.values(deptAttr), 1);
  const attrRate = (emps.length + resigns.length) > 0 ? ((resigns.length / (emps.length + resigns.length)) * 100).toFixed(1) : 0;

  const taskStats = [
    { l: "Pending",   v: tasks.filter(t => t.status === "pending").length,   c: "bg-amber-500",   tc: "text-amber-700",   bg: "bg-amber-50"   },
    { l: "Submitted", v: tasks.filter(t => t.status === "submitted").length,  c: "bg-blue-500",    tc: "text-blue-700",    bg: "bg-blue-50"    },
    { l: "Approved",  v: tasks.filter(t => t.status === "approved").length,   c: "bg-emerald-500", tc: "text-emerald-700", bg: "bg-emerald-50" },
    { l: "Rejected",  v: tasks.filter(t => t.status === "rejected").length,   c: "bg-red-500",     tc: "text-red-700",     bg: "bg-red-50"     },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-black text-slate-800">Analytics</h1>
        <p className="text-sm text-slate-500 font-medium">Workforce insights & attrition trends</p>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-6">
        <Stat label="Total Workforce"  value={emps.length}       icon="employees"  iconBg="bg-indigo-100"  iconColor="#4F46E5" />
        <Stat label="Total Resigned"   value={resigns.length}    icon="exit"       iconBg="bg-red-100"     iconColor="#DC2626" />
        <Stat label="Attrition Rate"   value={`${attrRate}%`}    icon="analytics"  iconBg="bg-amber-100"   iconColor="#D97706" />
        <Stat label="Tasks Done"       value={tasks.filter(t => t.status === "approved").length} icon="tasks" iconBg="bg-emerald-100" iconColor="#059669" />
      </div>

      <div className="grid grid-cols-2 gap-5">
        {/* Department Distribution */}
        <Card className="p-5">
          <h3 className="font-black text-slate-800 mb-5">Department Distribution</h3>
          {Object.keys(deptCount).length === 0
            ? <Empty icon="analytics" title="No data" desc="Add employees to see department distribution." />
            : (
              <div className="space-y-3">
                {Object.entries(deptCount).sort((a, b) => b[1] - a[1]).map(([dept, cnt]) => (
                  <div key={dept}>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="font-bold text-slate-700">{dept}</span>
                      <span className="font-black text-slate-800">{cnt}</span>
                    </div>
                    <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${(cnt / maxDC) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )
          }
        </Card>

        {/* Attrition by dept */}
        <Card className="p-5">
          <h3 className="font-black text-slate-800 mb-5">Attrition by Department</h3>
          {Object.keys(deptAttr).length === 0
            ? <Empty icon="analytics" title="No attrition data" desc="Attrition trends appear after resignations." />
            : (
              <div className="space-y-3">
                {Object.entries(deptAttr).sort((a, b) => b[1] - a[1]).map(([dept, cnt]) => (
                  <div key={dept}>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="font-bold text-slate-700">{dept}</span>
                      <span className="font-black text-red-600">{cnt} resigned</span>
                    </div>
                    <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-red-500 rounded-full" style={{ width: `${(cnt / maxDA) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )
          }
        </Card>

        {/* Task breakdown */}
        <Card className="p-5">
          <h3 className="font-black text-slate-800 mb-5">Task Status Breakdown</h3>
          {tasks.length === 0
            ? <Empty icon="tasks" title="No task data" desc="Assign tasks to see analytics." />
            : (
              <div className="grid grid-cols-2 gap-3">
                {taskStats.map(s => (
                  <div key={s.l} className={`p-4 rounded-xl border-2 border-slate-100 ${s.bg}`}>
                    <div className={`w-3 h-3 rounded-full ${s.c} mb-2`} />
                    <p className="text-2xl font-black text-slate-800">{s.v}</p>
                    <p className={`text-sm font-bold ${s.tc}`}>{s.l}</p>
                    <p className="text-xs text-slate-400 font-semibold">{tasks.length > 0 ? Math.round((s.v / tasks.length) * 100) : 0}% of total</p>
                  </div>
                ))}
              </div>
            )
          }
        </Card>

        {/* Leave overview */}
        <Card className="p-5">
          <h3 className="font-black text-slate-800 mb-5">Leave Overview</h3>
          {leaves.length === 0
            ? <Empty icon="leave" title="No leave data" desc="Leave requests will appear here." />
            : (
              <div className="space-y-3">
                {[
                  { l: "Pending",  v: leaves.filter(l => l.status === "pending").length,  c: "bg-amber-500",   bg: "bg-amber-50",   bc: "border-amber-200",   tc: "text-amber-700"   },
                  { l: "Approved", v: leaves.filter(l => l.status === "approved").length, c: "bg-emerald-500", bg: "bg-emerald-50", bc: "border-emerald-200", tc: "text-emerald-700" },
                  { l: "Rejected", v: leaves.filter(l => l.status === "rejected").length, c: "bg-red-500",     bg: "bg-red-50",     bc: "border-red-200",     tc: "text-red-700"     },
                ].map(s => (
                  <div key={s.l} className={`flex items-center justify-between p-3 rounded-xl border-2 ${s.bg} ${s.bc}`}>
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${s.c}`} />
                      <span className="text-sm font-bold text-slate-700">{s.l}</span>
                    </div>
                    <span className={`text-lg font-black ${s.tc}`}>{s.v}</span>
                  </div>
                ))}
              </div>
            )
          }
        </Card>
      </div>

      {/* Resignation reasons */}
      {resigns.length > 0 && (
        <Card className="p-5 mt-5">
          <h3 className="font-black text-slate-800 mb-4">Resignation Reasons</h3>
          <div className="space-y-2">
            {resigns.map((r, i) => {
              const emp = data.users.find(u => u.id === r.userId);
              return (
                <div key={i} className="p-3 rounded-xl bg-slate-50 border-2 border-slate-100 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-red-600 text-xs font-black flex-shrink-0">{emp?.name?.[0]}</div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-slate-800">{emp?.name}</p>
                    <p className="text-xs text-slate-600 font-medium">{r.reason}</p>
                  </div>
                  <span className="text-xs text-slate-400 font-semibold whitespace-nowrap">{formatDate(r.createdAt)}</span>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
};

// ============================================================
// SETTINGS PAGE
// ============================================================
const SettingsPage = ({ data, setData, user, company }) => {
  const [name, setName]   = useState(user.name);
  const [saved, setSaved] = useState(false);

  const save = () => {
    setData(d => ({ ...d, users: d.users.map(u => u.id === user.id ? { ...u, name } : u) }));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-black text-slate-800">Settings</h1>
        <p className="text-sm text-slate-500 font-medium">Manage your account & company details</p>
      </div>

      <div className="grid grid-cols-2 gap-5">
        <Card className="p-6">
          <h3 className="font-black text-slate-800 mb-5">Profile Settings</h3>
          {saved && <Toast type="success" msg="Profile updated!" />}
          <div className="space-y-4">
            <Field label="Full Name" value={name} onChange={setName} />
            <div className="p-3 rounded-xl bg-slate-50 border-2 border-slate-100">
              <p className="text-xs font-black text-slate-400 uppercase tracking-wide mb-1">Email</p>
              <p className="text-sm font-bold text-slate-800">{user.email}</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border-2 border-slate-100">
              <p className="text-xs font-black text-slate-400 uppercase tracking-wide mb-1">Role</p>
              <p className="text-sm font-bold text-slate-800 capitalize">{user.role}</p>
            </div>
            {user.employeeId && user.role !== "admin" && (
              <div className="p-3 rounded-xl bg-indigo-50 border-2 border-indigo-100">
                <p className="text-xs font-black text-indigo-400 uppercase tracking-wide mb-1">Employee ID</p>
                <p className="text-sm font-black text-indigo-700 font-mono">{user.employeeId}</p>
              </div>
            )}
            <Btn onClick={save} className="mt-2">Save Changes</Btn>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="font-black text-slate-800 mb-5">Company Information</h3>
          <div className="space-y-3">
            {[
              { l: "Company Name", v: company.name },
              { l: "Company ID",   v: company.id   },
              { l: "Admin Email",  v: company.adminEmail },
              { l: "Phone",        v: company.phone || "—" },
              { l: "Registered",   v: formatDate(company.createdAt) },
            ].map(row => (
              <div key={row.l} className="p-3 rounded-xl bg-slate-50 border-2 border-slate-100">
                <p className="text-xs font-black text-slate-400 uppercase tracking-wide mb-1">{row.l}</p>
                <p className="text-sm font-bold text-slate-800 break-all">{row.v}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

// ============================================================
// ROOT APP
// ============================================================
export default function App() {
  const [page, setPage]   = useState("login");
  const [active, setActive] = useState("dashboard");
  const [db, setDbRaw]    = useState(() => loadData());

  const setDb = useCallback(upd => {
    setDbRaw(prev => {
      const next = typeof upd === "function" ? upd(prev) : upd;
      saveData(next);
      return next;
    });
  }, []);

  const currentUser    = db.currentUser    ? db.users.find(u => u.id === db.currentUser)       : null;
  const currentCompany = db.currentCompany ? db.companies.find(c => c.id === db.currentCompany) : null;

  const doRegister = (form) => {
    const cid = generateId("CO");
    const uid = generateId("ADM");
    setDb(d => ({
      ...d,
      companies: [...d.companies, { id: cid, name: form.companyName, adminEmail: form.adminEmail, phone: form.phone, adminName: form.adminName, employeeCount: 0, createdAt: new Date().toISOString() }],
      users:     [...d.users,     { id: uid, companyId: cid, name: form.adminName, email: form.adminEmail, phone: form.phone, password: hashPassword(form.password), role: "admin", employeeId: "ADMIN", createdAt: new Date().toISOString() }],
    }));
  };

  const doLogin = (identifier, password) => {
    const u = db.users.find(u =>
      (u.email?.toLowerCase() === identifier.toLowerCase() || u.employeeId?.toLowerCase() === identifier.toLowerCase()) &&
      checkPassword(password, u.password)
    );
    if (!u) return { success: false, message: "Invalid credentials. Please check your email/ID and password." };
    setDb(d => ({ ...d, currentUser: u.id, currentCompany: u.companyId }));
    setPage("app");
    setActive("dashboard");
    return { success: true };
  };

  const doLogout = () => {
    setDb(d => ({ ...d, currentUser: null, currentCompany: null }));
    setPage("login");
    setActive("dashboard");
  };

  if (page === "register") return <RegisterPage onRegister={doRegister} onGoLogin={() => setPage("login")} />;
  if (page !== "app" || !currentUser || !currentCompany) return <LoginPage onLogin={doLogin} onGoRegister={() => setPage("register")} />;

  const isAdmin  = currentUser.role === "admin";
  const shared   = { data: db, setData: setDb, company: currentCompany, user: currentUser };

  const renderPage = () => {
    switch (active) {
      case "dashboard":  return <DashboardPage {...shared} setActive={setActive} />;
      case "employees":  return isAdmin ? <EmployeesPage {...shared} /> : <DashboardPage {...shared} setActive={setActive} />;
      case "tasks":      return <TasksPage {...shared} />;
      case "sop":        return <SOPPage {...shared} />;
      case "leave":      return <LeavePage {...shared} />;
      case "exit":       return isAdmin ? <AdminResignationsPage {...shared} /> : <ResignationPage {...shared} />;
      case "resignation":return <ResignationPage {...shared} />;
      case "clearance":  return <ExitClearancePage {...shared} />;
      case "succession": return isAdmin ? <SuccessionPage {...shared} /> : null;
      case "analytics":  return isAdmin ? <AnalyticsPage {...shared} /> : null;
      case "settings":   return <SettingsPage {...shared} />;
      default:           return <DashboardPage {...shared} setActive={setActive} />;
    }
  };

  return (
    <Layout user={currentUser} company={currentCompany} active={active} setActive={setActive} onLogout={doLogout}>
      {renderPage()}
    </Layout>
  );
}

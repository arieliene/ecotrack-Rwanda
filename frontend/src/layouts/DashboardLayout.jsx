import {
  ArrowUpRight, ClipboardList, Home, Leaf, LogOut, MapPinned,
  Menu, Plus, Recycle, Truck, UsersRound, X,
} from "lucide-react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useState } from "react";
import Brand from "../components/Brand";
import useAuth from "../context/useAuth";

const navigation = {
  resident: [
    { label: "Overview", to: "/resident", icon: Home, end: true },
    { label: "My reports", to: "/resident/reports", icon: ClipboardList },
    { label: "New report", to: "/resident/reports/new", icon: Plus },
  ],
  collector: [
    { label: "Overview", to: "/collector", icon: Home, end: true },
    { label: "My tasks", to: "/collector/tasks", icon: Truck },
  ],
  admin: [
    { label: "Overview", to: "/admin", icon: Home, end: true },
    { label: "All reports", to: "/admin/reports", icon: ClipboardList },
    { label: "Zones", to: "/admin/zones", icon: MapPinned },
    { label: "Collectors", to: "/admin/collectors", icon: UsersRound },
    { label: "Assign collection", to: "/admin/assign", icon: Truck },
  ],
};

const roleLabels = { resident: "Resident portal", collector: "Collection team", admin: "Administration" };
const titles = {
  "/resident": "Your community overview",
  "/resident/reports": "Your reports",
  "/resident/reports/new": "Submit a report",
  "/collector": "Collection overview",
  "/collector/tasks": "Your collection tasks",
  "/admin": "Operations overview",
  "/admin/reports": "Report management",
  "/admin/zones": "Reporting zones",
  "/admin/collectors": "Collector coverage",
  "/admin/assign": "Assign collection",
};

function initials(name = "") {
  return name.split(/\s+/).slice(0, 2).map((part) => part[0] || "").join("").toUpperCase() || "E";
}

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const role = user?.role || "resident";

  function handleLogout() {
    logout();
    toast.success("You’re safely signed out.");
    navigate("/", { replace: true });
  }

  return (
    <div className="dashboard-shell">
      {mobileOpen && <button className="sidebar-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
      <aside className={`dashboard-sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <Brand />
          <button className="mobile-close" type="button" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={19} /></button>
        </div>
        <div className="workspace-label"><span className="workspace-dot" />{roleLabels[role]}</div>
        <nav className="sidebar-nav" aria-label="Main navigation">
          <span className="sidebar-section-label">WORKSPACE</span>
          {navigation[role].map(({ label, to, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={() => setMobileOpen(false)} className={({ isActive }) => `sidebar-link ${isActive ? "sidebar-link-active" : ""}`}>
              <Icon size={17} strokeWidth={1.8} /><span>{label}</span>{label === "New report" && <ArrowUpRight size={13} className="sidebar-link-end" />}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-help"><span><Leaf size={15} /></span><strong>Small actions<br />make a difference.</strong><small>Thanks for caring for your community.</small></div>
          <div className="sidebar-profile">
            <span className="profile-avatar">{initials(user?.name)}</span>
            <span className="profile-meta"><strong>{user?.name || "EcoTrack user"}</strong><small>{roleLabels[role]}</small></span>
            <button type="button" className="logout-button" onClick={handleLogout} aria-label="Sign out"><LogOut size={16} /></button>
          </div>
        </div>
      </aside>
      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <button type="button" className="mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={20} /></button>
          <div className="topbar-title">
            <span>{roleLabels[role]}</span>
            <strong>{titles[location.pathname] || "EcoTrack workspace"}</strong>
          </div>
          <div className="topbar-actions">
            <span className="topbar-status"><i /> Live API</span>
            <span className="topbar-avatar">{initials(user?.name)}</span>
          </div>
        </header>
        <main className="dashboard-content"><Outlet /></main>
        <footer className="dashboard-footer"><span>EcoTrack Rwanda</span><span>Cleaner communities, one action at a time <Recycle size={13} /></span></footer>
      </div>
    </div>
  );
}

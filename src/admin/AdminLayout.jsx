import { useEffect, useState } from "react";
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import Dropdown from "react-bootstrap/Dropdown";
import { toast } from "react-toastify";
import { ROLE_LABELS, useAuth } from "../context/AuthContext";
import { ConfirmProvider, Loading } from "./components/ui";
import { api } from "../lib/api";
import logo from "../assets/images/logo.png";
import "./admin.css";

export const NAV_ITEMS = [
  { to: "/manage/dashboard", label: "Dashboard", icon: "fa-solid fa-gauge-high", end: true },
  { section: "Website content" },
  { to: "/manage/events", label: "Events", icon: "fa-solid fa-calendar-days", permission: "events" },
  { to: "/manage/gallery", label: "Photo Gallery", icon: "fa-solid fa-images", permission: "gallery" },
  { to: "/manage/board-members", label: "Board Members", icon: "fa-solid fa-user-tie", permission: "members" },
  { to: "/manage/resources", label: "Resource Links", icon: "fa-solid fa-link", permission: "resources" },
  { to: "/manage/schedule", label: "Mandir Schedule", icon: "fa-solid fa-clock", permission: "schedule" },
  { section: "Insights" },
  { to: "/manage/traffic", label: "Website Traffic", icon: "fa-solid fa-chart-column", permission: "traffic" },
  { section: "Inbox" },
  { to: "/manage/queries", label: "Connect Queries", icon: "fa-solid fa-envelope-open-text", permission: "queries", badge: "newQueries" },
  { section: "Administration" },
  { to: "/manage/users", label: "Users & Access", icon: "fa-solid fa-users-gear", managersOnly: true },
  { to: "/manage/logs", label: "Activity Logs", icon: "fa-solid fa-clock-rotate-left", permission: "logs" },
];

const initials = (user) =>
  (user?.name || user?.email || "?")
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0].toUpperCase())
    .join("");

export function RequireAuth() {
  const { status } = useAuth();
  const location = useLocation();
  if (status === "loading") return <Loading label="Checking your login…" />;
  if (status !== "authenticated") {
    return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />;
  }
  return <AdminLayout />;
}

/** Shows the page only to users with the permission (or Super Admins). */
export function Guard({ permission, managersOnly, children }) {
  const { can, manageableRoles } = useAuth();
  const allowed = managersOnly ? manageableRoles.length > 0 : !permission || can(permission);
  if (!allowed) {
    return (
      <div className="adm-card adm-empty">
        <i className="fa-solid fa-lock"></i>
        <h3>No access</h3>
        <p>Your account does not have access to this section. Ask a Super Admin if you need it.</p>
        <Link to="/manage/dashboard" className="btn btn-primary">
          Back to dashboard
        </Link>
      </div>
    );
  }
  return children;
}

function AdminLayout() {
  const { user, can, manageableRoles, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [badges, setBadges] = useState({});
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // Keep the "new queries" badge fresh when moving between pages.
  useEffect(() => {
    if (!can("queries")) return;
    api
      .get("/dashboard")
      .then((stats) => setBadges({ newQueries: stats.newQueries }))
      .catch(() => {});
  }, [location.pathname, can]);

  useEffect(() => {
    document.body.classList.add("adm-body");
    return () => document.body.classList.remove("adm-body");
  }, []);

  const visible = NAV_ITEMS.filter((item) => {
    if (item.managersOnly) return manageableRoles.length > 0;
    if (item.permission) return can(item.permission);
    return true;
  }).filter((item, i, list) => !item.section || (list[i + 1] && !list[i + 1].section));

  const handleLogout = async () => {
    // Leave the dashboard first, so the login page does not remember this page for the next person.
    navigate("/login", { replace: true });
    await logout();
    toast.success("You have been logged out");
  };

  return (
    <ConfirmProvider>
      <div className={`adm${menuOpen ? " is-menu-open" : ""}`}>
        <aside className="adm-sidebar" aria-label="Dashboard menu">
          <Link to="/manage/dashboard" className="adm-brand">
            <img src={logo} alt="" />
            <div>
              <strong>Sarnia Hindu Society</strong>
              <span>Management</span>
            </div>
          </Link>
          <nav className="adm-nav">
            {visible.map((item) =>
              item.section ? (
                <div className="adm-nav__label" key={item.section}>
                  {item.section}
                </div>
              ) : (
                <NavLink key={item.to} to={item.to} end={item.end}>
                  <i className={item.icon} aria-hidden="true"></i>
                  {item.label}
                  {item.badge && badges[item.badge] > 0 && <span className="adm-nav__badge">{badges[item.badge]}</span>}
                </NavLink>
              )
            )}
          </nav>
          <div className="adm-sidebar__foot">
            <a href="/" target="_blank" rel="noopener noreferrer">
              <i className="fa-solid fa-arrow-up-right-from-square me-2"></i>View website
            </a>
          </div>
        </aside>
        <div className="adm-backdrop" onClick={() => setMenuOpen(false)} aria-hidden="true" />

        <div className="adm-main">
          <header className="adm-topbar">
            <button type="button" className="adm-topbar__menu" onClick={() => setMenuOpen(true)} aria-label="Open menu">
              <i className="fa-solid fa-bars"></i>
            </button>
            <div className="adm-topbar__spacer" />
            <Dropdown align="end">
              <Dropdown.Toggle as="button" className="adm-user" id="adm-user-menu" bsPrefix="adm-user">
                <span className="adm-avatar">{initials(user)}</span>
                <span className="adm-user__text">
                  {user.name || user.email}
                  <small>{ROLE_LABELS[user.role] ?? user.role}</small>
                </span>
                <i className="fa-solid fa-chevron-down small text-muted"></i>
              </Dropdown.Toggle>
              <Dropdown.Menu>
                <Dropdown.Header>{user.email}</Dropdown.Header>
                <Dropdown.Item as={Link} to="/manage/profile">
                  <i className="fa-solid fa-user-pen me-2"></i>My profile
                </Dropdown.Item>
                <Dropdown.Item href="/" target="_blank">
                  <i className="fa-solid fa-globe me-2"></i>View website
                </Dropdown.Item>
                <Dropdown.Divider />
                <Dropdown.Item as="button" onClick={handleLogout}>
                  <i className="fa-solid fa-right-from-bracket me-2"></i>Log out
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </header>
          <main className="adm-content">
            <Outlet />
          </main>
        </div>
      </div>
    </ConfirmProvider>
  );
}

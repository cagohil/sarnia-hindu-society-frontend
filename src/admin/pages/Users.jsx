import { useState } from "react";
import { Link } from "react-router-dom";
import Modal from "react-bootstrap/Modal";
import { toast } from "react-toastify";
import { api } from "../../lib/api";
import { useFetch } from "../../lib/useFetch";
import { ROLE_LABELS, useAuth } from "../../context/AuthContext";
import { formatDateTime, timeAgo } from "../../lib/format";
import { Badge, ErrorNote, IconButton, Loading, PageHeader, SaveButton, useConfirm } from "../components/ui";

export const PERMISSIONS = [
  { value: "events", label: "Events", hint: "Add and edit event cards" },
  { value: "gallery", label: "Photo Gallery", hint: "Albums and photo uploads" },
  { value: "members", label: "Board Members", hint: "Board of Directors list" },
  { value: "resources", label: "Resource Links", hint: "Resource Links page" },
  { value: "schedule", label: "Mandir Schedule", hint: "Monthly program and notes" },
  { value: "queries", label: "Connect Queries", hint: "Read visitor messages" },
  { value: "traffic", label: "Website Traffic", hint: "Visitor numbers and countries" },
  { value: "logs", label: "Activity Logs", hint: "See what others did (not the Super Admin)", adminOnly: true },
];

const ROLE_INFO = {
  admin: { title: "Admin", text: "Manages the sections you tick below, and can add User accounts." },
  user: { title: "User", text: "Manages only the sections you tick below. Cannot add accounts or see logs." },
};

const ROLE_BADGE = {
  superadmin: { tone: "maroon", icon: "fa-solid fa-crown" },
  admin: { tone: "blue", icon: "fa-solid fa-user-shield" },
  user: { tone: undefined, icon: "fa-solid fa-user" },
};

export function RoleBadge({ role }) {
  const style = ROLE_BADGE[role] ?? ROLE_BADGE.user;
  return (
    <Badge tone={style.tone} icon={style.icon}>
      {ROLE_LABELS[role] ?? role}
    </Badge>
  );
}

const generatePassword = () => {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const values = crypto.getRandomValues(new Uint32Array(12));
  return Array.from(values, (v) => chars[v % chars.length]).join("");
};

function UserForm({ show, user, onClose, onSaved }) {
  const { can, manageableRoles } = useAuth();
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const isNew = !user;

  // You can only hand out sections you have yourself; "Activity Logs" is for Admins only.
  const grantable = PERMISSIONS.filter((p) => can(p.value) && !(p.adminOnly && form.role !== "admin"));
  // Sections this person already has that you cannot change (kept as they are).
  const locked = (user?.permissions ?? []).filter((p) => !can(p));

  const onEnter = () => {
    setShowPassword(false);
    setForm({
      name: user?.name ?? "",
      email: user?.email ?? "",
      password: "",
      role: user?.role ?? manageableRoles[manageableRoles.length - 1] ?? "user",
      permissions: user ? user.permissions : ["events"].filter((p) => can(p)),
      isActive: user?.isActive !== false,
    });
  };

  const togglePermission = (value) =>
    setForm((f) => ({
      ...f,
      permissions: f.permissions.includes(value) ? f.permissions.filter((p) => p !== value) : [...f.permissions, value],
    }));

  const setRole = (role) =>
    setForm((f) => ({
      ...f,
      role,
      // A User can never hold Admin-only sections.
      permissions: role === "user" ? f.permissions.filter((p) => !PERMISSIONS.find((x) => x.value === p)?.adminOnly) : f.permissions,
    }));

  const submit = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return toast.error("Please enter a valid email");
    if (isNew && form.password.length < 8) return toast.error("Password must be at least 8 characters");
    if (!isNew && form.password && form.password.length < 8) return toast.error("New password must be at least 8 characters");
    if (form.permissions.length === 0) return toast.error("Choose at least one section this person can manage");
    setSaving(true);
    try {
      const payload = { ...form };
      if (!payload.password) delete payload.password;
      const saved = isNew ? await api.post("/users", payload) : await api.put(`/users/${user._id}`, payload);
      toast.success(isNew ? "Account created. Share the password with them securely." : "Account saved");
      onSaved(saved, isNew);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal show={show} onHide={onClose} onEnter={onEnter} centered size="lg">
      <form onSubmit={submit} autoComplete="off">
        <Modal.Header closeButton>
          <Modal.Title>{isNew ? "Add account" : `Edit ${user.name || user.email}`}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label" htmlFor="us-name">Name</label>
              <input id="us-name" className="form-control" value={form.name ?? ""} onChange={(e) => setForm({ ...form, name: e.target.value })} autoFocus />
            </div>
            <div className="col-md-6">
              <label className="form-label" htmlFor="us-email">Email (used to log in) *</label>
              <input id="us-email" type="email" className="form-control" value={form.email ?? ""} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="col-md-8">
              <label className="form-label" htmlFor="us-pass">{isNew ? "Password *" : "New password"}</label>
              <div className="input-group">
                <input
                  id="us-pass"
                  type={showPassword ? "text" : "password"}
                  className="form-control"
                  value={form.password ?? ""}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder={isNew ? "At least 8 characters" : "Leave empty to keep the current password"}
                  autoComplete="new-password"
                />
                <button type="button" className="btn btn-light" onClick={() => setShowPassword((v) => !v)} aria-label="Show or hide password">
                  <i className={`fa-regular ${showPassword ? "fa-eye-slash" : "fa-eye"}`}></i>
                </button>
                <button
                  type="button"
                  className="btn btn-light"
                  onClick={() => {
                    setForm({ ...form, password: generatePassword() });
                    setShowPassword(true);
                  }}
                >
                  Generate
                </button>
              </div>
            </div>
            <div className="col-md-4 d-flex align-items-end">
              <div className="form-check form-switch mb-2">
                <input className="form-check-input" type="checkbox" role="switch" id="us-active" checked={form.isActive ?? true} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
                <label className="form-check-label" htmlFor="us-active">Account active</label>
              </div>
            </div>

            {manageableRoles.length > 1 && (
              <div className="col-12">
                <div className="adm-section-title">Account type</div>
                <div className="adm-role-cards">
                  {manageableRoles.map((role) => (
                    <label key={role} className="adm-perm">
                      <input className="form-check-input mt-1" type="radio" name="role" checked={form.role === role} onChange={() => setRole(role)} />
                      <span>
                        <strong>{ROLE_INFO[role].title}</strong>
                        <small>{ROLE_INFO[role].text}</small>
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            <div className="col-12">
              <div className="adm-section-title">Access — what can this {ROLE_INFO[form.role]?.title.toLowerCase() ?? "account"} manage?</div>
              <div className="adm-perm-grid">
                {grantable.map((p) => (
                  <label key={p.value} className="adm-perm">
                    <input className="form-check-input mt-1" type="checkbox" checked={form.permissions?.includes(p.value) ?? false} onChange={() => togglePermission(p.value)} />
                    <span>
                      <strong>{p.label}</strong>
                      <small>{p.hint}</small>
                    </span>
                  </label>
                ))}
              </div>
              {locked.length > 0 && (
                <p className="small text-muted mt-2 mb-0">
                  <i className="fa-solid fa-lock me-1"></i>
                  Also has access to {locked.map((p) => PERMISSIONS.find((x) => x.value === p)?.label ?? p).join(", ")} (given by the Super Admin; you cannot change this).
                </p>
              )}
            </div>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <button type="button" className="btn btn-light" onClick={onClose}>Cancel</button>
          <SaveButton saving={saving}>{isNew ? "Create account" : "Save"}</SaveButton>
        </Modal.Footer>
      </form>
    </Modal>
  );
}

export default function Users() {
  const { user: me, isSuperAdmin, manageableRoles } = useAuth();
  const { data: users, setData, loading, error, reload } = useFetch("/users", { auth: true, initial: [] });
  const [editing, setEditing] = useState(null);
  const confirm = useConfirm();

  const canManage = (u) => u._id !== me._id && manageableRoles.includes(u.role);

  const remove = async (user) => {
    if (!(await confirm({ title: "Delete account?", message: <><strong>{user.email}</strong> will no longer be able to log in. Their past activity stays in the logs.</> }))) return;
    try {
      await api.del(`/users/${user._id}`);
      setData(users.filter((u) => u._id !== user._id));
      toast.success("Account deleted");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const label = (value) => PERMISSIONS.find((p) => p.value === value)?.label ?? value;

  return (
    <>
      <PageHeader
        title="Users & Access"
        subtitle={
          isSuperAdmin
            ? "Who can log in to this dashboard. You can add Admins and Users."
            : "Who can log in to this dashboard. You can add and manage User accounts."
        }
        actions={
          <button type="button" className="btn btn-primary" onClick={() => setEditing({})}>
            <i className="fa-solid fa-user-plus me-2"></i>
            {manageableRoles.length > 1 ? "Add account" : "Add user"}
          </button>
        }
      />
      <ErrorNote error={error} onRetry={reload} />
      {loading && !users.length ? (
        <Loading />
      ) : (
        <div className="adm-card" style={{ overflowX: "auto" }}>
          <table className="adm-table">
            <thead>
              <tr>
                <th>Person</th>
                <th>Type</th>
                <th>Access</th>
                <th>Last login</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>
                    <div className="fw-semibold">
                      {u.name || "—"} {u._id === me._id && <Badge tone="blue">You</Badge>}
                    </div>
                    <div className="small text-muted">{u.email}</div>
                  </td>
                  <td>
                    <RoleBadge role={u.role} />
                    {!u.isActive && (
                      <div className="mt-1">
                        <Badge tone="red" icon="fa-solid fa-ban">Disabled</Badge>
                      </div>
                    )}
                  </td>
                  <td style={{ maxWidth: 320 }}>
                    {u.role === "superadmin" ? (
                      <span className="small text-muted">Everything</span>
                    ) : u.permissions.length ? (
                      <div className="d-flex flex-wrap gap-1">
                        {u.permissions.map((p) => (
                          <Badge key={p}>{label(p)}</Badge>
                        ))}
                      </div>
                    ) : (
                      <span className="small text-danger">No sections</span>
                    )}
                  </td>
                  <td className="small text-nowrap" title={formatDateTime(u.lastLoginAt)}>
                    {u.lastLoginAt ? timeAgo(u.lastLoginAt) : <span className="text-muted">Never</span>}
                  </td>
                  <td>
                    <div className="adm-row__actions justify-content-end">
                      {u._id === me._id ? (
                        <Link to="/manage/profile" className="btn btn-sm btn-light">
                          My profile
                        </Link>
                      ) : (
                        <>
                          {u.role !== "superadmin" && (
                            <Link to={`/manage/logs?user=${u._id}`} className="adm-icon-btn" title="View activity" aria-label="View activity">
                              <i className="fa-solid fa-clock-rotate-left"></i>
                            </Link>
                          )}
                          {canManage(u) ? (
                            <>
                              <IconButton icon="fa-solid fa-pen" label="Edit" onClick={() => setEditing(u)} />
                              <IconButton icon="fa-solid fa-trash" label="Delete" danger onClick={() => remove(u)} />
                            </>
                          ) : (
                            <span className="small text-muted" title="Only the Super Admin can change this account">
                              <i className="fa-solid fa-lock"></i>
                            </span>
                          )}
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <UserForm
        show={editing !== null}
        user={editing?._id ? editing : null}
        onClose={() => setEditing(null)}
        onSaved={(saved, isNew) => {
          setData(isNew ? [...users, saved] : users.map((u) => (u._id === saved._id ? saved : u)));
          setEditing(null);
        }}
      />
    </>
  );
}

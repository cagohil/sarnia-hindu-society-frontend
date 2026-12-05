import { useState } from "react";
import { toast } from "react-toastify";
import { api } from "../../lib/api";
import { useAuth } from "../../context/AuthContext";
import { PageHeader, SaveButton, Badge } from "../components/ui";
import { PERMISSIONS, RoleBadge } from "./Users";

export default function Profile() {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user.name ?? "");
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [saving, setSaving] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    if (passwords.newPassword) {
      if (passwords.newPassword.length < 8) return toast.error("New password must be at least 8 characters");
      if (passwords.newPassword !== passwords.confirm) return toast.error("The new passwords do not match");
      if (!passwords.currentPassword) return toast.error("Enter your current password to change it");
    }
    setSaving(true);
    try {
      const updated = await api.put("/auth/profile", {
        name,
        ...(passwords.newPassword && { currentPassword: passwords.currentPassword, newPassword: passwords.newPassword }),
      });
      setUser(updated);
      setPasswords({ currentPassword: "", newPassword: "", confirm: "" });
      toast.success(passwords.newPassword ? "Profile and password updated" : "Profile updated");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader title="My profile" subtitle={user.email} />
      <div className="row g-4">
        <div className="col-lg-7">
          <form className="adm-card" onSubmit={save}>
            <div className="adm-card__body">
              <div className="adm-section-title">Your details</div>
              <div className="mb-4">
                <label className="form-label" htmlFor="pf-name">Name</label>
                <input id="pf-name" className="form-control" value={name} onChange={(e) => setName(e.target.value)} />
              </div>

              <div className="adm-section-title">Change password</div>
              <div className="mb-3">
                <label className="form-label" htmlFor="pf-current">Current password</label>
                <input id="pf-current" type="password" autoComplete="current-password" className="form-control" value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} />
              </div>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label" htmlFor="pf-new">New password</label>
                  <input id="pf-new" type="password" autoComplete="new-password" className="form-control" value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} />
                </div>
                <div className="col-md-6">
                  <label className="form-label" htmlFor="pf-confirm">Repeat new password</label>
                  <input id="pf-confirm" type="password" autoComplete="new-password" className="form-control" value={passwords.confirm} onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })} />
                </div>
              </div>
            </div>
            <div className="adm-card__body pt-0 text-end">
              <SaveButton saving={saving}>Save</SaveButton>
            </div>
          </form>
        </div>
        <div className="col-lg-5">
          <div className="adm-card">
            <div className="adm-card__body">
              <div className="adm-section-title">Your access</div>
              <p className="mb-2">
                <RoleBadge role={user.role} />
              </p>
              <div className="d-flex flex-wrap gap-1">
                {PERMISSIONS.filter((p) => user.permissions.includes(p.value)).map((p) => (
                  <Badge key={p.value} tone="green" icon="fa-solid fa-check">{p.label}</Badge>
                ))}
              </div>
              {user.role !== "superadmin" && <p className="small text-muted mt-3 mb-0">Need access to another section? Ask {user.role === "user" ? "an Admin or the Super Admin" : "the Super Admin"}.</p>}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

import { useState } from "react";
import Modal from "react-bootstrap/Modal";
import { toast } from "react-toastify";
import { api } from "../../lib/api";
import { useFetch } from "../../lib/useFetch";
import { mediaUrl } from "../../lib/media";
import { uploadSingleImage } from "../components/ImagePicker";
import { SortableList } from "../components/Sortable";
import { Badge, EmptyState, ErrorNote, IconButton, Loading, PageHeader, SaveButton, useConfirm } from "../components/ui";

const DESIGNATIONS = ["President", "Vice President", "Secretary", "Treasurer", "Director", "Priest", "Coordinator"];

const initials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0].toUpperCase())
    .join("");

export function MemberAvatar({ member, size = 56 }) {
  return member.photo ? (
    <img className="adm-thumb adm-thumb--round" src={mediaUrl(member.photo)} alt="" style={{ width: size, height: size }} />
  ) : (
    <span className="adm-avatar" style={{ width: size, height: size, fontSize: size / 3 }}>
      {initials(member.name)}
    </span>
  );
}

function MemberForm({ show, member, onClose, onSaved }) {
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const onEnter = () =>
    setForm({
      name: member?.name ?? "",
      designation: member?.designation ?? "",
      about: member?.about ?? "",
      photo: member?.photo ?? "",
      photoId: member?.photoId ?? "",
      isActive: member?.isActive !== false,
    });

  const choosePhoto = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const { url, publicId } = await uploadSingleImage(file, "members");
      setForm((f) => ({ ...f, photo: url, photoId: publicId }));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name?.trim()) return toast.error("Please enter a name");
    setSaving(true);
    try {
      const saved = member ? await api.put(`/members/${member._id}`, form) : await api.post("/members", form);
      toast.success(member ? "Member saved" : "Member added");
      onSaved(saved, !member);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal show={show} onHide={onClose} onEnter={onEnter} centered>
      <form onSubmit={submit}>
        <Modal.Header closeButton>
          <Modal.Title>{member ? "Edit board member" : "Add board member"}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="w-100">
            <div className="d-flex align-items-center gap-3 mb-3">
              <MemberAvatar member={form} size={72} />
              <div className="d-flex flex-wrap gap-2">
                <label className="btn btn-light btn-sm mb-0">
                  <i className={`fa-solid ${uploading ? "fa-spinner fa-spin" : "fa-camera"} me-2`}></i>
                  {form.photo ? "Change photo" : "Add photo"}
                  <input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => choosePhoto(e.target.files?.[0])} disabled={uploading} />
                </label>
                {form.photo && (
                  <button type="button" className="btn btn-light btn-sm" onClick={() => setForm({ ...form, photo: "", photoId: "" })}>
                    Remove photo
                  </button>
                )}
              </div>
            </div>
            <div className="mb-3">
              <label className="form-label" htmlFor="mb-name">Full name *</label>
              <input id="mb-name" className="form-control" value={form.name ?? ""} onChange={(e) => setForm({ ...form, name: e.target.value })} autoFocus />
            </div>
            <div className="mb-3">
              <label className="form-label" htmlFor="mb-role">Designation</label>
              <input id="mb-role" className="form-control" list="mb-roles" value={form.designation ?? ""} onChange={(e) => setForm({ ...form, designation: e.target.value })} placeholder="President" />
              <datalist id="mb-roles">
                {DESIGNATIONS.map((d) => (
                  <option key={d} value={d} />
                ))}
              </datalist>
            </div>
            <div className="mb-3">
              <label className="form-label" htmlFor="mb-about">About <span className="text-muted fw-normal">(optional)</span></label>
              <textarea id="mb-about" rows={3} className="form-control" value={form.about ?? ""} onChange={(e) => setForm({ ...form, about: e.target.value })} />
            </div>
            <div className="form-check form-switch">
              <input className="form-check-input" type="checkbox" role="switch" id="mb-active" checked={form.isActive ?? true} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
              <label className="form-check-label" htmlFor="mb-active">Show on the Board of Directors page</label>
            </div>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <button type="button" className="btn btn-light" onClick={onClose}>Cancel</button>
          <SaveButton saving={saving} disabled={uploading}>{member ? "Save" : "Add member"}</SaveButton>
        </Modal.Footer>
      </form>
    </Modal>
  );
}

export default function BoardMembers() {
  const { data: members, setData, loading, error, reload } = useFetch("/members/manage", { auth: true, initial: [] });
  const [editing, setEditing] = useState(null); // null = closed, {} = new, member = edit
  const confirm = useConfirm();

  const reorder = async (next) => {
    const previous = members;
    setData(next);
    try {
      await api.put("/members/reorder", { ids: next.map((m) => m._id) });
      toast.success("Order saved");
    } catch (err) {
      setData(previous);
      toast.error(err.message);
    }
  };

  const remove = async (member) => {
    if (!(await confirm({ title: "Remove board member?", message: <><strong>{member.name}</strong> will be removed from the website.</> }))) return;
    try {
      await api.del(`/members/${member._id}`);
      setData(members.filter((m) => m._id !== member._id));
      toast.success("Member removed");
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <>
      <PageHeader
        title="Board Members"
        subtitle="Shown on the Board of Directors page in this order."
        actions={
          <button type="button" className="btn btn-primary" onClick={() => setEditing({})}>
            <i className="fa-solid fa-user-plus me-2"></i>Add member
          </button>
        }
      />
      <ErrorNote error={error} onRetry={reload} />
      {loading && !members.length ? (
        <Loading />
      ) : members.length === 0 ? (
        <div className="adm-card">
          <EmptyState icon="fa-solid fa-user-tie" title="No board members yet" action={<button type="button" className="btn btn-primary" onClick={() => setEditing({})}>Add member</button>} />
        </div>
      ) : (
        <>
          <div className="adm-hint">
            <i className="fa-solid fa-up-down-left-right"></i>
            Drag <i className="fa-solid fa-grip-vertical"></i> to change the order (for example, President first).
          </div>
          <SortableList
            items={members}
            onReorder={reorder}
            renderItem={(member, handle) => (
              <div className="adm-row">
                {handle}
                <MemberAvatar member={member} />
                <div className="adm-row__main">
                  <div className="adm-row__title">{member.name}</div>
                  <div className="adm-row__meta">{member.designation || "—"}</div>
                </div>
                {member.isActive === false && <Badge tone="red" icon="fa-solid fa-eye-slash">Hidden</Badge>}
                <div className="adm-row__actions">
                  <IconButton icon="fa-solid fa-pen" label="Edit" onClick={() => setEditing(member)} />
                  <IconButton icon="fa-solid fa-trash" label="Remove" danger onClick={() => remove(member)} />
                </div>
              </div>
            )}
          />
        </>
      )}

      <MemberForm
        show={editing !== null}
        member={editing?._id ? editing : null}
        onClose={() => setEditing(null)}
        onSaved={(saved, isNew) => {
          setData(isNew ? [saved, ...members] : members.map((m) => (m._id === saved._id ? saved : m)));
          setEditing(null);
        }}
      />
    </>
  );
}

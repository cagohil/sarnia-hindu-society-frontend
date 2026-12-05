import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { api } from "../../lib/api";
import { useFetch } from "../../lib/useFetch";
import { SortableList } from "../components/Sortable";
import { EmptyState, ErrorNote, IconButton, Loading, PageHeader, SaveButton, useConfirm } from "../components/ui";

function ScheduleRow({ item, handle, onSave, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({ title: item.title, time: item.time });

  const save = async (e) => {
    e.preventDefault();
    if (!draft.title.trim()) return toast.error("Activity name is required");
    await onSave(item, draft);
    setEditing(false);
  };

  if (editing) {
    return (
      <form className="adm-row" onSubmit={save}>
        {handle}
        <input className="form-control" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} aria-label="Activity" autoFocus />
        <input className="form-control" style={{ maxWidth: 150 }} value={draft.time} onChange={(e) => setDraft({ ...draft, time: e.target.value })} aria-label="Time" />
        <div className="adm-row__actions">
          <button type="submit" className="btn btn-primary btn-sm">Save</button>
          <button type="button" className="btn btn-light btn-sm" onClick={() => { setDraft({ title: item.title, time: item.time }); setEditing(false); }}>
            Cancel
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="adm-row">
      {handle}
      <div className="adm-row__main">
        <div className="adm-row__title">{item.title}</div>
      </div>
      <span className="adm-badge" style={{ fontSize: "0.85rem" }}>
        <i className="fa-regular fa-clock"></i>
        {item.time || "—"}
      </span>
      <div className="adm-row__actions">
        <IconButton icon="fa-solid fa-pen" label="Edit" onClick={() => setEditing(true)} />
        <IconButton icon="fa-solid fa-trash" label="Delete" danger onClick={() => onDelete(item)} />
      </div>
    </div>
  );
}

export default function Schedule() {
  const { data, setData, loading, error, reload } = useFetch("/schedules", { auth: true });
  const [newItem, setNewItem] = useState({ title: "", time: "" });
  const [page, setPage] = useState({ intro: "", notes: [] });
  const [savingPage, setSavingPage] = useState(false);
  const confirm = useConfirm();
  const items = data?.items ?? [];

  useEffect(() => {
    if (data) setPage({ intro: data.intro ?? "", notes: data.notes?.length ? data.notes : [""] });
  }, [data]);

  const setItems = (next) => setData((d) => ({ ...d, items: next }));

  const add = async (e) => {
    e.preventDefault();
    if (!newItem.title.trim()) return toast.error("Enter the activity name");
    try {
      const created = await api.post("/schedules", newItem);
      // New items go to the top on the server; show them at the end and save that order.
      const next = [...items, created];
      setItems(next);
      await api.put("/schedules/reorder", { ids: next.map((i) => i._id) });
      setNewItem({ title: "", time: "" });
      toast.success("Activity added");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const save = async (item, draft) => {
    try {
      const updated = await api.put(`/schedules/${item._id}`, draft);
      setItems(items.map((i) => (i._id === item._id ? updated : i)));
      toast.success("Saved");
    } catch (err) {
      toast.error(err.message);
      throw err;
    }
  };

  const remove = async (item) => {
    if (!(await confirm({ title: "Delete activity?", message: <><strong>{item.title}</strong> will be removed from the schedule.</> }))) return;
    try {
      await api.del(`/schedules/${item._id}`);
      setItems(items.filter((i) => i._id !== item._id));
      toast.success("Deleted");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const reorder = async (next) => {
    const previous = items;
    setItems(next);
    try {
      await api.put("/schedules/reorder", { ids: next.map((i) => i._id) });
    } catch (err) {
      setItems(previous);
      toast.error(err.message);
    }
  };

  const savePage = async (e) => {
    e.preventDefault();
    setSavingPage(true);
    try {
      const saved = await api.put("/schedules/page", { intro: page.intro, notes: page.notes });
      setData((d) => ({ ...d, ...saved }));
      toast.success("Intro and notes saved");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingPage(false);
    }
  };

  if (loading && !data) return <Loading />;

  return (
    <>
      <PageHeader title="Mandir Schedule" subtitle="The monthly Sunday program shown on the Monthly Mandir Schedule page." />
      <ErrorNote error={error} onRetry={reload} />

      <div className="row g-4">
        <div className="col-xl-7">
          <div className="adm-card">
            <div className="adm-card__head">
              <h2>Program</h2>
              <span className="small text-muted">Drag to reorder</span>
            </div>
            <div className="adm-card__body">
              {items.length === 0 ? (
                <EmptyState icon="fa-regular fa-clock" title="No activities yet" text="Add the first activity below." />
              ) : (
                <SortableList
                  items={items}
                  onReorder={reorder}
                  renderItem={(item, handle) => <ScheduleRow item={item} handle={handle} onSave={save} onDelete={remove} />}
                />
              )}

              <form className="adm-row mt-3" style={{ borderStyle: "dashed", background: "#fffaf2" }} onSubmit={add}>
                <i className="fa-solid fa-plus text-muted ms-2"></i>
                <input className="form-control" placeholder="Activity (e.g. Bhajan / Aarti)" value={newItem.title} onChange={(e) => setNewItem({ ...newItem, title: e.target.value })} aria-label="New activity" />
                <input className="form-control" style={{ maxWidth: 150 }} placeholder="11:30 AM" value={newItem.time} onChange={(e) => setNewItem({ ...newItem, time: e.target.value })} aria-label="Time" />
                <button type="submit" className="btn btn-primary">Add</button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-xl-5">
          <form className="adm-card" onSubmit={savePage}>
            <div className="adm-card__head">
              <h2>Intro &amp; notes</h2>
            </div>
            <div className="adm-card__body">
              <label className="form-label" htmlFor="sc-intro">Intro text</label>
              <textarea id="sc-intro" rows={3} className="form-control mb-3" value={page.intro} onChange={(e) => setPage({ ...page, intro: e.target.value })} />

              <span className="form-label d-block">Notes</span>
              {page.notes.map((note, i) => (
                <div className="d-flex gap-2 mb-2" key={i}>
                  <textarea rows={2} className="form-control" value={note} aria-label={`Note ${i + 1}`} onChange={(e) => setPage({ ...page, notes: page.notes.map((n, j) => (j === i ? e.target.value : n)) })} />
                  <IconButton icon="fa-solid fa-xmark" label="Remove note" danger onClick={() => setPage({ ...page, notes: page.notes.filter((_, j) => j !== i) })} />
                </div>
              ))}
              <button type="button" className="btn btn-light btn-sm" onClick={() => setPage({ ...page, notes: [...page.notes, ""] })}>
                <i className="fa-solid fa-plus me-1"></i>Add note
              </button>
            </div>
            <div className="adm-card__body pt-0 text-end">
              <SaveButton saving={savingPage}>Save intro &amp; notes</SaveButton>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

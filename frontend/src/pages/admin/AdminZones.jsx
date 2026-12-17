import { Check, MapPinned, Pencil, Plus, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import ConfirmDialog from "../../components/ConfirmDialog";
import { EmptyState, ErrorNotice, PageHeading, PageLoader } from "../../components/ui";
import api, { getApiError } from "../../services/api";

const blankZone = { name: "", sector: "", district: "", description: "" };

export default function AdminZones() {
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [form, setForm] = useState(blankZone);
  const [editingId, setEditingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadZones = useCallback(async () => {
    try {
      const { data } = await api.get("/api/zones");
      setZones(data.data);
      setError("");
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { loadZones(); }, [loadZones]);

  function resetForm() {
    setForm(blankZone);
    setEditingId(null);
    setFormError("");
  }

  async function submitZone(event) {
    event.preventDefault();
    if (form.name.trim().length < 2 || form.sector.trim().length < 2 || form.district.trim().length < 2) {
      setFormError("Name, sector, and district must each contain at least 2 characters.");
      return;
    }
    setSaving(true);
    setFormError("");
    const payload = {
      name: form.name.trim(),
      sector: form.sector.trim(),
      district: form.district.trim(),
      description: form.description.trim() || null,
    };
    try {
      if (editingId) {
        await api.put(`/api/zones/${editingId}`, payload);
        toast.success("Reporting zone updated.");
      } else {
        await api.post("/api/zones", payload);
        toast.success("Reporting zone created.");
      }
      resetForm();
      await loadZones();
    } catch (requestError) {
      setFormError(getApiError(requestError));
    } finally {
      setSaving(false);
    }
  }

  function beginEdit(zone) {
    setForm({
      name: zone.name,
      sector: zone.sector,
      district: zone.district,
      description: zone.description || "",
    });
    setEditingId(zone.id);
    setFormError("");
    document.getElementById("zone-name")?.focus();
  }

  async function deleteZone() {
    setDeleting(true);
    try {
      await api.delete(`/api/zones/${deleteTarget.id}`);
      toast.success("Reporting zone deleted.");
      setDeleteTarget(null);
      await loadZones();
    } catch (requestError) {
      toast.error(getApiError(requestError));
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  if (loading) return <PageLoader label="Loading reporting zones…" />;
  if (error) {
    return (
      <>
        <PageHeading eyebrow="SERVICE COVERAGE" title="Reporting zones" description="Manage the locations residents can choose when submitting a waste report." />
        <ErrorNotice message={error} onRetry={() => { setLoading(true); loadZones(); }} />
      </>
    );
  }

  return (
    <>
      <PageHeading eyebrow="SERVICE COVERAGE" title="Reporting zones" description="Manage the locations residents can choose when submitting a waste report." action={<span className="zone-count-badge"><MapPinned size={14} /> {zones.length} zones</span>} />
      <div className="zones-layout">
        <section className="dashboard-panel zones-list-panel">
          <div className="panel-heading"><div><span className="eyebrow"><span /> COVERAGE</span><h2>Available zones</h2></div></div>
          {zones.length ? (
            <div className="zones-list">
              {zones.map((zone) => (
                <article className="zone-row" key={zone.id}>
                  <span className="zone-row-icon"><MapPinned size={17} /></span>
                  <div className="zone-row-info"><strong>{zone.name}</strong><span>{zone.sector} · {zone.district}</span>{zone.description && <small>{zone.description}</small>}</div>
                  <div className="zone-row-actions"><button type="button" className="icon-action" onClick={() => beginEdit(zone)} aria-label={`Edit ${zone.name}`}><Pencil size={14} /></button><button type="button" className="icon-action icon-action-danger" onClick={() => setDeleteTarget(zone)} aria-label={`Delete ${zone.name}`}><Trash2 size={14} /></button></div>
                </article>
              ))}
            </div>
          ) : <EmptyState title="No zones have been added." description="Create a reporting zone so residents can identify where an issue is located." />}
        </section>
        <section className="dashboard-panel zone-form-panel">
          <div className="panel-heading"><div><span className="eyebrow"><span /> {editingId ? "EDIT COVERAGE" : "ADD COVERAGE"}</span><h2>{editingId ? "Update a zone" : "Create a zone"}</h2></div>{editingId && <button className="icon-action" type="button" onClick={resetForm} aria-label="Cancel editing"><X size={15} /></button>}</div>
          <form onSubmit={submitZone} className="zone-form">
            <div className="field-group"><label htmlFor="zone-name">Zone name <span>*</span></label><input id="zone-name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} minLength={2} maxLength={100} placeholder="e.g. Nyamirambo Central" required /></div>
            <div className="field-group"><label htmlFor="zone-sector">Sector <span>*</span></label><input id="zone-sector" value={form.sector} onChange={(event) => setForm({ ...form, sector: event.target.value })} minLength={2} maxLength={100} placeholder="e.g. Nyamirambo" required /></div>
            <div className="field-group"><label htmlFor="zone-district">District <span>*</span></label><input id="zone-district" value={form.district} onChange={(event) => setForm({ ...form, district: event.target.value })} minLength={2} maxLength={100} placeholder="e.g. Nyarugenge" required /></div>
            <div className="field-group"><label htmlFor="zone-description">Description <span>Optional</span></label><textarea id="zone-description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} maxLength={500} rows={3} placeholder="A short note to help residents identify the zone." /></div>
            {formError && <div className="form-error" role="alert">{formError}</div>}
            <button className="button button-dark zone-submit" type="submit" disabled={saving}>{saving ? <><span className="spinner spinner-light" /> Saving…</> : editingId ? <><Check size={15} /> Save changes</> : <><Plus size={15} /> Create zone</>}</button>
          </form>
        </section>
      </div>
      {deleteTarget && <ConfirmDialog title={`Delete ${deleteTarget.name}?`} description="A zone referenced by existing reports cannot be deleted. The API will preserve data integrity and explain if this zone is in use." confirmLabel="Delete zone" destructive busy={deleting} onCancel={() => !deleting && setDeleteTarget(null)} onConfirm={deleteZone} />}
    </>
  );
}

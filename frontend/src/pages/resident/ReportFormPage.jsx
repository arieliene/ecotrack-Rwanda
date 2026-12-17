import { ArrowLeft, ArrowRight, Check, MapPin, Recycle } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { ErrorNotice, PageHeading, PageLoader } from "../../components/ui";
import api, { getApiError } from "../../services/api";

const initialForm = {
  zone_id: "",
  category: "",
  description: "",
  location: "",
  priority: "medium",
};

const categories = [
  ["household", "Household waste"],
  ["plastic", "Plastic"],
  ["organic", "Organic waste"],
  ["hazardous", "Hazardous waste"],
  ["construction", "Construction waste"],
];

export default function ReportFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const [zones, setZones] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadFormData = useCallback(async () => {
    try {
      const requests = [api.get("/api/zones")];
      if (isEditing) requests.push(api.get(`/api/reports/${id}`));
      const [zoneResponse, reportResponse] = await Promise.all(requests);
      setZones(zoneResponse.data.data);
      if (reportResponse) {
        const report = reportResponse.data.data;
        setForm({
          zone_id: String(report.zone_id),
          category: report.category,
          description: report.description,
          location: report.location,
          priority: report.priority,
        });
      }
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setLoading(false);
    }
  }, [id, isEditing]);

  useEffect(() => { loadFormData(); }, [loadFormData]);
  function retryFormData() {
    setLoading(true);
    setError("");
    loadFormData();
  }

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (!form.zone_id) return setError("Choose the zone where the waste was found.");
    if (!form.category) return setError("Choose a waste category.");
    if (form.description.trim().length < 10) return setError("Describe the issue in at least 10 characters.");
    if (form.location.trim().length < 3) return setError("Enter a more specific location.");

    setSaving(true);
    const payload = {
      zone_id: Number(form.zone_id),
      category: form.category,
      description: form.description.trim(),
      location: form.location.trim(),
      priority: form.priority,
    };
    try {
      const response = isEditing
        ? await api.put(`/api/reports/${id}`, payload)
        : await api.post("/api/reports", payload);
      const reportId = response.data.data.id;
      toast.success(isEditing ? "Your report has been updated." : "Your report has been submitted.");
      navigate(`/resident/reports/${reportId}`, { replace: true });
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <PageLoader label={isEditing ? "Loading report for editing…" : "Loading reporting zones…"} />;
  if (error && !zones.length) return <ErrorNotice message={error} onRetry={retryFormData} />;

  return (
    <>
      <PageHeading
        eyebrow={isEditing ? "UPDATE YOUR SUBMISSION" : "COMMUNITY REPORTING"}
        title={isEditing ? "Edit your report" : "Report a waste issue"}
        description={isEditing ? "Keep the details accurate so the team can respond." : "A clear location and description help your local team respond sooner."}
      />
      {error && <div className="form-page-error"><ErrorNotice message={error} /></div>}
      <div className="report-form-layout">
        <form className="dashboard-panel report-form" onSubmit={handleSubmit}>
          <div className="form-section-title"><span className="form-section-icon"><MapPin size={16} /></span><div><h2>Where is the issue?</h2><p>Choose a reporting zone and describe the location.</p></div></div>
          <div className="field-group">
            <label htmlFor="zone_id">Reporting zone <span>*</span></label>
            <select id="zone_id" name="zone_id" value={form.zone_id} onChange={updateField} required>
              <option value="">Select a zone</option>
              {zones.map((zone) => <option key={zone.id} value={zone.id}>{zone.name} · {zone.sector}</option>)}
            </select>
            {!zones.length && <small className="field-hint">No reporting zones are currently available. Contact an administrator.</small>}
          </div>
          <div className="field-group">
            <label htmlFor="location">Specific location <span>*</span></label>
            <input id="location" name="location" value={form.location} onChange={updateField} placeholder="Street, landmark or nearby facility" minLength={3} maxLength={255} required />
            <small className="field-hint">Use a landmark or street name that a collection team can recognize.</small>
          </div>
          <div className="form-section-title form-section-spaced"><span className="form-section-icon"><Recycle size={16} /></span><div><h2>What needs attention?</h2><p>Tell us what you found and how urgent it is.</p></div></div>
          <div className="field-group">
            <label htmlFor="category">Waste category <span>*</span></label>
            <select id="category" name="category" value={form.category} onChange={updateField} required>
              <option value="">Select a category</option>
              {categories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
          <div className="field-group">
            <label htmlFor="description">Describe the issue <span>*</span></label>
            <textarea id="description" name="description" value={form.description} onChange={updateField} placeholder="What kind of waste is present? How much, and what is happening nearby?" minLength={10} maxLength={1000} rows={5} required />
            <small className="field-hint field-hint-count">{form.description.length}/1000 characters</small>
          </div>
          <div className="field-group">
            <label htmlFor="priority">Priority</label>
            <select id="priority" name="priority" value={form.priority} onChange={updateField}>
              <option value="low">Low · Can wait</option>
              <option value="medium">Medium · Needs attention</option>
              <option value="high">High · Prompt response needed</option>
              <option value="urgent">Urgent · Immediate attention</option>
            </select>
          </div>
          <div className="form-actions">
            <Link className="button button-outline" to={isEditing ? `/resident/reports/${id}` : "/resident/reports"}><ArrowLeft size={15} /> Cancel</Link>
            <button type="submit" className="button button-dark" disabled={saving || !zones.length}>
              {saving ? <><span className="spinner spinner-light" /> Saving…</> : <>{isEditing ? "Save changes" : "Submit report"} <ArrowRight size={16} /></>}
            </button>
          </div>
        </form>
        <aside className="form-aside">
          <div className="form-aside-photo"><img src="/images/recycling-sort.jpg" alt="Separated materials ready for responsible collection" /></div>
          <div className="form-aside-note"><span><Check size={15} /></span><div><strong>Helpful reports get action.</strong><p>Include a recognizable landmark and a clear description. Your report goes directly to the EcoTrack team.</p></div></div>
        </aside>
      </div>
    </>
  );
}

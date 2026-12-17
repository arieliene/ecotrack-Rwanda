import { MapPinned, Save, UsersRound } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { EmptyState, ErrorNotice, PageHeading, PageLoader } from "../../components/ui";
import api, { getApiError } from "../../services/api";

function zoneIds(collector) {
  return collector.zones.map((zone) => zone.id).sort((a, b) => a - b);
}

function sameIds(first, second) {
  return first.length === second.length && first.every((id, index) => id === second[index]);
}

export default function AdminCollectors() {
  const [collectors, setCollectors] = useState([]);
  const [zones, setZones] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [error, setError] = useState("");

  const loadCoverage = useCallback(async () => {
    try {
      const [collectorsResponse, zonesResponse] = await Promise.all([
        api.get("/api/collectors"),
        api.get("/api/zones")
      ]);
      const loadedCollectors = collectorsResponse.data.data;
      setCollectors(loadedCollectors);
      setZones(zonesResponse.data.data);
      setDrafts(Object.fromEntries(
        loadedCollectors.map((collector) => [collector.id, zoneIds(collector)])
      ));
      setError("");
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadCoverage(); }, [loadCoverage]);

  function toggleZone(collectorId, zoneId, checked) {
    setDrafts((current) => {
      const selected = current[collectorId] || [];
      const next = checked
        ? [...selected, zoneId]
        : selected.filter((id) => id !== zoneId);
      return { ...current, [collectorId]: next.sort((a, b) => a - b) };
    });
  }

  async function saveCoverage(collector) {
    const selectedZones = drafts[collector.id] || [];
    setSavingId(collector.id);
    try {
      const { data } = await api.put(`/api/collectors/${collector.id}/zones`, {
        zone_ids: selectedZones
      });
      setCollectors((current) => current.map((item) => item.id === collector.id ? data.data : item));
      setDrafts((current) => ({ ...current, [collector.id]: zoneIds(data.data) }));
      toast.success(`Zone coverage updated for ${collector.name}.`);
    } catch (requestError) {
      toast.error(getApiError(requestError));
    } finally {
      setSavingId(null);
    }
  }

  if (loading) return <PageLoader label="Loading collector coverage…" />;
  if (error) {
    return (
      <>
        <PageHeading eyebrow="COLLECTION TEAM" title="Collector coverage" description="Set the reporting zones each collector can serve." />
        <ErrorNotice message={error} onRetry={() => { setLoading(true); loadCoverage(); }} />
      </>
    );
  }

  return (
    <>
      <PageHeading
        eyebrow="COLLECTION TEAM"
        title="Collector coverage"
        description="Assign one or more reporting zones to each collector. Task assignment will only offer collectors who cover the report’s zone."
        action={<span className="zone-count-badge"><UsersRound size={14} /> {collectors.length} collectors</span>}
      />
      {!collectors.length ? (
        <section className="dashboard-panel">
          <EmptyState title="No collector accounts found." description="Collector accounts must exist before zone coverage can be configured." />
        </section>
      ) : !zones.length ? (
        <section className="dashboard-panel">
          <EmptyState title="No reporting zones are available." description="Create reporting zones before assigning coverage to collectors." />
        </section>
      ) : (
        <section className="collector-coverage-list" aria-label="Collector zone coverage">
          {collectors.map((collector) => {
            const selectedZones = drafts[collector.id] || [];
            const hasChanges = !sameIds(selectedZones, zoneIds(collector));
            const isSaving = savingId === collector.id;

            return (
              <article className="dashboard-panel collector-coverage-card" key={collector.id}>
                <header className="collector-card-header">
                  <span className="collector-avatar"><UsersRound size={18} /></span>
                  <div className="collector-identity">
                    <h2>{collector.name}</h2>
                    <span>{collector.email}</span>
                  </div>
                  <span className="collector-zone-count">
                    <MapPinned size={13} /> {selectedZones.length} {selectedZones.length === 1 ? "zone" : "zones"}
                  </span>
                </header>
                <fieldset className="collector-zone-options">
                  <legend>Zones this collector can serve</legend>
                  <div className="collector-zone-grid">
                    {zones.map((zone) => (
                      <label
                        className={selectedZones.includes(zone.id) ? "collector-zone-option collector-zone-option-selected" : "collector-zone-option"}
                        key={zone.id}
                      >
                        <input
                          type="checkbox"
                          checked={selectedZones.includes(zone.id)}
                          onChange={(event) => toggleZone(collector.id, zone.id, event.target.checked)}
                        />
                        <span className="collector-zone-check" aria-hidden="true" />
                        <span className="collector-zone-label">
                          <strong>{zone.name}</strong>
                          <small>{zone.sector} · {zone.district}</small>
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <footer className="collector-card-actions">
                  <span className="collector-coverage-hint">
                    {selectedZones.length
                      ? "This collector will be offered for reports in the selected zones."
                      : "No tasks can be assigned until at least one zone is selected."}
                  </span>
                  <button
                    className="button button-dark"
                    type="button"
                    disabled={!hasChanges || isSaving}
                    onClick={() => saveCoverage(collector)}
                  >
                    {isSaving ? <><span className="spinner spinner-light" /> Saving…</> : <><Save size={14} /> Save coverage</>}
                  </button>
                </footer>
              </article>
            );
          })}
        </section>
      )}
    </>
  );
}

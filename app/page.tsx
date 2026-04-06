"use client";

import { useEffect, useState, useCallback } from "react";
import styles from "./page.module.css";

type Status = "UP" | "SLOW" | "DOWN";

interface Service {
  id: string;
  name: string;
  url: string;
  status: Status;
  latencyMs: number;
  lastCheckedAt: string;
  healthScore: number;
}

function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={`${styles.badge} ${styles[`badge${status}`]}`}>
      <span className={styles.dot} />
      {status}
    </span>
  );
}

function HealthBar({ score }: { score: number }) {
  const color =
    score >= 60 ? "var(--up)" : score >= 1 ? "var(--slow)" : "var(--down)";
  return (
    <div className={styles.healthBar}>
      <div
        className={styles.healthFill}
        style={{ width: `${score}%`, background: color }}
      />
      <span className={styles.healthLabel}>{score}</span>
    </div>
  );
}

function formatLatency(ms: number) {
  if (ms === 0) return "—";
  return ms >= 1000 ? `${(ms / 1000).toFixed(2)}s` : `${ms}ms`;
}

function formatTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export default function Dashboard() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [addName, setAddName] = useState("");
  const [addUrl, setAddUrl] = useState("");
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState("");
  const [showForm, setShowForm] = useState(false);

  const fetchServices = useCallback(async () => {
    const res = await fetch("/api/services");
    const data = await res.json();
    setServices(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchServices();
    const interval = setInterval(fetchServices, 30_000);
    return () => clearInterval(interval);
  }, [fetchServices]);

  async function handleRefresh(id: string) {
    setRefreshing(id);
    await fetch(`/api/services/${id}/check`, { method: "POST" });
    await fetchServices();
    setRefreshing(null);
  }

  async function handleDelete(id: string) {
    setDeleting(id);
    await fetch(`/api/services/${id}`, { method: "DELETE" });
    setServices((prev) => prev.filter((s) => s.id !== id));
    setDeleting(null);
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setAddError("");
    if (!addName.trim() || !addUrl.trim()) {
      setAddError("Both name and URL are required.");
      return;
    }
    setAdding(true);
    const res = await fetch("/api/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: addName, url: addUrl }),
    });
    if (!res.ok) {
      setAddError("Failed to add service.");
    } else {
      const newSvc: Service = await res.json();
      setServices((prev) => [...prev, newSvc]);
      setAddName("");
      setAddUrl("");
      setShowForm(false);
    }
    setAdding(false);
  }

  const up = services.filter((s) => s.status === "UP").length;
  const slow = services.filter((s) => s.status === "SLOW").length;
  const down = services.filter((s) => s.status === "DOWN").length;
  const avgScore =
    services.length > 0
      ? Math.round(services.reduce((a, s) => a + s.healthScore, 0) / services.length)
      : 0;

  return (
    <main className={styles.main}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.logo}>
            <span className={styles.logoIcon}>◈</span>
            <div>
              <h1 className={styles.title}>API RELIABILITY</h1>
              <p className={styles.subtitle}>HEALTH MONITOR · LIVE</p>
            </div>
          </div>
        </div>
        <div className={styles.headerRight}>
          <span className={styles.liveTag}>
            <span className={styles.liveDot} />
            POLLING · 30s
          </span>
        </div>
      </header>

      {/* Stats Row */}
      <div className={styles.stats}>
        <div className={`${styles.stat} ${styles.statUp}`}>
          <span className={styles.statValue}>{up}</span>
          <span className={styles.statLabel}>UP</span>
        </div>
        <div className={`${styles.stat} ${styles.statSlow}`}>
          <span className={styles.statValue}>{slow}</span>
          <span className={styles.statLabel}>SLOW</span>
        </div>
        <div className={`${styles.stat} ${styles.statDown}`}>
          <span className={styles.statValue}>{down}</span>
          <span className={styles.statLabel}>DOWN</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statValue}>{avgScore}</span>
          <span className={styles.statLabel}>AVG SCORE</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statValue}>{services.length}</span>
          <span className={styles.statLabel}>SERVICES</span>
        </div>
      </div>

      {/* Action bar */}
      <div className={styles.actionBar}>
        <span className={styles.sectionLabel}>// MONITORED ENDPOINTS</span>
        <button
          className={styles.btnAdd}
          onClick={() => setShowForm((v) => !v)}
        >
          {showForm ? "✕ CANCEL" : "+ ADD SERVICE"}
        </button>
      </div>

      {/* Add form */}
      {showForm && (
        <form className={styles.addForm} onSubmit={handleAdd}>
          <input
            className={styles.input}
            placeholder="Service name"
            value={addName}
            onChange={(e) => setAddName(e.target.value)}
          />
          <input
            className={styles.input}
            placeholder="https://api.example.com/endpoint"
            value={addUrl}
            onChange={(e) => setAddUrl(e.target.value)}
          />
          <button className={styles.btnSubmit} type="submit" disabled={adding}>
            {adding ? "CHECKING…" : "ADD & CHECK"}
          </button>
          {addError && <span className={styles.addError}>{addError}</span>}
        </form>
      )}

      {/* Table */}
      {loading ? (
        <div className={styles.loading}>
          <span className={styles.spinner} />
          INITIALISING · RUNNING HEALTH CHECKS…
        </div>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>SERVICE</th>
                <th>STATUS</th>
                <th>LATENCY</th>
                <th>HEALTH SCORE</th>
                <th>LAST CHECKED</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {services.map((svc) => (
                <tr
                  key={svc.id}
                  className={`${styles.row} ${styles[`row${svc.status}`]}`}
                >
                  <td className={styles.nameCell}>
                    <span className={styles.serviceName}>{svc.name}</span>
                    <span className={styles.serviceUrl}>{svc.url}</span>
                  </td>
                  <td>
                    <StatusBadge status={svc.status} />
                  </td>
                  <td className={styles.mono}>
                    <span
                      className={
                        svc.status === "DOWN"
                          ? styles.latencyDown
                          : svc.status === "SLOW"
                          ? styles.latencySlow
                          : styles.latencyUp
                      }
                    >
                      {formatLatency(svc.latencyMs)}
                    </span>
                  </td>
                  <td>
                    <HealthBar score={svc.healthScore} />
                  </td>
                  <td className={`${styles.mono} ${styles.timestamp}`}>
                    {formatTime(svc.lastCheckedAt)}
                  </td>
                  <td>
                    <div className={styles.actions}>
                      <button
                        className={styles.btnRefresh}
                        onClick={() => handleRefresh(svc.id)}
                        disabled={refreshing === svc.id}
                        title="Refresh health status"
                      >
                        {refreshing === svc.id ? "…" : "⟳"}
                      </button>
                      <button
                        className={styles.btnDelete}
                        onClick={() => handleDelete(svc.id)}
                        disabled={deleting === svc.id}
                        title="Delete service"
                      >
                        {deleting === svc.id ? "…" : "✕"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {services.length === 0 && (
            <div className={styles.empty}>
              NO SERVICES MONITORED · ADD ONE ABOVE
            </div>
          )}
        </div>
      )}

      <footer className={styles.footer}>
        STATUS RULES: UP = 2xx &lt;500ms · SLOW = 2xx 500–1999ms · DOWN = non-2xx / timeout / ≥2000ms
      </footer>
    </main>
  );
}

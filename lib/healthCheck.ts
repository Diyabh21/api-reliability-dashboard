export type ServiceStatus = "UP" | "SLOW" | "DOWN";

export interface ServiceHealth {
  id: string;
  name: string;
  url: string;
  status: ServiceStatus;
  latencyMs: number;
  lastCheckedAt: string;
  healthScore: number;
}

function computeHealthScore(status: ServiceStatus, latencyMs: number): number {
  if (status === "DOWN") return 0;
  if (status === "SLOW") {
    // score between 1–59, lower latency → higher score
    const ratio = (2000 - latencyMs) / (2000 - 500);
    return Math.round(1 + ratio * 58);
  }
  // UP: latency < 500ms → score 60–100
  const ratio = (500 - latencyMs) / 500;
  return Math.round(60 + ratio * 40);
}

export async function performHealthCheck(
  id: string,
  name: string,
  url: string,
): Promise<ServiceHealth> {
  const start = Date.now();
  let latencyMs = 0;
  let status: ServiceStatus = "DOWN";

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2000);

    const res = await fetch(url, {
      signal: controller.signal,
      cache: "no-store",
    });

    clearTimeout(timeout);
    latencyMs = Date.now() - start;

    const is2xx = res.status >= 200 && res.status < 300;

    if (!is2xx || latencyMs >= 2000) {
      status = "DOWN";
    } else if (latencyMs >= 500) {
      status = "SLOW";
    } else {
      status = "UP";
    }
  } catch {
    latencyMs = Date.now() - start;
    status = "DOWN";
  }

  return {
    id,
    name,
    url,
    status,
    latencyMs,
    lastCheckedAt: new Date().toISOString(),
    healthScore: computeHealthScore(status, latencyMs),
  };
}

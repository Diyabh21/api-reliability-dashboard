import { ServiceHealth, performHealthCheck } from "./healthCheck";
import { v4 as uuidv4 } from "uuid";

const DEFAULT_SERVICES = [
  {
    id: uuidv4(),
    name: "Hacker News Search API",
    url: "https://hn.algolia.com/api/v1/search?query=ai",
  },
  {
    id: uuidv4(),
    name: "Open-Meteo Weather API",
    url: "https://api.open-meteo.com/v1/forecast?latitude=1.29&longitude=103.85&current_weather=true",
  },
  {
    id: uuidv4(),
    name: "GitHub Public API",
    url: "https://api.github.com/repos/vercel/next.js",
  },
  {
    id: uuidv4(),
    name: "Public Countries API",
    url: "https://restcountries.com/v3.1/name/singapore",
  },
];

// Global in-memory store (persists across requests in the same Node process)
declare global {
  // eslint-disable-next-line no-var
  var __serviceStore: Map<string, ServiceHealth> | undefined;
  // eslint-disable-next-line no-var
  var __storeInitialised: boolean | undefined;
}

function getStore(): Map<string, ServiceHealth> {
  if (!global.__serviceStore) {
    global.__serviceStore = new Map();
  }
  return global.__serviceStore;
}

export async function initStore() {
  if (global.__storeInitialised) return;
  global.__storeInitialised = true;

  const store = getStore();
  await Promise.all(
    DEFAULT_SERVICES.map(async (s) => {
      const health = await performHealthCheck(s.id, s.name, s.url);
      store.set(s.id, health);
    }),
  );
}

export function getAllServices(): ServiceHealth[] {
  return Array.from(getStore().values());
}

export function getService(id: string): ServiceHealth | undefined {
  return getStore().get(id);
}

export function upsertService(health: ServiceHealth) {
  getStore().set(health.id, health);
}

export function deleteService(id: string): boolean {
  return getStore().delete(id);
}

export function addService(name: string, url: string): string {
  const id = uuidv4();
  getStore().set(id, {
    id,
    name,
    url,
    status: "DOWN",
    latencyMs: 0,
    lastCheckedAt: new Date().toISOString(),
    healthScore: 0,
  });
  return id;
}

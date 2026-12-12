export type ServiceHealth = "healthy" | "degraded" | "down" | "unknown";

export interface ServiceSnapshot {
  service: string;
  provider?: string;
  status: ServiceHealth;
  summary?: string;
  metrics?: Record<string, number | string>;
  observedAt?: string;
}

export interface ServiceAlert {
  service: string;
  provider?: string;
  status: "healthy" | "degraded" | "down";
  summary?: string;
  observedAt: string;
}

type AlertPublisher = (alert: ServiceAlert) => Promise<void>;

const snapshots = new Map<string, ServiceSnapshot>();
const alertedStatuses = new Map<string, "degraded" | "down">();
let alertPublisher: AlertPublisher | undefined;

function snapshotKey(snapshot: ServiceSnapshot): string {
  return `${snapshot.provider?.toLowerCase() ?? ""}:${snapshot.service.toLowerCase()}`;
}

export function getServiceSnapshots(): ServiceSnapshot[] {
  return [...snapshots.values()].sort((left, right) =>
    left.service.localeCompare(right.service),
  );
}

export function setAlertPublisher(publisher?: AlertPublisher): void {
  alertPublisher = publisher;
}

export async function publishServiceSnapshot(
  snapshot: ServiceSnapshot,
): Promise<void> {
  const observedAt = snapshot.observedAt ?? new Date().toISOString();
  const normalized = { ...snapshot, observedAt };
  const key = snapshotKey(normalized);
  snapshots.set(key, normalized);
  const alertedStatus = alertedStatuses.get(key);

  if (
    (normalized.status === "down" || normalized.status === "degraded") &&
    alertedStatus !== normalized.status &&
    alertPublisher
  ) {
    await alertPublisher({
      service: normalized.service,
      ...(normalized.provider ? { provider: normalized.provider } : {}),
      status: normalized.status,
      ...(normalized.summary ? { summary: normalized.summary } : {}),
      observedAt,
    });
    alertedStatuses.set(key, normalized.status);
    return;
  }

  if (
    alertedStatus &&
    normalized.status === "healthy" &&
    alertPublisher
  ) {
    await alertPublisher({
      service: normalized.service,
      ...(normalized.provider ? { provider: normalized.provider } : {}),
      status: "healthy",
      ...(normalized.summary ? { summary: normalized.summary } : {}),
      observedAt,
    });
    alertedStatuses.delete(key);
  }
}

export function findServiceSnapshots(query: string): ServiceSnapshot[] {
  const allSnapshots = getServiceSnapshots();
  const normalizedQuery = query.toLowerCase();

  if (
    /\b(all|overall|everything|system|services)\b/.test(normalizedQuery) ||
    normalizedQuery.trim().length === 0
  ) {
    return allSnapshots;
  }

  const aliases = [
    { pattern: /\b(aws|amazon)\b/, terms: ["aws", "amazon"] },
    {
      pattern: /\b(db|database|postgres|postgresql|mysql|mongodb)\b/,
      terms: ["db", "database", "postgres", "postgresql", "mysql", "mongodb"],
    },
    { pattern: /\b(vercel)\b/, terms: ["vercel"] },
  ];
  const requestedTerms = aliases
    .filter((alias) => alias.pattern.test(normalizedQuery))
    .flatMap((alias) => alias.terms);

  const words = normalizedQuery.match(/[a-z0-9_-]+/g) ?? [];
  const stopWords = new Set([
    "how",
    "is",
    "the",
    "what",
    "doing",
    "performing",
    "status",
    "of",
    "for",
    "on",
    "show",
    "me",
    "please",
  ]);
  const searchTerms = [
    ...new Set([...requestedTerms, ...words]),
  ].filter((word) => !stopWords.has(word));

  return allSnapshots.filter((snapshot) => {
    const searchable = `${snapshot.service} ${snapshot.provider ?? ""}`
      .toLowerCase();
    return searchTerms.some((term) => searchable.includes(term));
  });
}

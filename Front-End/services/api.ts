function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export async function apiRequest<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      Accept: "application/json",
      ...init?.headers,
    },
    cache: init?.cache || "no-store",
  });

  let result: unknown;
  try {
    result = await response.json();
  } catch {
    result = null;
  }

  if (!response.ok) {
    const message = isRecord(result) && typeof result.message === "string"
      ? result.message
      : `Request failed (${response.status})`;
    const errors = isRecord(result) && isRecord(result.errors)
      ? Object.values(result.errors).flatMap((value) => Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [])
      : [];
    throw new Error(errors.length ? `${message}: ${errors.join(" ")}` : message);
  }

  return result as T;
}

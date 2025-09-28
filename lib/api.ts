export function getApiBaseUrl(): string {
  // Prefer public env for client-side calls
  const base = process.env.NEXT_PUBLIC_API_BASE_URL || ""
  // Ensure no trailing slash to simplify join
  return base.endsWith("/") ? base.slice(0, -1) : base
}

export function joinUrl(path: string): string {
  const base = getApiBaseUrl()
  if (!base) return path
  if (path.startsWith("http")) return path
  return `${base}${path.startsWith("/") ? path : `/${path}`}`
}

export async function apiFetch(input: string, init?: RequestInit): Promise<Response> {
  const url = joinUrl(input)
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(init?.headers || {}),
  }
  return fetch(url, { ...init, headers })
}



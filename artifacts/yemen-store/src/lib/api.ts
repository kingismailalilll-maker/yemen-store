const API_BASE = import.meta.env.VITE_API_URL || "";

export function getApiUrl(path: string): string {
  return `${API_BASE}${path}`;
}

export function getFileUrl(path: string): string {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  return `${API_BASE}${path}`;
}

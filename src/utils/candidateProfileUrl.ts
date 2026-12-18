export function getCandidateProfileUrl(identifier: string): string {
  const publicAppUrl = import.meta.env.VITE_PUBLIC_APP_URL?.trim();
  const baseUrl = (publicAppUrl || window.location.origin).replace(/\/+$/, "");

  return `${baseUrl}/candidate/${encodeURIComponent(identifier.trim())}`;
}

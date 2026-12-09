export type MediaImage = { url: string; name: string; source: string; addedAt: string };

export function mediaFileName(name: string) {
  return name.replace(/-[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}(\.[a-z0-9]+)$/i, '$1');
}

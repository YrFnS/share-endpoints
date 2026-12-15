import { API_URL } from './api';
import type { PostListItem } from './types';

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit++;
  }
  return `${unit === 0 || value >= 100 ? Math.round(value) : value.toFixed(1)} ${units[unit]}`;
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return '';
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  return match ? `${match[1]}-${match[2]}-${match[3]}` : value;
}

// Turn the post description into plain text. The content is not inserted as HTML.
export function plainText(html: string | null | undefined): string {
  if (!html) return '';
  const withBreaks = html.replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li|h[1-6])>/gi, '\n');
  const doc = new DOMParser().parseFromString(withBreaks, 'text/html');
  return (doc.body.textContent ?? '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

export function categoryPath(category: PostListItem['Category']): string {
  if (!category) return '';
  try {
    const tree = JSON.parse(category.CategoryTree ?? '[]') as { Category?: string }[];
    const names = tree.map((node) => node.Category).filter((name): name is string => !!name);
    if (names.length) return names.join(' › ');
  } catch {
    // Fall back to the leaf name.
  }
  return category.Name ?? category.CategoryName ?? '';
}

export function posterUrl(item: PostListItem): string {
  const raw =
    item.PosterImageMedium ||
    item.PosterImageSmall ||
    item.PosterImageBig ||
    item.PosterImage ||
    item.PosterImageXl ||
    item.OldShareThumbnail ||
    `${API_URL}posts/${item.PostId}/Poster`;
  return raw.startsWith('/') ? API_URL + raw.slice(1) : raw;
}

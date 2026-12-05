const UNSPLASH_HOST = 'images.unsplash.com';

export const isUnsplash = (src: string) => src.includes(UNSPLASH_HOST);

/** Returns the image URL at a given width (only Unsplash URLs are resized). */
export function imageAtWidth(src: string, width: number): string {
  if (!isUnsplash(src)) return src;
  try {
    const url = new URL(src);
    url.searchParams.set('w', String(width));
    if (!url.searchParams.has('auto')) url.searchParams.set('auto', 'format');
    if (!url.searchParams.has('fit')) url.searchParams.set('fit', 'crop');
    if (!url.searchParams.has('q')) url.searchParams.set('q', '75');
    return url.toString();
  } catch {
    return src;
  }
}

export function buildSrcSet(src: string, widths: readonly number[]): string | undefined {
  if (!isUnsplash(src)) return undefined;
  return widths.map((w) => `${imageAtWidth(src, w)} ${w}w`).join(', ');
}

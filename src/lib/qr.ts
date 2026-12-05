import { seededRng } from './random';

/**
 * A decorative QR-style module pattern rendered as one SVG path.
 * It has real finder, timing and alignment patterns but random data
 * modules, so it is NOT scannable. It is safe to show in a demo.
 */
export function qrPatternPath(seed: string, size = 25): string {
  const rng = seededRng(seed);
  const on: boolean[][] = Array.from({ length: size }, () => new Array<boolean>(size).fill(false));
  const reserved: boolean[][] = Array.from({ length: size }, () => new Array<boolean>(size).fill(false));

  const finder = (row: number, col: number) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = row + r;
        const cc = col + c;
        if (rr < 0 || cc < 0 || rr >= size || cc >= size) continue;
        reserved[rr][cc] = true;
        const inside = r >= 0 && r <= 6 && c >= 0 && c <= 6;
        const ring = inside && (r === 0 || r === 6 || c === 0 || c === 6);
        const core = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        on[rr][cc] = ring || core;
      }
    }
  };
  finder(0, 0);
  finder(0, size - 7);
  finder(size - 7, 0);

  const a = size - 9;
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      reserved[a + r][a + c] = true;
      on[a + r][a + c] = r === 0 || r === 4 || c === 0 || c === 4 || (r === 2 && c === 2);
    }
  }

  for (let i = 8; i < size - 8; i++) {
    reserved[6][i] = true;
    reserved[i][6] = true;
    on[6][i] = i % 2 === 0;
    on[i][6] = i % 2 === 0;
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!reserved[r][c]) on[r][c] = rng() > 0.5;
    }
  }

  let d = '';
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (on[r][c]) d += `M${c} ${r}h1v1h-1z`;
    }
  }
  return d;
}

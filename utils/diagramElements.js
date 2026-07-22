export const SHAPES = [
  { id: 'rect', label: 'Rectangle' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'ellipse', label: 'Ellipse' },
  { id: 'diamond', label: 'Diamond' },
];

// Emoji icons keep the tool dependency-free while still covering the most
// common diagram node types (system/architecture, flowcharts, org charts).
export const ICONS = ['', '🗄️', '☁️', '👤', '📄', '⚙️', '🌐', '📱', '📦', '🔒', '✅', '⚠️'];

export const NODE_COLORS = ['#EEF0FF', '#FEF3C7', '#DCFCE7', '#FEE2E2', '#E0F2FE', '#F3E8FF', '#FFFFFF', '#14181C'];

export function textColorFor(bgHex) {
  if (!bgHex) return '#14181C';
  const hex = bgHex.replace('#', '');
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6 ? '#14181C' : '#FFFFFF';
}

// Converts a client (screen) coordinate to the SVG's own user-space
// coordinates — required for correct drag math whenever the SVG is scaled
// by CSS (responsive width) rather than rendered at its native viewBox size.
export function getSvgPoint(svg, clientX, clientY) {
  const pt = svg.createSVGPoint();
  pt.x = clientX;
  pt.y = clientY;
  const ctm = svg.getScreenCTM();
  if (!ctm) return { x: clientX, y: clientY };
  const transformed = pt.matrixTransform(ctm.inverse());
  return { x: transformed.x, y: transformed.y };
}

// Shortens a line from (x1,y1) so it stops at the boundary of a rectangle
// centered at (x2,y2) with the given half-width/half-height, instead of
// running into the shape's center — used so edge arrows visually terminate
// at the node's edge.
export function clipLineToRect(x1, y1, x2, y2, halfW, halfH) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  if (dx === 0 && dy === 0) return { x: x2, y: y2 };
  const scaleX = dx !== 0 ? halfW / Math.abs(dx) : Infinity;
  const scaleY = dy !== 0 ? halfH / Math.abs(dy) : Infinity;
  const scale = Math.min(scaleX, scaleY, 1);
  return { x: x2 - dx * scale, y: y2 - dy * scale };
}

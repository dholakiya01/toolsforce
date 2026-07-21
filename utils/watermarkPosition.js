// Shared across the photo and video watermark tools so "position" means the
// exact same thing (and uses the same margin) in every context: a canvas
// render, an ffmpeg overlay filter, or a CSS live-preview overlay.

export const POSITIONS = [
    { id: 'top-left', label: 'Top Left' },
    { id: 'top-center', label: 'Top Center' },
    { id: 'top-right', label: 'Top Right' },
    { id: 'middle-left', label: 'Middle Left' },
    { id: 'center', label: 'Center' },
    { id: 'middle-right', label: 'Middle Right' },
    { id: 'bottom-left', label: 'Bottom Left' },
    { id: 'bottom-center', label: 'Bottom Center' },
    { id: 'bottom-right', label: 'Bottom Right' },
];

function splitPosition(positionId) {
    if (positionId === 'center') return { vPos: 'middle', hPos: 'center' };
    const [vPos, hPos] = positionId.split('-');
    return { vPos, hPos };
}

// Pixel x/y for drawing a watermark of size (wmW x wmH) onto a canvas of
// size (canvasW x canvasH), used by the photo watermark tool.
export function getCanvasPosition(positionId, canvasW, canvasH, wmW, wmH, margin = 16) {
    const { vPos, hPos } = splitPosition(positionId);
    const x = hPos === 'left' ? margin : hPos === 'right' ? canvasW - wmW - margin : (canvasW - wmW) / 2;
    const y = vPos === 'top' ? margin : vPos === 'bottom' ? canvasH - wmH - margin : (canvasH - wmH) / 2;
    return { x, y };
}

// ffmpeg `overlay` filter x/y expressions (main_w/main_h/overlay_w/overlay_h
// are ffmpeg filter-graph variables), used by the video watermark tool.
export function getOverlayExpr(positionId, margin = 16) {
    const { vPos, hPos } = splitPosition(positionId);
    const x = hPos === 'left' ? `${margin}` : hPos === 'right' ? `main_w-overlay_w-${margin}` : '(main_w-overlay_w)/2';
    const y = vPos === 'top' ? `${margin}` : vPos === 'bottom' ? `main_h-overlay_h-${margin}` : '(main_h-overlay_h)/2';
    return { x, y };
}

// Tailwind flex classes for a DOM live-preview overlay (absolute inset-0
// flex container) placed on top of an <img> or <video> preview element.
export const POSITION_FLEX_CLASSES = {
    'top-left': 'items-start justify-start',
    'top-center': 'items-start justify-center',
    'top-right': 'items-start justify-end',
    'middle-left': 'items-center justify-start',
    center: 'items-center justify-center',
    'middle-right': 'items-center justify-end',
    'bottom-left': 'items-end justify-start',
    'bottom-center': 'items-end justify-center',
    'bottom-right': 'items-end justify-end',
};

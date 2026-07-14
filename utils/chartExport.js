// Exports a rendered chart (or any DOM node) to a PNG download.
//
// We deliberately use html-to-image instead of manually serializing the
// chart's <svg> and drawing it onto a canvas. Recharts renders axis text,
// legends and some styling using CSS rather than inline SVG attributes —
// a standalone <img> loaded from a serialized SVG blob has no access to the
// page's stylesheet, so that approach silently dropped most of the chart
// and left only a solid-colored bar/area fill. html-to-image clones the
// real DOM node, inlines every computed style, and rasterizes that —
// which reproduces the chart exactly as seen on screen.
export async function downloadChartAsPng(node, filename, { backgroundColor = '#FFFFFF', pixelRatio = 2 } = {}) {
    if (!node) return;

    const htmlToImage = await import('html-to-image');
    const dataUrl = await htmlToImage.toPng(node, {
        backgroundColor,
        pixelRatio,
        cacheBust: true,
    });

    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
}
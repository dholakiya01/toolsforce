'use client';
import { useState, useCallback } from 'react';
import ResultPanel from '@/components/tool/ResultPanel';
import DownloadButton from '@/components/tool/DownloadButton';
import { hslToHex, hexToHsl } from '@/utils/colorUtils';
import { useDownload } from '@/hooks/useDownload';

// Analogous + complementary hue spread — gives a palette that reads as
// "chosen", not just five random colors.
const HUE_OFFSETS = [0, 28, -28, 155, -155];
const SATURATIONS = [65, 55, 70, 45, 60];
const LIGHTNESSES = [50, 62, 42, 68, 35];

function buildPalette(baseHue) {
    return HUE_OFFSETS.map((offset, i) =>
        hslToHex((baseHue + offset + 360) % 360, SATURATIONS[i], LIGHTNESSES[i])
    );
}

function randomHue() {
    return Math.floor(Math.random() * 360);
}

export default function ColorPaletteGeneratorTool() {
    const [baseColor, setBaseColor] = useState('#3448FF');
    const [colors, setColors] = useState(() => buildPalette(hexToHsl('#3448FF').h));
    const [locked, setLocked] = useState(() => Array(5).fill(false));
    const [copiedIndex, setCopiedIndex] = useState(null);
    const { downloadAsDataUrl } = useDownload();

    const generate = useCallback(() => {
        const hue = randomHue();
        const fresh = buildPalette(hue);
        setColors((prev) => prev.map((c, i) => (locked[i] ? c : fresh[i])));
    }, [locked]);

    const generateFromBase = useCallback(
        (hex) => {
            setBaseColor(hex);
            const hue = hexToHsl(hex).h;
            const fresh = buildPalette(hue);
            setColors((prev) => prev.map((c, i) => (locked[i] ? c : fresh[i])));
        },
        [locked]
    );

    const toggleLock = (index) => {
        setLocked((prev) => prev.map((l, i) => (i === index ? !l : l)));
    };

    const copyHex = async (hex, index) => {
        try {
            await navigator.clipboard.writeText(hex);
            setCopiedIndex(index);
            setTimeout(() => setCopiedIndex(null), 1500);
        } catch (err) {
            console.error('Copy failed:', err);
        }
    };

    const handleDownload = () => {
        const swatchWidth = 160;
        const height = 220;
        const canvas = document.createElement('canvas');
        canvas.width = swatchWidth * colors.length;
        canvas.height = height;
        const ctx = canvas.getContext('2d');

        colors.forEach((hex, i) => {
            ctx.fillStyle = hex;
            ctx.fillRect(i * swatchWidth, 0, swatchWidth, height - 40);
            ctx.fillStyle = '#14181C';
            ctx.font = '16px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(hex, i * swatchWidth + swatchWidth / 2, height - 14);
        });

        downloadAsDataUrl(canvas.toDataURL('image/png'), 'color-palette.png');
    };

    return (
        <div>
            <div className="flex flex-wrap items-center gap-4">
                <label className="flex items-center gap-2 text-sm text-ink/70 font-body">
                    Base color
                    <input
                        type="color"
                        value={baseColor}
                        onChange={(e) => generateFromBase(e.target.value)}
                        className="h-9 w-14 rounded-md border border-line"
                    />
                </label>
                <button
                    type="button"
                    onClick={generate}
                    className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-dark transition-colors"
                >
                    Generate palette
                </button>
            </div>

            <ResultPanel
                title="Palette"
                actions={<DownloadButton onDownload={handleDownload} label="Download PNG" />}
            >
                <div className="grid grid-cols-5 gap-0 overflow-hidden rounded-md border border-line">
                    {colors.map((hex, i) => (
                        <div key={i} className="relative">
                            <button
                                type="button"
                                onClick={() => copyHex(hex, i)}
                                className="flex h-28 w-full flex-col items-center justify-end pb-2 transition-transform hover:scale-[1.02]"
                                style={{ backgroundColor: hex }}
                                title="Click to copy hex"
                            >
                                <span className="rounded bg-black/30 px-1.5 py-0.5 font-mono text-[11px] text-white">
                                    {copiedIndex === i ? 'Copied ✓' : hex}
                                </span>
                            </button>
                            <button
                                type="button"
                                onClick={() => toggleLock(i)}
                                className={`absolute right-1.5 top-1.5 rounded px-1.5 py-0.5 font-mono text-[10px] ${locked[i] ? 'bg-ink text-white' : 'bg-white/70 text-ink/60'
                                    }`}
                                title={locked[i] ? 'Unlock this color' : 'Lock this color'}
                            >
                                {locked[i] ? '🔒' : '🔓'}
                            </button>
                        </div>
                    ))}
                </div>
            </ResultPanel>

            <p className="mt-3 text-xs text-ink/50 font-mono">
                Tip: lock a color, then hit &ldquo;Generate palette&rdquo; to keep it while the rest shuffle.
            </p>
        </div>
    );
}
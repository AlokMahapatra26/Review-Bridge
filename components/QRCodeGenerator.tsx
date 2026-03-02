"use client";

import { useState, useRef } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Download } from "lucide-react";

interface QRCodeGeneratorProps {
    initialUrl?: string;
}

export default function QRCodeGenerator({ initialUrl }: QRCodeGeneratorProps = {}) {
    const [text, setText] = useState(initialUrl || "");
    const svgRef = useRef<SVGSVGElement>(null);

    const handleDownload = () => {
        if (!svgRef.current) return;

        // Create a canvas to convert the SVG to a PNG
        const svg = svgRef.current;
        const svgData = new XMLSerializer().serializeToString(svg);
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("base64");
        const img = new Image();

        // Set dimensions based on a higher resolution for a crisp download
        const size = 1024;
        canvas.width = size;
        canvas.height = size;

        img.onload = () => {
            // Draw background (white)
            const context = canvas.getContext("2d");
            if (context) {
                context.fillStyle = "#ffffff";
                context.fillRect(0, 0, size, size);
                context.drawImage(img, 0, 0, size, size);

                // Trigger download
                const pngFile = canvas.toDataURL("image/png");
                const downloadLink = document.createElement("a");
                downloadLink.download = "qr-code.png";
                downloadLink.href = pngFile;
                downloadLink.click();
            }
        };

        img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgData)));
    };

    return (
        <div className="flex flex-col gap-8 w-full">
            {!initialUrl && (
                <div className="flex flex-col gap-2">
                    <label htmlFor="text-input" className="text-sm font-medium text-zinc-500 uppercase tracking-widest">
                        Content
                    </label>
                    <input
                        id="text-input"
                        type="text"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="Enter text or URL"
                        className="w-full bg-transparent border-b border-zinc-200 dark:border-zinc-800 py-4 text-xl sm:text-2xl placeholder:text-zinc-300 dark:placeholder:text-zinc-700 transition-colors focus:border-zinc-900 dark:focus:border-zinc-100 rounded-none outline-none"
                        autoComplete="off"
                        autoCorrect="off"
                        autoCapitalize="off"
                        spellCheck="false"
                    />
                </div>
            )}

            <div className="flex flex-col items-center justify-center py-12">
                {text ? (
                    <div className="flex flex-col items-center gap-8 animate-in fade-in duration-500">
                        <div className="bg-white p-4 border border-zinc-100 dark:border-none">
                            <QRCodeSVG
                                value={text}
                                size={256}
                                level="H"
                                includeMargin={false}
                                ref={svgRef}
                            />
                        </div>

                        <button
                            onClick={handleDownload}
                            className="flex items-center gap-2 text-sm font-medium text-zinc-500 hover:text-black dark:hover:text-white transition-colors uppercase tracking-widest"
                            aria-label="Download QR Code"
                        >
                            <Download size={16} strokeWidth={1.5} />
                            <span>Download PNG</span>
                        </button>
                    </div>
                ) : (
                    <div className="w-64 h-64 border border-dashed border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-400 dark:text-zinc-600 text-sm tracking-wide">
                        Awaiting input
                    </div>
                )}
            </div>
        </div>
    );
}

import type { Tone } from '@/lib/guardian';

interface CastleProps {
    tone: Tone;
    className?: string;
}

const Flame = ({ x, y, s = 1, delay = 0 }: { x: number; y: number; s?: number; delay?: number }) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
        <g className="flame" style={{ animationDelay: `${delay}s` }}>
            <path d="M0 0C-8-9-5-16 0-26 5-16 8-9 0 0Z" className="fill-danger" />
            <path d="M0 0C-4-5-3-9 0-14 3-9 4-5 0 0Z" className="fill-warn" />
        </g>
    </g>
);

const Arrow = ({ x, y, delay, flip = false }: { x: number; y: number; delay: number; flip?: boolean }) => (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
        <g className="arrow" style={{ animationDelay: `${delay}s` }}>
            <line x1="0" y1="0" x2="-17" y2="9.5" className="stroke-foreground/70" strokeWidth="1.6" />
            <polygon points="-22,12.1 -15.25,11.83 -18.15,6.57" className="fill-danger" />
        </g>
    </g>
);

const Merlons = ({ x, y, w }: { x: number; y: number; w: number }) => {
    const count = Math.floor(w / 14);
    const gap = (w - count * 8) / (count - 1 || 1);
    return (
        <>
            {Array.from({ length: count }).map((_, i) => (
                <rect key={i} x={x + i * (8 + gap)} y={y} width="8" height="9" className="fill-castle-light" />
            ))}
        </>
    );
};

const Window = ({ x, y, tone }: { x: number; y: number; tone: Tone }) => (
    <rect
        x={x}
        y={y}
        width="7"
        height="14"
        rx="3.5"
        className={
            tone === 'falling' ? 'fill-castle-dark' : tone === 'siege' ? 'fill-danger/80' : 'fill-warn'
        }
    />
);

// Arrow landing spots per tone; the more risk, the heavier the attack.
const ARROWS: Record<Tone, { x: number; y: number; flip?: boolean }[]> = {
    safe: [],
    watch: [
        { x: 270, y: 110 },
        { x: 52, y: 120, flip: true },
    ],
    siege: [
        { x: 274, y: 104 },
        { x: 262, y: 150 },
        { x: 200, y: 84 },
        { x: 50, y: 112, flip: true },
        { x: 112, y: 150, flip: true },
    ],
    falling: [
        { x: 276, y: 100 },
        { x: 262, y: 140 },
        { x: 204, y: 80 },
        { x: 230, y: 168 },
        { x: 52, y: 128, flip: true },
        { x: 110, y: 150, flip: true },
        { x: 130, y: 90, flip: true },
    ],
};

const Castle = ({ tone, className }: CastleProps) => {
    const damaged = tone === 'siege' || tone === 'falling';
    const broken = tone === 'falling';
    const flagClass =
        tone === 'safe' ? 'fill-safe' : tone === 'watch' ? 'fill-warn' : 'fill-danger';

    return (
        <svg
            viewBox="0 0 320 240"
            role="img"
            aria-label={`Castle status: ${tone}`}
            className={className}
        >
            {/* Sky glow */}
            <circle
                cx="160"
                cy="128"
                r="118"
                className={
                    tone === 'safe'
                        ? 'fill-safe/10'
                        : tone === 'watch'
                          ? 'fill-warn/5'
                          : tone === 'siege'
                            ? 'fill-danger/10'
                            : 'fill-danger/20 aura-pulse'
                }
            />
            {tone === 'safe' && (
                <g className="aura-spin">
                    <circle
                        cx="160"
                        cy="128"
                        r="112"
                        fill="none"
                        strokeDasharray="3 9"
                        strokeWidth="1.5"
                        className="stroke-safe/50"
                    />
                </g>
            )}

            {/* Ground */}
            <rect x="0" y="204" width="320" height="36" className="fill-castle-dark" />
            <path d="M0 204 Q80 194 160 204 T320 204" className="fill-castle-dark" />

            <g className={damaged ? 'castle-tremble' : undefined}>
                {/* Left tower */}
                {broken ? (
                    <polygon
                        points="36,204 36,102 46,90 55,100 66,86 78,104 94,96 94,204"
                        className="fill-castle"
                    />
                ) : (
                    <>
                        <rect x="36" y="96" width="58" height="108" className="fill-castle" />
                        <Merlons x={36} y={87} w={58} />
                    </>
                )}
                {/* Right tower */}
                <rect x="226" y="96" width="58" height="108" className="fill-castle" />
                <Merlons x={226} y={87} w={58} />

                {/* Keep */}
                <rect x="100" y="130" width="120" height="74" className="fill-castle-light/60" />
                <Merlons x={100} y={121} w={120} />

                {/* Central tower */}
                <rect x="132" y="62" width="56" height="80" className="fill-castle" />
                <Merlons x={132} y={53} w={56} />

                {/* Windows */}
                <Window x={58} y={118} tone={tone} />
                <Window x={248} y={118} tone={tone} />
                <Window x={156} y={84} tone={tone} />
                <Window x={112} y={150} tone={tone} />
                <Window x={201} y={150} tone={tone} />

                {/* Gate */}
                <path d="M146 204V176a14 14 0 0 1 28 0V204Z" className="fill-castle-dark" />
                {!broken && (
                    <g className="stroke-castle-light" strokeWidth="1.4">
                        <line x1="153" y1="170" x2="153" y2="204" />
                        <line x1="160" y1="164" x2="160" y2="204" />
                        <line x1="167" y1="170" x2="167" y2="204" />
                        <line x1="146" y1="186" x2="174" y2="186" />
                    </g>
                )}

                {/* Cracks */}
                {damaged && (
                    <g fill="none" className="stroke-castle-dark" strokeWidth="1.6" strokeLinecap="round">
                        <polyline points="236,100 242,116 236,126 244,142" />
                        <polyline points="104,134 112,146 106,158" />
                        <polyline points="176,64 170,80 178,92 172,108" />
                    </g>
                )}

                {/* Flag */}
                <line x1="160" y1="53" x2="160" y2="30" className="stroke-castle-light" strokeWidth="1.6" />
                <g className="flag-wave">
                    {broken ? (
                        <polygon points="160,30 176,36 168,40 172,46 160,40" className={flagClass} />
                    ) : (
                        <polygon points="160,30 184,37 160,44" className={flagClass} />
                    )}
                </g>
            </g>

            {/* Fires */}
            {tone === 'watch' && <Flame x={140} y={204} s={0.5} />}
            {damaged && (
                <>
                    <Flame x={226 + 29} y={87} s={0.9} delay={0.1} />
                    <Flame x={160} y={121} s={0.7} delay={0.3} />
                </>
            )}
            {broken && (
                <>
                    <Flame x={66} y={88} s={1.2} delay={0.2} />
                    <Flame x={110} y={204} s={0.9} delay={0.4} />
                    <Flame x={210} y={204} s={1} delay={0.1} />
                    <rect x="96" y="198" width="10" height="6" className="fill-castle" />
                    <rect x="108" y="200" width="8" height="4" className="fill-castle-light" />
                </>
            )}

            {/* Smoke */}
            {damaged && (
                <>
                    <circle cx="255" cy="76" r="5" className="smoke fill-castle-light/40" />
                    <circle cx="258" cy="70" r="4" className="smoke fill-castle-light/40" style={{ animationDelay: '1.4s' }} />
                    <circle cx="160" cy="108" r="4" className="smoke fill-castle-light/40" style={{ animationDelay: '0.7s' }} />
                </>
            )}

            {/* Incoming arrows */}
            {ARROWS[tone].map((a, i) => (
                <Arrow key={i} x={a.x} y={a.y} flip={a.flip} delay={i * 0.45} />
            ))}
        </svg>
    );
};

export default Castle;

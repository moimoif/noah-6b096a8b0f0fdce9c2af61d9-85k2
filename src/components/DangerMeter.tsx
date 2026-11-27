import { useEffect, useState } from 'react';
import { animate, motion } from 'framer-motion';
import { TONE_META, toneFor } from '@/lib/guardian';
import { cn } from '@/lib/utils';

const DangerMeter = ({ score }: { score: number }) => {
    const [display, setDisplay] = useState(0);
    const tone = toneFor(score);

    useEffect(() => {
        setDisplay(0);
        const controls = animate(0, score, {
            duration: 1.6,
            ease: [0.22, 1, 0.36, 1],
            onUpdate: (v) => setDisplay(Math.round(v)),
        });
        return () => controls.stop();
    }, [score]);

    return (
        <div>
            <div className="flex items-end justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                    Danger Score
                </span>
                <span className={cn('font-display text-5xl font-bold leading-none tabular-nums', TONE_META[tone].text)}>
                    {display}
                    <span className="ml-1 text-lg font-semibold text-muted-foreground">/100</span>
                </span>
            </div>

            <div
                className="relative mt-3 h-4 overflow-hidden rounded-full border border-border bg-muted"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={score}
                aria-label="Danger Score"
            >
                <motion.div
                    key={score}
                    className="meter-gradient absolute inset-y-0 left-0 rounded-full shadow-neon"
                    style={{ backgroundSize: `${(100 / Math.max(score, 1)) * 100}% 100%` }}
                    initial={{ width: '0%' }}
                    animate={{ width: `${score}%` }}
                    transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
                />
                {[25, 50, 75].map((t) => (
                    <span
                        key={t}
                        className="absolute inset-y-0 w-px bg-background/70"
                        style={{ left: `${t}%` }}
                    />
                ))}
            </div>

            <div className="mt-1.5 flex justify-between text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                <span>Fortified</span>
                <span>Watchful</span>
                <span>Under Siege</span>
                <span>Falling</span>
            </div>
        </div>
    );
};

export default DangerMeter;

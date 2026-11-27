import { motion } from 'framer-motion';
import type { Reason, Severity } from '@/lib/guardian';
import { cn } from '@/lib/utils';

const SEVERITY: Record<Severity, { label: string; pill: string }> = {
    high: { label: 'High risk', pill: 'bg-danger/15 text-danger border-danger/40' },
    medium: { label: 'Medium', pill: 'bg-warn/10 text-warn border-warn/30' },
    low: { label: 'Low', pill: 'bg-neon/10 text-neon border-neon/30' },
    info: { label: 'Note', pill: 'bg-muted text-muted-foreground border-border' },
    good: { label: 'Defense holds', pill: 'bg-safe/10 text-safe border-safe/30' },
};

const ReasonList = ({ reasons }: { reasons: Reason[] }) => (
    <ul className="grid gap-3">
        {reasons.map((r, i) => {
            const sev = SEVERITY[r.severity] ?? SEVERITY.info;
            return (
                <motion.li
                    key={r.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 + i * 0.07, duration: 0.4 }}
                    className="rounded-xl border border-border bg-background/40 p-4"
                >
                    <div className="flex flex-wrap items-center gap-2">
                        <span
                            className={cn(
                                'rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide',
                                sev.pill,
                            )}
                        >
                            {sev.label}
                        </span>
                        <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                            {r.category === 'onchain' ? 'On-chain' : 'Website'}
                        </span>
                        {r.points > 0 && (
                            <span className="ml-auto font-mono text-xs font-medium text-danger">+{r.points}</span>
                        )}
                    </div>
                    <h4 className="mt-2 text-sm font-semibold text-foreground">{r.title}</h4>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{r.detail}</p>
                </motion.li>
            );
        })}
    </ul>
);

export default ReasonList;

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchRecent, shortAddr, timeAgo, TONE_META, toneFor, type RecentCheck } from '@/lib/guardian';
import { isBackendConfigured } from '@/lib/supabase';
import { cn } from '@/lib/utils';

const RecentChecks = ({ refreshKey }: { refreshKey: number }) => {
    const [items, setItems] = useState<RecentCheck[] | null>(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        if (!isBackendConfigured) {
            setItems([]);
            return;
        }
        let active = true;
        fetchRecent()
            .then((rows) => {
                if (active) {
                    setItems(rows);
                    setFailed(false);
                }
            })
            .catch(() => active && setFailed(true));
        return () => {
            active = false;
        };
    }, [refreshKey]);

    return (
        <section id="recent" className="scroll-mt-24">
            <h2 className="font-display text-2xl font-bold sm:text-3xl">Recent Checks</h2>
            <p className="mt-1 text-sm text-muted-foreground">Every castle the Guardian has inspected lately.</p>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {items === null && !failed &&
                    Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="h-[72px] animate-pulse rounded-xl border border-border bg-muted/50" />
                    ))}

                {failed && (
                    <p className="text-sm text-muted-foreground sm:col-span-2">Couldn't load recent checks right now.</p>
                )}

                {items?.length === 0 && !failed && (
                    <p className="rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground sm:col-span-2">
                        No checks yet. Inspect a token above and it will appear here.
                    </p>
                )}

                {items?.map((c) => {
                    const meta = TONE_META[toneFor(c.score)];
                    return (
                        <Link
                            key={c.id}
                            to={`/check/${c.id}`}
                            className="group flex items-center gap-4 rounded-xl border border-border bg-card/70 p-4 transition-colors hover:border-neon/50 hover:bg-accent/60"
                        >
                            <span
                                className={cn(
                                    'flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border font-display text-lg font-bold tabular-nums',
                                    meta.badge,
                                )}
                            >
                                {c.score}
                            </span>
                            <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm font-semibold">
                                    {c.token_symbol || c.token_name || shortAddr(c.mint_address, 5)}
                                </span>
                                <span className="block truncate font-mono text-xs text-muted-foreground">
                                    {shortAddr(c.mint_address, 6)}
                                </span>
                            </span>
                            <span className="shrink-0 text-right">
                                <span className={cn('block text-xs font-semibold', meta.text)}>{c.verdict}</span>
                                <span className="block text-xs text-muted-foreground">{timeAgo(c.created_at)}</span>
                            </span>
                        </Link>
                    );
                })}
            </div>
        </section>
    );
};

export default RecentChecks;

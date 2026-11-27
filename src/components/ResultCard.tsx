import { ExternalLink, Link2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { TONE_META, shortAddr, toneFor, type GuardianCheck } from '@/lib/guardian';
import { cn } from '@/lib/utils';
import Castle from './Castle';
import DangerMeter from './DangerMeter';
import ReasonList from './ReasonList';
import VoiceButton from './VoiceButton';

interface ResultCardProps {
    check: GuardianCheck;
    cached?: boolean;
    saved?: boolean;
}

const Fact = ({ label, value, tone }: { label: string; value: string; tone?: 'good' | 'bad' }) => (
    <div className="rounded-xl border border-border bg-background/40 px-4 py-3">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
        <p
            className={cn(
                'mt-1 truncate font-mono text-sm',
                tone === 'good' && 'text-safe',
                tone === 'bad' && 'text-danger',
            )}
        >
            {value}
        </p>
    </div>
);

const ResultCard = ({ check, cached, saved }: ResultCardProps) => {
    const tone = toneFor(check.score);
    const meta = TONE_META[tone];
    const chain = check.onchain;
    const title = check.token_name || check.token_symbol || shortAddr(check.mint_address, 6);

    const share = async () => {
        const url = `${window.location.origin}/check/${check.id}`;
        try {
            await navigator.clipboard.writeText(url);
            toast({ title: 'Link copied', description: 'Share this result with anyone.' });
        } catch {
            toast({ variant: 'destructive', title: 'Could not copy the link', description: url });
        }
    };

    return (
        <section className="surface overflow-hidden">
            <div className="grid gap-8 p-5 sm:p-8 lg:grid-cols-[minmax(0,340px)_1fr]">
                <div className="stars relative flex items-center justify-center rounded-2xl border border-border bg-background/60 p-3">
                    <Castle tone={tone} className="h-auto w-full" />
                </div>

                <div className="flex flex-col justify-center gap-5">
                    <div>
                        <span
                            className={cn(
                                'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-widest',
                                meta.badge,
                            )}
                        >
                            <span className={cn('h-1.5 w-1.5 rounded-full', meta.dot)} />
                            {check.verdict || meta.label}
                        </span>
                        <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
                            {title}
                            {check.token_symbol && check.token_name && (
                                <span className="ml-2 text-lg text-muted-foreground">${check.token_symbol}</span>
                            )}
                        </h2>
                        <p className="mt-1 break-all font-mono text-xs text-muted-foreground">{check.mint_address}</p>
                        <p className="mt-3 text-sm text-muted-foreground">{meta.blurb}</p>
                    </div>

                    <DangerMeter score={check.score} />

                    <div className="flex flex-wrap gap-3">
                        {check.id && <VoiceButton checkId={check.id} />}
                        {check.id && (
                            <Button variant="outline" onClick={share} className="bg-transparent hover:bg-accent">
                                <Link2 className="mr-2 h-4 w-4" />
                                Copy share link
                            </Button>
                        )}
                    </div>
                    {(cached || saved === false) && (
                        <p className="text-xs text-muted-foreground">
                            {cached && 'Showing a check from the last 10 minutes. '}
                            {saved === false && 'This result could not be saved to Recent Checks.'}
                        </p>
                    )}
                </div>
            </div>

            <div className="grid gap-8 border-t border-border p-5 sm:p-8">
                {chain && (
                    <div>
                        <h3 className="font-display text-xl font-semibold">The walls</h3>
                        <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
                            <Fact
                                label="Mint authority"
                                value={chain.mintAuthority ? 'Active' : 'Revoked'}
                                tone={chain.mintAuthority ? 'bad' : 'good'}
                            />
                            <Fact
                                label="Freeze authority"
                                value={chain.freezeAuthority ? 'Active' : 'None'}
                                tone={chain.freezeAuthority ? 'bad' : 'good'}
                            />
                            <Fact
                                label="Top 10 holders"
                                value={chain.top10Pct === null ? 'Unknown' : `${chain.top10Pct.toFixed(1)}%`}
                                tone={chain.top10Pct !== null && chain.top10Pct >= 50 ? 'bad' : undefined}
                            />
                            <Fact label="Decimals" value={String(chain.decimals)} />
                            <div className="col-span-2 md:col-span-4">
                                <Fact label={`Total supply (${chain.program})`} value={chain.supplyUi} />
                            </div>
                        </div>

                        {chain.topHolders && chain.topHolders.length > 0 && (
                            <div className="mt-5">
                                <h4 className="text-sm font-semibold">Top 10 holders</h4>
                                <ol className="mt-2 divide-y divide-border overflow-hidden rounded-xl border border-border bg-background/40">
                                    {chain.topHolders.slice(0, 10).map((h, i) => (
                                        <li key={h.address} className="relative flex items-center gap-3 px-4 py-2.5 text-sm">
                                            <span
                                                className="absolute inset-y-0 left-0 bg-neon/10"
                                                style={{ width: `${Math.min(h.pct, 100)}%` }}
                                                aria-hidden
                                            />
                                            <span className="relative w-5 shrink-0 font-mono text-xs text-muted-foreground">
                                                {i + 1}
                                            </span>
                                            <a
                                                href={`https://solscan.io/account/${h.address}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                title={h.address}
                                                className="relative flex min-w-0 flex-1 items-center gap-1.5 font-mono text-xs transition-colors hover:text-neon"
                                            >
                                                <span className="truncate sm:hidden">{shortAddr(h.address, 5)}</span>
                                                <span className="hidden truncate sm:inline">{h.address}</span>
                                                <ExternalLink className="h-3 w-3 shrink-0" />
                                            </a>
                                            <span
                                                className={cn(
                                                    'relative shrink-0 font-mono text-xs font-semibold tabular-nums',
                                                    h.pct >= 20 && 'text-danger',
                                                )}
                                            >
                                                {h.pct.toFixed(2)}%
                                            </span>
                                        </li>
                                    ))}
                                </ol>
                            </div>
                        )}
                    </div>
                )}

                {check.website_summary && (
                    <div>
                        <h3 className="font-display text-xl font-semibold">Scout report</h3>
                        <p className="mt-3 rounded-xl border border-border bg-background/40 p-4 text-sm leading-relaxed text-muted-foreground">
                            {check.website_summary}
                        </p>
                        {check.website_url && (
                            <p className="mt-2 break-all font-mono text-xs text-muted-foreground">{check.website_url}</p>
                        )}
                    </div>
                )}

                <div>
                    <h3 className="font-display text-xl font-semibold">Why this score</h3>
                    <div className="mt-3">
                        <ReasonList reasons={check.reasons} />
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ResultCard;

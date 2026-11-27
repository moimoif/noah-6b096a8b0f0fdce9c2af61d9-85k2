import { useRef, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import SiteLayout from '@/components/SiteLayout';
import Castle from '@/components/Castle';
import CheckForm from '@/components/CheckForm';
import ResultCard from '@/components/ResultCard';
import RecentChecks from '@/components/RecentChecks';
import HowItWorks from '@/components/HowItWorks';
import { runCheck, type CheckResponse } from '@/lib/guardian';
import { isBackendConfigured } from '@/lib/supabase';

const Index = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<CheckResponse | null>(null);
    const [refreshKey, setRefreshKey] = useState(0);
    const resultRef = useRef<HTMLDivElement>(null);

    const handleCheck = async (mint: string, websiteUrl: string) => {
        setLoading(true);
        setError(null);
        try {
            const res = await runCheck(mint, websiteUrl);
            setResult(res);
            setRefreshKey((k) => k + 1);
            requestAnimationFrame(() =>
                resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
            );
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <SiteLayout>
            <div className="grid gap-14">
                <section className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
                    <div className="grid gap-6">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-neon">
                                AI token safety checker
                            </p>
                            <h1 className="mt-3 font-display text-4xl font-bold leading-[1.08] sm:text-5xl lg:text-6xl">
                                Is the castle <span className="text-neon">holding?</span>
                            </h1>
                            <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
                                Paste a Solana token. The Guardian inspects its on-chain defenses and scouts the project
                                website, then scores the danger from 0 to 100.
                            </p>
                        </div>

                        {!isBackendConfigured && (
                            <div className="flex gap-3 rounded-xl border border-warn/40 bg-warn/10 p-4 text-sm text-warn">
                                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                                <p>
                                    Backend not connected. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your
                                    .env.local file.
                                </p>
                            </div>
                        )}

                        <CheckForm loading={loading} error={error} onSubmit={handleCheck} />
                    </div>

                    <div className="stars relative mx-auto w-full max-w-md rounded-3xl border border-border bg-card/40 p-4 shadow-neon">
                        <Castle tone="safe" className="h-auto w-full" />
                    </div>
                </section>

                {result && (
                    <div ref={resultRef} className="scroll-mt-24">
                        <ResultCard check={result.check} cached={result.cached} saved={result.saved} />
                    </div>
                )}

                <RecentChecks refreshKey={refreshKey} />
                <HowItWorks />
            </div>
        </SiteLayout>
    );
};

export default Index;

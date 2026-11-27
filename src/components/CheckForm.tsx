import { useEffect, useState, type FormEvent } from 'react';
import { Loader2, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MINT_PATTERN } from '@/lib/guardian';

interface CheckFormProps {
    loading: boolean;
    error: string | null;
    onSubmit: (mint: string, websiteUrl: string) => void;
}

const STEPS = [
    'Inspecting the gates (mint and freeze authority)…',
    'Counting the garrison (top holders)…',
    'Sending a scout to the website…',
    'Weighing the evidence…',
];

const CheckForm = ({ loading, error, onSubmit }: CheckFormProps) => {
    const [mint, setMint] = useState('');
    const [url, setUrl] = useState('');
    const [localError, setLocalError] = useState<string | null>(null);
    const [step, setStep] = useState(0);

    useEffect(() => {
        if (!loading) return;
        setStep(0);
        const t = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 2500);
        return () => clearInterval(t);
    }, [loading]);

    const handle = (e: FormEvent) => {
        e.preventDefault();
        const trimmed = mint.trim();
        if (!MINT_PATTERN.test(trimmed)) {
            setLocalError("That doesn't look like a Solana mint address (32 to 44 characters).");
            return;
        }
        setLocalError(null);
        onSubmit(trimmed, url.trim());
    };

    const shownError = localError ?? error;

    return (
        <form onSubmit={handle} className="surface grid gap-5 p-5 sm:p-6" noValidate>
            <div className="grid gap-2">
                <Label htmlFor="mint" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Token mint address
                </Label>
                <Input
                    id="mint"
                    value={mint}
                    onChange={(e) => setMint(e.target.value)}
                    placeholder="Paste the mint address…"
                    autoComplete="off"
                    spellCheck={false}
                    className="h-12 border-border bg-input font-mono text-sm"
                />
            </div>
            <div className="grid gap-2">
                <Label htmlFor="site" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Project website <span className="font-normal normal-case tracking-normal">(optional)</span>
                </Label>
                <Input
                    id="site"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://example.com"
                    autoComplete="off"
                    spellCheck={false}
                    className="h-12 border-border bg-input text-sm"
                />
            </div>

            {shownError && (
                <p role="alert" className="rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">
                    {shownError}
                </p>
            )}

            <Button type="submit" disabled={loading} className="h-12 text-base font-semibold shadow-neon">
                {loading ? (
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                ) : (
                    <Search className="mr-2 h-5 w-5" />
                )}
                {loading ? 'The Guardian is inspecting…' : 'Inspect the castle'}
            </Button>

            {loading && (
                <p className="text-center text-sm text-muted-foreground" aria-live="polite">
                    {STEPS[step]}
                </p>
            )}
        </form>
    );
};

export default CheckForm;

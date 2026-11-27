import { TONE_META, type Tone } from '@/lib/guardian';
import { cn } from '@/lib/utils';

const RULES: { label: string; points: string }[] = [
    { label: 'Mint authority still active', points: '+30' },
    { label: 'Freeze authority active', points: '+20' },
    { label: 'Top 10 holders own 80%+ (50%+ / 30%+)', points: '+25 (+18 / +8)' },
    { label: 'Permanent delegate set (Token-2022)', points: '+15' },
    { label: 'Transfer fee on every trade', points: '+5 to +10' },
    { label: 'Website red flags (promises, no team, copied text, urgency)', points: 'up to +25' },
];

const BANDS: { tone: Tone; range: string }[] = [
    { tone: 'safe', range: '0 to 24' },
    { tone: 'watch', range: '25 to 49' },
    { tone: 'siege', range: '50 to 74' },
    { tone: 'falling', range: '75 to 100' },
];

const HowItWorks = () => (
    <section id="how" className="scroll-mt-24">
        <h2 className="font-display text-2xl font-bold sm:text-3xl">How the score works</h2>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Each weakness adds danger points. The total is capped at 100. Strong defenses add nothing, so a clean token
            stays near zero.
        </p>

        <div className="mt-5 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
            <ul className="surface divide-y divide-border">
                {RULES.map((r) => (
                    <li key={r.label} className="flex items-center justify-between gap-4 px-5 py-3.5 text-sm">
                        <span>{r.label}</span>
                        <span className="shrink-0 font-mono text-xs text-danger">{r.points}</span>
                    </li>
                ))}
            </ul>

            <ul className="surface divide-y divide-border self-start">
                {BANDS.map((b) => (
                    <li key={b.tone} className="flex items-center justify-between gap-4 px-5 py-3.5 text-sm">
                        <span className={cn('flex items-center gap-2 font-semibold', TONE_META[b.tone].text)}>
                            <span className={cn('h-2 w-2 rounded-full', TONE_META[b.tone].dot)} />
                            {TONE_META[b.tone].label}
                        </span>
                        <span className="font-mono text-xs text-muted-foreground">{b.range}</span>
                    </li>
                ))}
            </ul>
        </div>
    </section>
);

export default HowItWorks;

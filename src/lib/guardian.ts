import { supabase, SUPABASE_ANON_KEY, SUPABASE_URL } from './supabase';

export type Severity = 'good' | 'info' | 'low' | 'medium' | 'high';

export interface Reason {
    id: string;
    category: 'onchain' | 'website';
    severity: Severity;
    title: string;
    detail: string;
    points: number;
}

export interface OnchainSnapshot {
    program: 'spl-token' | 'token-2022';
    mintAuthority: string | null;
    freezeAuthority: string | null;
    supply: string;
    supplyUi: string;
    decimals: number;
    top10Pct: number | null;
    topHolders: { address: string; pct: number }[];
    permanentDelegate: string | null;
    transferFeeBps: number;
}

export interface GuardianCheck {
    id: string | null;
    mint_address: string;
    website_url: string | null;
    token_name: string | null;
    token_symbol: string | null;
    score: number;
    verdict: string;
    reasons: Reason[];
    onchain: OnchainSnapshot | null;
    website_summary: string | null;
    website_status: 'ok' | 'failed' | 'skipped' | 'unconfigured';
    created_at: string;
}

export interface CheckResponse {
    check: GuardianCheck;
    cached?: boolean;
    saved?: boolean;
}

export type RecentCheck = Pick<
    GuardianCheck,
    'id' | 'mint_address' | 'token_name' | 'token_symbol' | 'score' | 'verdict' | 'created_at'
>;

export const MINT_PATTERN = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

/* Tone: how the castle is doing, driven by the Danger Score. */
export type Tone = 'safe' | 'watch' | 'siege' | 'falling';

export const toneFor = (score: number): Tone =>
    score < 25 ? 'safe' : score < 50 ? 'watch' : score < 75 ? 'siege' : 'falling';

export const TONE_META: Record<
    Tone,
    { label: string; blurb: string; text: string; badge: string; dot: string }
> = {
    safe: {
        label: 'Fortified',
        blurb: 'The walls are strong. No major weaknesses were found.',
        text: 'text-safe',
        badge: 'bg-safe/10 text-safe border-safe/30',
        dot: 'bg-safe',
    },
    watch: {
        label: 'Watchful',
        blurb: 'The castle stands, but a few weak spots deserve attention.',
        text: 'text-warn',
        badge: 'bg-warn/10 text-warn border-warn/30',
        dot: 'bg-warn',
    },
    siege: {
        label: 'Under Siege',
        blurb: 'Serious weaknesses. The castle is under attack.',
        text: 'text-danger',
        badge: 'bg-danger/10 text-danger border-danger/30',
        dot: 'bg-danger',
    },
    falling: {
        label: 'Falling',
        blurb: 'Critical danger. The walls are breaking.',
        text: 'text-danger',
        badge: 'bg-danger/15 text-danger border-danger/40',
        dot: 'bg-danger',
    },
};

export const shortAddr = (a: string, n = 4) => `${a.slice(0, n)}…${a.slice(-n)}`;

export function timeAgo(iso: string): string {
    const s = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
    if (s < 60) return 'just now';
    if (s < 3600) return `${Math.floor(s / 60)}m ago`;
    if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
    return `${Math.floor(s / 86400)}d ago`;
}

/** Runs the server-side check. Keys never touch the browser. */
export async function runCheck(mint: string, websiteUrl: string): Promise<CheckResponse> {
    const { data, error } = await supabase.functions.invoke('guardian-check', {
        body: { mint, websiteUrl: websiteUrl || undefined },
    });

    if (error) {
        let message = error.message;
        const ctx = (error as { context?: unknown }).context;
        if (ctx instanceof Response) {
            const body = await ctx.json().catch(() => null);
            if (body?.error) message = body.error;
        }
        throw new Error(message);
    }
    if (data?.error) throw new Error(data.error);
    return data as CheckResponse;
}

export async function fetchRecent(limit = 8): Promise<RecentCheck[]> {
    const { data, error } = await supabase
        .from('guardian_checks')
        .select('id, mint_address, token_name, token_symbol, score, verdict, created_at')
        .order('created_at', { ascending: false })
        .limit(limit);
    if (error) throw new Error(error.message);
    return (data ?? []) as RecentCheck[];
}

export async function fetchCheck(id: string): Promise<GuardianCheck | null> {
    const { data, error } = await supabase
        .from('guardian_checks')
        .select('*')
        .eq('id', id)
        .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as GuardianCheck | null) ?? null;
}

/** Fetches the narrated verdict (MP3) from the server-side voice function. */
export async function fetchVoice(checkId: string): Promise<Blob> {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/guardian-voice`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            apikey: SUPABASE_ANON_KEY ?? '',
            Authorization: `Bearer ${SUPABASE_ANON_KEY ?? ''}`,
        },
        body: JSON.stringify({ checkId }),
    });
    if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error ?? 'The Guardian voice is unavailable.');
    }
    return res.blob();
}

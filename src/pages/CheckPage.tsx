import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import SiteLayout from '@/components/SiteLayout';
import ResultCard from '@/components/ResultCard';
import { Button } from '@/components/ui/button';
import { fetchCheck, timeAgo, type GuardianCheck } from '@/lib/guardian';

const CheckPage = () => {
    const { id } = useParams<{ id: string }>();
    const [check, setCheck] = useState<GuardianCheck | null>(null);
    const [state, setState] = useState<'loading' | 'ready' | 'missing' | 'error'>('loading');

    useEffect(() => {
        if (!id) return;
        let active = true;
        setState('loading');
        fetchCheck(id)
            .then((c) => {
                if (!active) return;
                setCheck(c);
                setState(c ? 'ready' : 'missing');
            })
            .catch(() => active && setState('error'));
        return () => {
            active = false;
        };
    }, [id]);

    return (
        <SiteLayout>
            <Link
                to="/"
                className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
                <ArrowLeft className="h-4 w-4" />
                Inspect another token
            </Link>

            {state === 'loading' && <div className="h-96 animate-pulse rounded-3xl border border-border bg-muted/40" />}

            {state === 'ready' && check && (
                <div className="grid gap-3">
                    <ResultCard check={check} />
                    <p className="text-center text-xs text-muted-foreground">Checked {timeAgo(check.created_at)}</p>
                </div>
            )}

            {(state === 'missing' || state === 'error') && (
                <div className="surface grid justify-items-center gap-4 p-10 text-center">
                    <h1 className="font-display text-2xl font-bold">
                        {state === 'missing' ? 'This castle is not on record' : 'Could not load this check'}
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        {state === 'missing' ? 'The link may be wrong or the check was removed.' : 'Please try again shortly.'}
                    </p>
                    <Button asChild>
                        <Link to="/">Run a new check</Link>
                    </Button>
                </div>
            )}
        </SiteLayout>
    );
};

export default CheckPage;

import { useEffect, useRef, useState } from 'react';
import { Loader2, Square, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { fetchVoice } from '@/lib/guardian';

type VoiceState = 'idle' | 'loading' | 'playing';

const VoiceButton = ({ checkId }: { checkId: string }) => {
    const [state, setState] = useState<VoiceState>('idle');
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const urlRef = useRef<string | null>(null);

    const cleanup = () => {
        audioRef.current?.pause();
        audioRef.current = null;
        if (urlRef.current) URL.revokeObjectURL(urlRef.current);
        urlRef.current = null;
    };

    useEffect(() => cleanup, []);
    useEffect(() => {
        cleanup();
        setState('idle');
    }, [checkId]);

    const toggle = async () => {
        if (state === 'playing') {
            cleanup();
            setState('idle');
            return;
        }
        if (state === 'loading') return;

        setState('loading');
        try {
            const blob = await fetchVoice(checkId);
            const url = URL.createObjectURL(blob);
            urlRef.current = url;
            const audio = new Audio(url);
            audioRef.current = audio;
            audio.onended = () => {
                cleanup();
                setState('idle');
            };
            await audio.play();
            setState('playing');
        } catch (e) {
            cleanup();
            setState('idle');
            toast({
                variant: 'destructive',
                title: 'Guardian voice unavailable',
                description: e instanceof Error ? e.message : 'Please try again.',
            });
        }
    };

    return (
        <Button variant="outline" onClick={toggle} className="border-neon/40 bg-transparent hover:bg-neon/10">
            {state === 'loading' ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : state === 'playing' ? (
                <Square className="mr-2 h-4 w-4" />
            ) : (
                <Volume2 className="mr-2 h-4 w-4" />
            )}
            {state === 'playing' ? 'Stop' : state === 'loading' ? 'Summoning…' : 'Guardian voice'}
        </Button>
    );
};

export default VoiceButton;

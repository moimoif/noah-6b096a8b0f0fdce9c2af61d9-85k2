import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

const SiteLayout = ({ children }: { children: ReactNode }) => (
    <div className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur">
            <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
                <Link to="/" className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-neon/40 bg-neon/10 text-neon shadow-neon">
                        <ShieldCheck className="h-5 w-5" />
                    </span>
                    <span className="font-display text-lg font-bold tracking-wide">Solana Guardian</span>
                </Link>
                <nav className="flex items-center gap-5 text-sm text-muted-foreground">
                    <a href="/#recent" className="transition-colors hover:text-foreground">
                        Recent
                    </a>
                    <a href="/#how" className="transition-colors hover:text-foreground">
                        How it works
                    </a>
                </nav>
            </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:py-14">{children}</main>

        <footer className="border-t border-border/60 py-6">
            <p className="mx-auto max-w-5xl px-4 text-center text-xs text-muted-foreground">
                Educational tool. Not financial advice.
            </p>
        </footer>
    </div>
);

export default SiteLayout;

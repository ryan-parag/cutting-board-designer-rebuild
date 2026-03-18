import { Canvas } from '@/components/Canvas';
import { BoardSettings } from '@/components/BoardSettings';
import { StripController } from '@/components/StripController';
import { MetricsSummary } from '@/components/MetricsSummary';
import { useBoardStore } from '@/store/useBoardStore';
import { Trash2 } from 'lucide-react';

export default function Index() {
  const clearAllStrips = useBoardStore((s) => s.clearAllStrips);

  return (
    <div className="flex h-svh w-full overflow-hidden">
      {/* Configuration Sidebar */}
      <aside className="relative z-10 w-[360px] shrink-0 border-r border-black/10 bg-surface flex flex-col shadow-[-4px_0_24px_rgba(0,0,0,0.02)] max-lg:hidden">
        <header className="flex items-center gap-2 px-6 py-5 border-b border-border">
          <img src="/logo.svg" alt="Cutting Board Designer" className="h-6 w-6" />
          <h1 className="text-base text-zinc-950 font-extrabold text-muted-foreground">
            Cutting Board Designer
          </h1>
        </header>
        <div className="px-6 py-4">
          <BoardSettings />
        </div>
        <footer className="px-6 py-5 border-t border-border">
          <MetricsSummary />
        </footer>
      </aside>

      {/* Canvas Area */}
      <main className="relative flex-1 flex items-center justify-center p-0 overflow-auto">
        <div className="dot-grid absolute inset-0 z-0 pointer-events-none" />
        <div className="relative z-10 h-full w-full">
          <Canvas />
        </div>
      </main>

      {/* Configuration Sidebar */}
      <aside className="relative z-10 w-[360px] shrink-0 border-l border-black/10 bg-surface flex flex-col shadow-[-4px_0_24px_rgba(0,0,0,0.02)] max-lg:hidden h-full">
        <StripController />
      </aside>

      {/* Mobile Bottom Sheet (simplified) */}
      <MobileControls />
    </div>
  );
}

function MobileControls() {
  const clearAllStrips = useBoardStore((s) => s.clearAllStrips);

  return (
    <div className="fixed inset-x-0 bottom-0 z-20 lg:hidden">
      <details className="group">
        <summary className="flex items-center justify-center gap-2 bg-surface border-t border-border px-4 py-3 cursor-pointer transition">
          <div className="h-1 w-8 rounded-full bg-muted-foreground/30" />
        </summary>
        <div className="bg-background border-t border-border max-h-[70vh] overflow-y-auto px-4 py-4 space-y-6">
          <BoardSettings />
          <div className="h-px bg-border" />
          <StripController />
          <button
            onClick={clearAllStrips}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-destructive transition-colors"
          >
            <Trash2 size={12} />
            Clear all strips
          </button>
          <div className="h-px bg-border" />
          <MetricsSummary />
        </div>
      </details>
    </div>
  );
}

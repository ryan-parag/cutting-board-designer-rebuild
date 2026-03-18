import { Canvas } from '@/components/Canvas';
import { BoardSettings } from '@/components/BoardSettings';
import { StripController } from '@/components/StripController';
import { MetricsSummary } from '@/components/MetricsSummary';
import { useBoardStore } from '@/store/useBoardStore';
import { Trash2, Github, InfoIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogTrigger } from '@/components/ui/dialog';
import About from '@/components/About';

export default function Index() {
  return (
    <div className="flex h-svh w-full overflow-hidden">
      {/* Configuration Sidebar */}
      <aside className="relative z-10 w-[360px] shrink-0 border-r border-black/10 bg-surface flex flex-col shadow-[-4px_0_24px_rgba(0,0,0,0.02)] max-lg:hidden">
        <header className="flex items-center gap-2 px-6 py-5 border-b border-border">
          <img src="/logo.svg" alt="Cutting Board Designer" className="h-6 w-6" />
          <h1 className="flex-1 text-base text-zinc-950 font-extrabold text-muted-foreground">
            Cutting Board Designer
          </h1>
          <Dialog>
            <DialogTrigger>
              <Button variant="icon" size="xs">
                <InfoIcon size={16} />
              </Button>
            </DialogTrigger>
            <About/>
          </Dialog>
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
        <summary className="flex flex-col items-end justify-center gap-1 bg-transparent px-4 py-0 mb-6 cursor-pointer transition">
          <div className="flex flex-col px-8 py-3 rounded-full bg-white border border-black/10 shadow-sm items-center gap-0.5 transition hover:bg-muted active:scale-95 transform">
            <div className="h-1 w-5 rounded-full bg-muted-foreground/30" />
            <span className="text-sm mt-1 font-bold text-zinc-700">Controls</span>
          </div>
        </summary>
        <div className="bg-white border-t border-border max-h-[70vh] overflow-y-auto px-4 py-4 space-y-6">
          <div className="flex justify-between items-center">
            <div className="inline-flex text-sm font-extrabold gap-1 items-center transition group z-20">
              <img src="/logo.svg" alt="Cutting Board Designer" className="h-5 w-5" />
              <span>Cutting Board Designer</span>
            </div>
            <Dialog>
              <DialogTrigger>
                <Button variant="outline" size="xs">
                  About
                  <InfoIcon size={16} />
                </Button>
              </DialogTrigger>
              <About/>
            </Dialog>
          </div>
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

import { Canvas } from '@/components/Canvas';
import { BoardSettings } from '@/components/BoardSettings';
import { StripController } from '@/components/StripController';
import { MetricsSummary } from '@/components/MetricsSummary';
import { useBoardStore } from '@/store/useBoardStore';
import { SlidersHorizontal, InfoIcon, LayoutGrid } from 'lucide-react';
import { Button } from '@/components/ui/button';
import FeedbackPopover from '@/components/FeedbackPopover';
import { Stepper } from '@/components/Stepper';
import { CutStrips } from '@/components/steps/CutStrips';
import { GluePanel } from '@/components/steps/GluePanel';
import { CutSlices } from '@/components/steps/CutSlices';
import { FinalGlueUp } from '@/components/steps/FinalGlueUp';
import { NavLink } from '@/components/NavLink';
import { Drawer } from 'vaul';
import { AuthButton } from '@/components/AuthButton';

function Designer() {
  return (
    <div className="flex h-screen w-full overflow-hidden">
      {/* Configuration Sidebar */}
      <aside className="relative z-10 w-[360px] shrink-0 border-r border-black/10 bg-surface flex flex-col shadow-[-4px_0_24px_rgba(0,0,0,0.02)] max-lg:hidden">
        <header className="flex items-center gap-1 px-6 py-5 border-b border-border">
          <img src="/logo.svg" alt="Cutting Board Designer" className="h-6 w-6" />
          <h1 className="flex-1 text-base text-zinc-950 font-extrabold text-muted-foreground">
            Cutting Board Designer
          </h1>
          <NavLink to="/about">
            <Button variant="outline" size="icon" className="rounded-full bg-black/5 border-black/10 backdrop-blur-xl hover:bg-white">
              <InfoIcon size={16} />
            </Button>
          </NavLink>
          <AuthButton/>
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
      <MobileControls />
    </div>
  );
}

export default function Index() {
  const { config, user, currentStep } = useBoardStore();
  const steps = [
    { name: 'Design', children: <Designer /> },
    { name: 'Cut Strips', children: <CutStrips /> },
    { name: 'Glue Panel', children: <GluePanel /> },
  ];

  if (config.boardType === 'end') {
    steps.push({ name: 'Cut Slices', children: <CutSlices /> });
    steps.push({ name: 'Final Glue-up', children: <FinalGlueUp /> });
  }

  console.log(config)

  return (
    <div className="h-svh w-full overflow-y-scroll">
      <div className={`absolute top-7 left-6 z-50 inline-flex items-center gap-2 ${currentStep === 0 && 'lg:hidden'}`}>
        <AuthButton/>
      </div>
      {
        user && (
          <div className={`absolute top-7 right-6 z-50 inline-flex ${currentStep === 0 && 'lg:hidden'} items-center gap-2`}>
          <NavLink to="/my-designs">
            <Button variant="outline" size="icon" className="rounded-full bg-black/5 border-black/10 backdrop-blur-xl hover:bg-white">
              <LayoutGrid size={16} />
            </Button>
          </NavLink>
          </div>
        )
      }
      <Stepper steps={steps} />
      <FeedbackPopover/>
    </div>
  );
}

function MobileControls() {
  return (
    <Drawer.Root direction="right">
      <Drawer.Trigger className="inline-flex flex-col p-3 rounded-full bg-black/10 backdrop-blur-xl shadow-lg items-center gap-0.5 transition hover:bg-muted active:scale-95 transform absolute inset-x-0 bottom-8 left-auto right-20 z-20 lg:hidden w-12 h-12">
        <SlidersHorizontal size={20} />
      </Drawer.Trigger>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/40" />
        <Drawer.Content
          className="right-2 top-2 bottom-2 fixed outline-none flex z-50 w-[90%] max-w-[400px]"
          // The gap between the edge of the screen and the drawer is 8px in this case.
          style={{ '--initial-transform': 'calc(100% + 8px)' }}
        >
          <div className="h-full w-full grow flex flex-col rounded-[16px] bg-white overflow-y-auto py-4 space-y-2 flex-1">
            <div className="w-full mx-auto">
              <div className="px-4">
                <div className="flex justify-between items-center">
                  <div className="inline-flex text-sm font-extrabold gap-1 items-center transition group z-20">
                    <img src="/logo.svg" alt="Cutting Board Designer" className="h-5 w-5" />
                    <span>Cutting Board Designer</span>
                  </div>
                  <div className="inline-flex items-center gap-1">
                    <NavLink to="/about">
                      <Button variant="outline" size="icon" className="rounded-full bg-black/5 border-black/10 backdrop-blur-xl hover:bg-white">
                        <InfoIcon size={16} />
                      </Button>
                    </NavLink>
                  </div>
                </div>
                <div className="h-px bg-transparent my-2" />
                <BoardSettings />
                </div>
                <div className="h-px bg-border" />
                <StripController />
                <div className="h-px bg-border" />
                <div className="px-4 mt-4">
                  <MetricsSummary />
                </div>
            </div>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

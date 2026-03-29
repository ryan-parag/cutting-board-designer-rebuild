import { useBoardStore } from '@/store/useBoardStore';
import { Button } from './ui/button';
import React from 'react';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';

export interface Step {
  name: string;
  children: React.ReactNode;
}

export interface StepperProps {
  steps: Step[];
}

export function Stepper({ steps }: StepperProps) {
  const { currentStep, setCurrentStep } = useBoardStore();
  const step = steps[currentStep];

  return (
    <div className="flex flex-col h-full">
      <header className="flex items-center justify-center gap-2 px-8 py-4 fixed top-4 left-1/2 -translate-x-1/2 z-20 rounded-full bg-black/10 backdrop-blur-xl shadow-lg w-full max-w-80"
      style={{ boxShadow: '0 24px 60px rgba(0, 0, 0, 0.08)' }}
    >
        <div className="absolute left-2">
          {currentStep > 0 && (
            <Button
              onClick={() => setCurrentStep(currentStep - 1)}
              size="icon"
              className="rounded-full"
            >
              <ChevronLeft/>
            </Button>
          )}
        </div>
        <div className="flex items-center gap-1">
          <div
            className="flex items-center gap-1"
          >
            <span className="text-base">{currentStep + 1} / {steps.length}</span>
            {steps.map((s, i) => (
              <>
                {i === currentStep && (
                  <React.Fragment key={s.name}>
                    <span className="text-base font-bold ml-1">{s.name}</span>
                  </React.Fragment>
                )}
              </>
          ))}
          </div>
        </div>
        <div className="absolute right-2">
          {
          currentStep < steps.length - 1 ? (
              <Button
                onClick={() => setCurrentStep(currentStep + 1)}
                size="icon"
                className="rounded-full"
              >
                <ChevronRight/>
              </Button>
            )
            :
            (
              <Button
                onClick={() => setCurrentStep(0)}
                size="icon"
                className="rounded-full bg-transparent text-black hover:bg-black/10 hover:text-black"
              >
                <RotateCcw/>
              </Button>
            )
          }
        </div>
      </header>
      <div className="flex-1">{step.children}</div>
    </div>
  );
}

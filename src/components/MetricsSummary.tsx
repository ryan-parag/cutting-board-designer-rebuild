import { useBoardStore } from '@/store/useBoardStore';
import { getSpecieById } from '@/data/species';
import { Button } from './ui/button';
import { Save, Cloud, AlertCircle, Plus } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { SaveAuthButton } from './AuthButton';

export function MetricsSummary() {
  const { metrics, config, unitSystem, saveDesign, user, resetBoard } = useBoardStore();
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const { toast } = useToast();

  const handleNewDesign = () => {
    resetBoard();
    toast({
      title: 'New design',
      description: 'Started a fresh cutting board design.',
    });
  };

  const handleSaveDesign = async () => {
    setIsSaving(true);
    setSaveError(null);
    
    try {
      await saveDesign(config.name);
      
      if (user) {
        toast({
          title: 'Design saved',
          description: `"${config.name}" has been saved to your account.`,
        });
      } else {
        toast({
          title: 'Design saved locally',
          description: `"${config.name}" has been saved to your browser. Sign in to sync designs across devices.`,
        });
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to save design';
      setSaveError(message);
      
      toast({
        title: 'Save error',
        description: message,
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Conversion factor: 1 inch = 25.4mm
  const convertValue = (value: number) =>
    unitSystem === 'metric' ? parseFloat((value * 25.4).toFixed(2)) : value;
  const unitLabel = unitSystem === 'metric' ? 'mm' : '"';
  const weightUnit = unitSystem === 'metric' ? 'kg' : 'lbs';
  const weightValue = unitSystem === 'metric'
    ? parseFloat((metrics.weight / 2.20462).toFixed(2))
    : metrics.weight;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-x-4 gap-y-2">
        <Metric label="Board Width" value={`${convertValue(metrics.boardWidth).toFixed(2)}${unitLabel}`} />
        <Metric label="Edge Length" value={`${convertValue(metrics.edgeBoardLength).toFixed(1)}${unitLabel}`} />
        <Metric label="End Length" value={`${convertValue(metrics.endBoardLength).toFixed(2)}${unitLabel}`} />
        <Metric label="End Slices" value={`${metrics.endGrainSlices}`} />
        <Metric label="Board Feet" value={metrics.totalBoardFeet.toFixed(2)} />
        <Metric label="Est. Cost" value={`$${metrics.estimatedCost.toFixed(2)}`} />
        <Metric label="Weight" value={`${weightValue.toFixed(1)} ${weightUnit}`} />
        <Metric label="Leftover" value={`${convertValue(metrics.fractionalLeftover).toFixed(3)}${unitLabel}`} />
      </div>

      {Object.keys(metrics.woodUsed).length > 0 && (
        <div className="pt-2 border-t border-border/50">
          <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            Wood Used
          </span>
          <div className="mt-1.5 space-y-1">
            {Object.entries(metrics.woodUsed).map(([specieId, bf]) => {
              const sp = getSpecieById(specieId);
              return (
                <div key={specieId} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5">
                    <div className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: sp?.color }} />
                    <span className="text-foreground">{sp?.name ?? specieId}</span>
                  </div>
                  <span className="tabular-nums text-muted-foreground">{bf.toFixed(2)} bf</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="h-px my-4 bg-black/50" />

      {saveError && (
        <div className="flex gap-2 p-2 rounded-md bg-red-50 border border-red-200">
          <AlertCircle size={16} className="text-red-600 mt-0.5 flex-shrink-0" />
          <span className="text-xs text-red-700">{saveError}</span>
        </div>
      )}

      <div className="space-y-2">
        {
          user ? (
            <>
              <Button
                variant="default"
                size="sm"
                className="w-full gap-2 mt-2"
                onClick={handleSaveDesign}
                disabled={isSaving}
              >
                {isSaving ? 'Saving to Cloud...' : 'Save Design'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full gap-2"
                onClick={handleNewDesign}
              >
                <Plus size={16} />
                New Design
              </Button>
            </>
          )
          :
          (
            <>
              <SaveAuthButton/>
              <p className="text-xs text-muted-foreground text-center px-2">
                <strong>Sign in</strong> to save designs to your account and access them across devices.
              </p>
            </>
          )
        }
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col">
      <span className="text-[10px] text-muted-foreground">{label}</span>
      <span className="text-sm font-semibold tabular-nums text-foreground">{value}</span>
    </div>
  );
}

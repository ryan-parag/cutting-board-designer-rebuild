import { useBoardStore } from '@/store/useBoardStore';
import { getSpecieById } from '@/data/species';

export function MetricsSummary() {
  const { metrics } = useBoardStore();

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-x-4 gap-y-2">
        <Metric label="Board Width" value={`${metrics.boardWidth.toFixed(2)}"`} />
        <Metric label="Edge Length" value={`${metrics.edgeBoardLength.toFixed(1)}"`} />
        <Metric label="End Length" value={`${metrics.endBoardLength.toFixed(2)}"`} />
        <Metric label="End Slices" value={`${metrics.endGrainSlices}`} />
        <Metric label="Board Feet" value={metrics.totalBoardFeet.toFixed(2)} />
        <Metric label="Est. Cost" value={`$${metrics.estimatedCost.toFixed(2)}`} />
        <Metric label="Weight" value={`${metrics.weight.toFixed(1)} lbs`} />
        <Metric label="Leftover" value={`${metrics.fractionalLeftover.toFixed(3)}"`} />
      </div>

      {Object.keys(metrics.woodUsed).length > 0 && (
        <div className="pt-2 border-t border-border/50">
          <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Wood Used</span>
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

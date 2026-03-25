import { useBoardStore } from '@/store/useBoardStore';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getSpecieById } from '@/data/species';

export function CutStrips() {
  const { config, metrics } = useBoardStore();
  const { strips, sourceBoardLength, sourceBoardThickness, kerf } = config;

  return (
    <div className="w-full max-w-4xl mx-auto pt-24 p-6 space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold mb-2">Step 2: Cut Strips</h1>
        <p className="text-muted-foreground">Cut individual strips from your source board(s) according to the specifications below.</p>
      </div>

      {/* Source Board Overview */}
      <Card className="p-6 bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
        <h2 className="text-lg font-semibold mb-4">Source Board(s)</h2>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Length</p>
            <p className="text-2xl font-bold">{sourceBoardLength}"</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Thickness</p>
            <p className="text-2xl font-bold">{sourceBoardThickness}"</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Total Wood Needed</p>
            <p className="text-2xl font-bold">{metrics.totalBoardFeet.toFixed(1)} BF</p>
          </div>
        </div>
      </Card>

      {/* Cutting Plan */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Cutting Plan</h2>
        <p className="text-muted-foreground mb-4">Cut {strips.length} strips to the following widths (grouped by species and dimension):</p>
        
        <div className="space-y-3">
          {(() => {
            // Group strips by species and width
            interface GroupedStrip {
              specieId: string;
              specieName: string;
              color: string;
              width: number;
              count: number;
            }

            const grouped = strips.reduce((acc, strip) => {
              const specie = getSpecieById(strip.specieId);
              const key = `${strip.specieId}-${strip.width}`;
              
              if (!acc[key]) {
                acc[key] = {
                  specieId: strip.specieId,
                  specieName: specie?.name || 'Unknown',
                  color: specie?.color || '#ccc',
                  width: strip.width,
                  count: 0,
                };
              }
              acc[key].count += 1;
              return acc;
            }, {} as Record<string, GroupedStrip>);

            return Object.values(grouped).map((group) => (
              <Card key={`${group.specieId}-${group.width}`} className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-4 flex-1">
                  <div className="flex items-center gap-3">
                    <Badge variant="outline" className="text-lg font-semibold">
                      {group.count} {group.count === 1 ? 'Strip' : 'Strips'}
                    </Badge>
                    <div 
                      className="w-4 h-20 rounded border border-black/10" 
                      style={{ backgroundColor: group.color }}
                    />
                  </div>
                  <div>
                    <p className="font-semibold">{group.specieName}</p>
                    <p className="text-sm text-muted-foreground">Width: {group.width}"</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Dimensions</p>
                  <p className="font-mono font-semibold">{group.width}" × {sourceBoardLength}" × {sourceBoardThickness}"</p>
                </div>
              </Card>
            ));
          })()}
        </div>
      </div>

      {/* Instructions */}
      <Card className="p-6 space-y-4">
        <h2 className="text-xl font-semibold">Cutting Instructions</h2>
        <ol className="space-y-3 list-decimal list-inside">
          <li className="text-sm"><span className="font-semibold">Prepare your boards:</span> Ensure your source material is square and flat. Mill all boards to {sourceBoardThickness}" thickness.</li>
          <li className="text-sm"><span className="font-semibold">Set up your saw:</span> Use a table saw with a sharp blade set to the correct width for each strip.</li>
          <li className="text-sm"><span className="font-semibold">Cut to length:</span> Cross-cut all material to {sourceBoardLength}" length.</li>
          <li className="text-sm"><span className="font-semibold">Rip strips:</span> Rip each strip to its specified width in the order shown above. Use a fence for safety and accuracy.</li>
          <li className="text-sm"><span className="font-semibold">Sand smooth:</span> Sand all strips to 120 grit or higher to prepare for gluing.</li>
          <li className="text-sm"><span className="font-semibold">Keep organized:</span> Label or arrange strips in order - this will make assembly easier.</li>
        </ol>
      </Card>

      {/* Panel Overview */}
      <Card className="p-6 bg-gradient-to-br from-green/5 to-green/10 border-green/20">
        <h2 className="text-lg font-semibold mb-4">Resulting Panel</h2>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Panel Width</p>
            <p className="text-2xl font-bold">{metrics.boardWidth.toFixed(1)}"</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Panel Length</p>
            <p className="text-2xl font-bold">{sourceBoardLength}"</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Panel Thickness</p>
            <p className="text-2xl font-bold">{sourceBoardThickness}"</p>
          </div>
        </div>
      </Card>
    </div>
  );
}

import { useBoardStore } from '@/store/useBoardStore';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

export function CutSlices() {
  const { config, metrics } = useBoardStore();
  const { sourceBoardLength, endGrainThickness, kerf } = config;
  const totalKerf = metrics.endGrainSlices * kerf;
  const usableLength = metrics.endGrainSlices * endGrainThickness;

  return (
    <div className="w-full max-w-4xl mx-auto pt-24 p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Step 4: Cut Slices</h1>
        <p className="text-muted-foreground">Cross-cut your edge-grain panel into slices for end-grain assembly.</p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <p className="text-xs text-muted-foreground mb-1">Number of Slices</p>
          <p className="text-3xl font-bold">{metrics.endGrainSlices}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground mb-1">Slice Thickness</p>
          <p className="text-3xl font-bold">{endGrainThickness}"</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground mb-1">Total Kerf Loss</p>
          <p className="text-3xl font-bold">{totalKerf.toFixed(2)}"</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground mb-1">Source Length</p>
          <p className="text-3xl font-bold">{sourceBoardLength}"</p>
        </Card>
      </div>

      {/* Cutting Plan */}
      <Card className="p-6 bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
        <h2 className="text-lg font-semibold mb-4">Cut Plan</h2>
        <div className="space-y-3">
          <div>
            <p className="text-sm text-muted-foreground mb-2">Starting from one end of your edge-grain panel:</p>
            <div className="font-mono text-sm bg-white/50 p-3 rounded">
              <p>Panel Length: {sourceBoardLength}"</p>
              <p>First cut: {endGrainThickness}" + {kerf}" (kerf) = {(endGrainThickness + kerf).toFixed(2)}"</p>
              <p>Repeat × {metrics.endGrainSlices} times</p>
              <p className="pt-2 border-t border-black/10 mt-2">Total used: {usableLength.toFixed(2)}"</p>
              <p className="text-muted-foreground">Leftover scrap: {metrics.fractionalLeftover.toFixed(2)}"</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Individual Slice Specs */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Each Slice Dimensions</h2>
        <Card className="p-6 space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Thickness</p>
              <p className="text-2xl font-bold">{endGrainThickness}"</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Width</p>
              <p className="text-2xl font-bold">{metrics.boardWidth.toFixed(1)}"</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Height</p>
              <p className="text-2xl font-bold">{config.sourceBoardThickness}"</p>
            </div>
          </div>
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Each slice shows the end-grain pattern of the wood strips - this is what will be visible on the face of your {metrics.endGrainSlices} slices stacked together.
            </AlertDescription>
          </Alert>
        </Card>
      </div>

      {/* Cutting Setup */}
      <Card className="p-6 space-y-4">
        <h2 className="text-lg font-semibold mb-4">Equipment & Setup</h2>
        <div className="space-y-4">
          <div>
            <p className="font-semibold text-sm mb-2">Recommended Tools:</p>
            <ul className="space-y-1 text-sm">
              <li>• Band saw with a fresh blade {endGrainThickness > 1 ? '(for clean cuts on thick pieces)' : '(fine-tooth for smooth cuts)'}</li>
              <li>• Table saw with a stop block (for repeatable cuts)</li>
              <li>• Miter gauge or cross-cut sled</li>
              <li>• Measuring tape and pencil</li>
              <li>• Hearing protection (cross-cutting is loud)</li>
            </ul>
          </div>
        </div>
      </Card>

      {/* Step by Step */}
      <Card className="p-6 space-y-4">
        <h2 className="text-lg font-semibold mb-4">Cutting Procedure</h2>
        <ol className="space-y-3 list-decimal list-inside">
          <li className="text-sm"><span className="font-semibold">Set up stop block:</span> Install a stop block on your miter gauge exactly {(endGrainThickness + kerf).toFixed(2)}" from the blade.</li>
          <li className="text-sm"><span className="font-semibold">First cut:</span> Make one cut at {(endGrainThickness + kerf).toFixed(2)}" to establish the kerf.</li>
          <li className="text-sm"><span className="font-semibold">Repeat cuts:</span> Make {metrics.endGrainSlices} cuts total, moving the stop block forward slightly if needed to account for blade width.</li>
          <li className="text-sm"><span className="font-semibold">Sand edges:</span> Sand all edges of each slice smooth (120 grit minimum).</li>
          <li className="text-sm"><span className="font-semibold">Organize slices:</span> Lay out all slices in order - you'll alternate or rotate them in the next step depending on your design.</li>
        </ol>
      </Card>

      {/* Pattern Info */}
      {config.flipEveryOther || config.rotateEveryOther ? (
        <Alert className="bg-blue-50 border-blue-200">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <strong>Pattern Info:</strong>
            {config.flipEveryOther && ' Every other slice will be flipped.'}
            {config.rotateEveryOther && ' Every other slice will be rotated.'}
            {config.flipEveryOther && config.rotateEveryOther && ' Both flips and rotations are applied.'}
          </AlertDescription>
        </Alert>
      ) : null}

      {/* Next Steps */}
      <Card className="p-6 bg-green-50 border-green-200">
        <h2 className="text-lg font-semibold mb-3">Next Step</h2>
        <p className="text-sm mb-3">Once all {metrics.endGrainSlices} slices have been cut and the edges are smooth, proceed to the final glue-up. You'll arrange the slices according to your design pattern and glue them together to create the finished board.</p>
        <p className="text-sm font-semibold">✓ Ready to glue the final end-grain assembly →</p>
      </Card>
    </div>
  );
}

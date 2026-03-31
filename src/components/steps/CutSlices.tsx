import { useRef } from 'react';
import { useBoardStore } from '@/store/useBoardStore';
import { Card } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, LayoutGrid } from 'lucide-react';
import { Canvas as R3FCanvas } from '@react-three/fiber';
import { EndGrainScene, CameraControls, BOARD_HEIGHT } from '@/components/Canvas';
import { AuthButton } from '../AuthButton';
import { NavLink } from '../NavLink';
import { Button } from '../ui/button';

export function CutSlices() {
  const { config, metrics, user } = useBoardStore();
  const { sourceBoardLength, endGrainThickness, kerf } = config;
  const totalKerf = metrics.endGrainSlices * kerf;
  const usableLength = metrics.endGrainSlices * endGrainThickness;
  const totalWidth = config.strips.reduce((sum, s) => sum + s.width, 0);
  const controlsRef = useRef<any>();

  return (
    <div className="w-full pt-24 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="absolute top-7 right-6 z-50 inline-flex items-center gap-2">
          {
            user && (
              <NavLink to="/my-designs">
                <Button variant="outline" size="icon" className="rounded-full bg-black/5 border-black/10 backdrop-blur-xl hover:bg-white">
                  <LayoutGrid size={16} />
                </Button>
              </NavLink>
            )
          }
          <AuthButton/>
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold mb-2">Step 4: Cut Slices</h1>
          <p className="text-muted-foreground">Cross-cut your edge-grain panel into slices for end-grain assembly.</p>
        </div>

        {/* Summary Stats */}
        <div className="flex flex-col">
          <h2 className="text-lg font-semibold mb-4">Slide Dimensions</h2>
           {/* Summary Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="p-4">
              <p className="text-xs text-muted-foreground mb-1">Number of Slices</p>
              <p className="text-xl font-bold">{metrics.endGrainSlices}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-muted-foreground mb-1">Slice Thickness</p>
              <p className="text-xl font-bold">{endGrainThickness}"</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-muted-foreground mb-1">Total Kerf Loss</p>
              <p className="text-xl font-bold">{totalKerf.toFixed(2)}"</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-muted-foreground mb-1">Source Length</p>
              <p className="text-xl font-bold">{sourceBoardLength}"</p>
            </Card>
          </div>
        </div>

        {/* Main 50/50 Layout */}
        <div className="grid lg:grid-cols-2 gap-8 items-start">
          {/* Left: Visualization */}
          <Card className="p-3 bg-gradient-to-br from-slate-50 to-slate-100 h-fit lg:sticky lg:top-32">
            <h2 className="text-lg font-semibold mb-2">3D Slices View</h2>
            <div className="relative bg-white/50 rounded h-64 md:h-80 overflow-hidden shadow-inner border border-black/5">
              <CameraControls controlsRef={controlsRef} />
              <R3FCanvas camera={{ position: [0, 8, 12], fov: 40 }} shadows gl={{ alpha: true }}>
                <EndGrainScene
                  strips={config.strips}
                  numSlices={metrics.endGrainSlices}
                  sourceBoardThickness={config.sourceBoardThickness}
                  endGrainThickness={endGrainThickness}
                  totalWidth={totalWidth}
                  endBoardLength={metrics.endBoardLength}
                  flipEveryOther={false} // Show raw cuts
                  rotateEveryOther={false}
                  height={BOARD_HEIGHT}
                  thickness={config.sourceBoardThickness}
                  controlsRef={controlsRef}
                  gap={1} // Add a gap to visualize the cut lines
                  showDimensions={false} // Remove dimensions for step 4
                />
              </R3FCanvas>
            </div>
            <p className="text-xs text-muted-foreground text-center mt-4">Panel cross-cut into individual slices</p>
          </Card>

          {/* Right: Content */}
          <div className="space-y-6">
            {/* Cutting Plan */}
            <Card className="p-6 bg-gradient-to-b from-zinc-700 to-zinc-800 text-white">
              <h2 className="text-lg font-semibold mb-2">Cut Plan</h2>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-white/70 mb-2">Starting from one end of your edge-grain panel:</p>
                  <div className="font-mono text-sm bg-black/50 p-3 rounded">
                    <p>Panel Length: {sourceBoardLength}"</p>
                    <p>First cut: {endGrainThickness}" + {kerf}" (kerf) = {(endGrainThickness + kerf).toFixed(2)}"</p>
                    <p>Repeat × {metrics.endGrainSlices} times</p>
                    <p className="pt-2 border-t border-black/10 mt-2">Total used: {usableLength.toFixed(2)}"</p>
                    <p className="text-white/70">Leftover scrap: {metrics.fractionalLeftover.toFixed(2)}"</p>
                  </div>
                </div>
              </div>
            </Card>

            {/* Individual Slice Specs */}
            <div>
              <h2 className="text-xl font-semibold mb-4">Each Slice Dimensions</h2>
              <Card className="p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 md:gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Thickness</p>
                    <p className="text-xl md:text-2xl font-bold">{endGrainThickness}"</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Width</p>
                    <p className="text-xl md:text-2xl font-bold">{metrics.boardWidth.toFixed(1)}"</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Height</p>
                    <p className="text-xl md:text-2xl font-bold">{config.sourceBoardThickness}"</p>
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
        </div>
      </div>
    </div>
  );
}

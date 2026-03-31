import { useRef } from 'react';
import { useBoardStore } from '@/store/useBoardStore';
import { Card } from '@/components/ui/card';
import { AlertCircle, LayoutGrid } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Canvas as R3FCanvas } from '@react-three/fiber';
import { Button } from '../ui/button';
import { NavLink } from '../NavLink';
import { AuthButton } from '../AuthButton';
import { Lighting, BoardScene, CameraControls, BOARD_HEIGHT } from '@/components/Canvas';

export function GluePanel() {
  const { config, metrics, user } = useBoardStore();
  const { strips, sourceBoardThickness } = config;
  const controlsRef = useRef<any>();
  const totalWidth = strips.reduce((sum, s) => sum + s.width, 0);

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
          <h1 className="text-2xl md:text-3xl font-extrabold mb-2">Step 3: Glue Panel</h1>
          <p className="text-muted-foreground">Join all strips together to create the edge-grain panel.</p>
        </div>

        <div className="flex flex-col">
          <h2 className="text-lg font-semibold mb-4">Final Panel Dimensions</h2>
           {/* Summary Stats */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <Card className="p-4">
              <p className="text-xs text-muted-foreground mb-1">Width</p>
              <p className="text-xl font-bold">{metrics.boardWidth.toFixed(1)}"</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-muted-foreground mb-1">Length</p>
              <p className="text-xl font-bold">{config.sourceBoardLength}"</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-muted-foreground mb-1">Thickness</p>
              <p className="text-xl font-bold">{sourceBoardThickness}"</p>
            </Card>
          </div>
        </div>

        {/* Main 50/50 Layout */}
        <div className="grid lg:grid-cols-2 gap-8 items-start">
          {/* Left: Visualization */}
          <Card className="p-3 bg-gradient-to-br from-slate-50 to-slate-100 h-fit lg:sticky lg:top-32">
            <h2 className="text-lg font-semibold mb-2">3D Panel View</h2>
            <div className="relative bg-white/50 rounded h-64 md:h-80 overflow-hidden shadow-inner border border-black/5">
              <CameraControls controlsRef={controlsRef} />
              <R3FCanvas camera={{ position: [0, 8, 12], fov: 40 }} shadows gl={{ alpha: true }}>
                <BoardScene
                  strips={strips}
                  boardLength={config.sourceBoardLength}
                  totalWidth={totalWidth}
                  height={BOARD_HEIGHT}
                  selectedStripId={null}
                  thickness={sourceBoardThickness}
                  controlsRef={controlsRef}
                />
              </R3FCanvas>
            </div>
            <p className="text-xs text-muted-foreground text-center mt-4">Assembled edge-grain panel</p>
          </Card>

          {/* Right: Content */}
          <div className="space-y-6">
            {/* Materials Needed */}
            <Card className="p-6 bg-blue-50 border-blue-200">
              <h2 className="text-lg font-semibold mb-4">Materials & Tools</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="font-semibold text-sm mb-2">Materials:</p>
                  <ul className="space-y-1 text-sm">
                    <li>• Wood glue (polyurethane or PVA)</li>
                    <li>• Clamps (minimum {Math.ceil(strips.length / 2)})</li>
                    <li>• Cauls (straight boards)</li>
                    <li>• Waxed paper</li>
                  </ul>
                </div>
                <div>
                  <p className="font-semibold text-sm mb-2">Tools:</p>
                  <ul className="space-y-1 text-sm">
                    <li>• Jointer or hand plane</li>
                    <li>• Tape measure</li>
                    <li>• Square</li>
                    <li>• Brush for glue</li>
                  </ul>
                </div>
              </div>
            </Card>

            {/* Grain Direction Notice */}
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>Grain Orientation:</strong> All strips are oriented with grain running lengthwise ({config.sourceBoardLength}"). This creates the classic edge-grain pattern.
              </AlertDescription>
            </Alert>

            {/* Step by Step Instructions */}
            <Card className="p-6 space-y-4">
              <h2 className="text-lg font-semibold">Glue-up Procedure</h2>

              <div className="space-y-3">
                <div className="border-l-4 border-primary pl-4 py-2">
                  <h3 className="font-semibold text-sm mb-1">Preparation</h3>
                  <ol className="space-y-1 text-sm list-decimal list-inside">
                    <li>Joint all strip edges that will be glued to ensure they're square and flat.</li>
                    <li>Do a dry run: lay out strips in order without glue and verify alignment.</li>
                    <li>Lay waxed paper on your work surface to prevent glue from sticking.</li>
                    <li>Set up clamps on the work surface with cauls on top and bottom.</li>
                  </ol>
                </div>

                <div className="border-l-4 border-primary pl-4 py-2">
                  <h3 className="font-semibold text-sm mb-1">Gluing</h3>
                  <ol className="space-y-1 text-sm list-decimal list-inside">
                    <li>Apply an even bead of wood glue to one edge of the first strip.</li>
                    <li>Join the next strip and apply glue to its opposite edge.</li>
                    <li>Continue this process for all {strips.length} strips.</li>
                    <li>Work quickly - wood glue begins to gel after 10-15 minutes.</li>
                  </ol>
                </div>

                <div className="border-l-4 border-primary pl-4 py-2">
                  <h3 className="font-semibold text-sm mb-1">Clamping</h3>
                  <ol className="space-y-1 text-sm list-decimal list-inside">
                    <li>Position the glued strips onto the clamps with cauls on top and bottom.</li>
                    <li>Tighten clamps evenly across the panel - alternate left to right.</li>
                    <li>Verify the panel is flat and square before final tightening.</li>
                    <li>Wipe off excess glue with a damp cloth while wet.</li>
                  </ol>
                </div>

                <div className="border-l-4 border-primary pl-4 py-2">
                  <h3 className="font-semibold text-sm mb-1">Drying</h3>
                  <ol className="space-y-1 text-sm list-decimal list-inside">
                    <li>Allow the glue to cure for at least 24 hours (follow glue manufacturer's recommendations).</li>
                    <li>Keep the panel under clamps for full cure time in a temperature-controlled environment.</li>
                    <li>Maintain 65-75° F and 40% humidity if possible.</li>
                  </ol>
                </div>
              </div>
            </Card>

            {/* Next Steps */}
            <Card className="p-6 bg-amber-50 border-amber-200">
              <h2 className="text-lg font-semibold mb-3">After Glue Dries</h2>
              <ul className="space-y-2 text-sm">
                <li>✓ Remove clamps and inspect the panel for gaps or voids</li>
                <li>✓ Joint the top surface flat using a jointer or hand plane</li>
                <li>✓ Sand the entire panel starting at 80 grit, progressing to 120</li>
                {config.boardType === 'edge' && <li>✓ Proceed to shaping and finishing</li>}
                {config.boardType === 'end' && <li>✓ Next: Cross-cut into slices for end-grain assembly</li>}
              </ul>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

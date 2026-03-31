import { useRef } from 'react';
import { useBoardStore } from '@/store/useBoardStore';
import { Card } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, Info, LayoutGrid } from 'lucide-react';
import { Canvas as R3FCanvas } from '@react-three/fiber';
import { EndGrainScene, CameraControls, BOARD_HEIGHT } from '@/components/Canvas';
import { AuthButton } from '../AuthButton';
import { NavLink } from '../NavLink';
import { Button } from '../ui/button';

export function FinalGlueUp() {
  const { config, metrics, user } = useBoardStore();
  const { sourceBoardThickness } = config;
  const controlsRef = useRef<any>();
  const totalWidth = config.strips.reduce((sum, s) => sum + s.width, 0);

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
          <h1 className="text-3xl font-bold mb-2">Step 5: Final Glue-up</h1>
          <p className="text-muted-foreground">Assemble all {metrics.endGrainSlices} slices into the final end-grain board.</p>
        </div>

        <div className="flex flex-col">
          <h2 className="text-lg font-semibold mb-4">Final Board Dimensions</h2>
           {/* Summary Stats */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <Card className="p-4">
              <p className="text-xs text-muted-foreground mb-1">Length</p>
              <p className="text-xl font-bold">{metrics.endBoardLength.toFixed(1)}"</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-muted-foreground mb-1">Width</p>
              <p className="text-xl font-bold">{metrics.boardWidth.toFixed(1)}"</p>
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
            <h2 className="text-lg font-semibold mb-2">3D Final Assembly</h2>
            <div className="relative bg-white/50 rounded h-64 md:h-80 overflow-hidden shadow-inner border border-black/5">
              <CameraControls controlsRef={controlsRef} />
              <R3FCanvas camera={{ position: [0, 8, 12], fov: 40 }} shadows gl={{ alpha: true }}>
                <EndGrainScene
                  strips={config.strips}
                  numSlices={metrics.endGrainSlices}
                  sourceBoardThickness={config.sourceBoardThickness}
                  endGrainThickness={config.endGrainThickness}
                  totalWidth={totalWidth}
                  endBoardLength={metrics.endBoardLength}
                  flipEveryOther={config.flipEveryOther}
                  rotateEveryOther={config.rotateEveryOther}
                  height={BOARD_HEIGHT}
                  thickness={config.sourceBoardThickness}
                  controlsRef={controlsRef}
                  gap={0} // No gap for final glue-up
                />
              </R3FCanvas>
            </div>
            <p className="text-xs text-muted-foreground text-center mt-4">Complete end-grain board view</p>
          </Card>

          {/* Right: Content */}
          <div className="space-y-6">
            {/* Assembly Overview */}
            <Card className="p-6 space-y-4">
              <h2 className="text-lg font-semibold mb-4">Assembly Overview</h2>
              <div className="space-y-3">
                <div className="flex gap-3 items-start">
                  <div className="text-2xl font-bold text-primary">{metrics.endGrainSlices}</div>
                  <div>
                    <p className="font-semibold">Slices to assemble</p>
                    <p className="text-sm text-muted-foreground">Each {config.endGrainThickness}" thick × {metrics.boardWidth.toFixed(1)}" wide × {sourceBoardThickness}" tall</p>
                  </div>
                </div>
                {(config.flipEveryOther || config.rotateEveryOther) && (
                  <Alert className="bg-purple-50 border-purple-200">
                    <Info className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Pattern Applied:</strong>
                      {config.flipEveryOther && ' Every other slice is flipped horizontally.'}
                      {config.rotateEveryOther && ' Every other slice is rotated 180°.'}
                      {config.flipEveryOther && config.rotateEveryOther && ' Both transformations are applied.'}
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            </Card>

            {/* Materials */}
            <Card className="p-6 bg-blue-50 border-blue-200">
              <h2 className="text-lg font-semibold mb-4">Materials & Tools</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="font-semibold text-sm mb-2">Materials:</p>
                  <ul className="space-y-1 text-sm">
                    <li>• Wood glue (polyurethane or PVA)</li>
                    <li>• Clamps (minimum {Math.ceil(metrics.endGrainSlices / 2 + 2)})</li>
                    <li>• Cauls (straight boards to distribute clamping pressure)</li>
                    <li>• Waxed paper</li>
                  </ul>
                </div>
                <div>
                  <p className="font-semibold text-sm mb-2">Tools:</p>
                  <ul className="space-y-1 text-sm">
                    <li>• Jointer or hand plane (to joint slice edges)</li>
                    <li>• Tape measure</li>
                    <li>• Pencil (to mark slice orientation)</li>
                    <li>• Straightedge</li>
                  </ul>
                </div>
              </div>
            </Card>

            {/* Preparation */}
            <Card className="p-6 space-y-4">
              <h2 className="text-lg font-semibold mb-4">Preparation</h2>
              <ol className="space-y-3 list-decimal list-inside">
                <li className="text-sm"><span className="font-semibold">Joint all slice edges:</span> Joint the faces that will be glued to ensure they're flat and square. This is critical for a tight glue-up.</li>
                <li className="text-sm"><span className="font-semibold">Mark the slices:</span> Number each slice and note its orientation (if flipping/rotating) so you assemble in the correct order.</li>
                <li className="text-sm"><span className="font-semibold">Do a dry run:</span> Without glue, clamp all {metrics.endGrainSlices} slices together to verify alignment and check that your clamps are adequate.</li>
                <li className="text-sm"><span className="font-semibold">Prepare workspace:</span> Lay waxed paper on your work surface and arrange clamps with cauls ready.</li>
              </ol>
            </Card>

            {/* Glue-up Process */}
            <Card className="p-6 space-y-4">
              <h2 className="text-lg font-semibold mb-4">Glue-up Process</h2>

              <div className="space-y-4">
                <div className="border-l-4 border-primary pl-4 py-2">
                  <h3 className="font-semibold text-sm mb-2">Apply Glue</h3>
                  <ol className="space-y-2 text-sm list-decimal list-inside">
                    <li>Apply an even bead of wood glue to the jointed edge of the first slice.</li>
                    <li>Add the second slice and apply glue to its opposite edge.</li>
                    <li>Continue this alternating pattern for all {metrics.endGrainSlices} slices.</li>
                    <li>Work quickly - you have 10-15 minutes before glue begins to gel.</li>
                  </ol>
                </div>

                <div className="border-l-4 border-primary pl-4 py-2">
                  <h3 className="font-semibold text-sm mb-2">Clamp Assembly</h3>
                  <ol className="space-y-2 text-sm list-decimal list-inside">
                    <li>Position the glued slices onto clamps with cauls on top and bottom.</li>
                    <li>Tighten clamps alternately from left to right to keep pressure even.</li>
                    <li>Check that the assembly is flat and square from all angles.</li>
                    <li>Verify no glue gaps remain between slices - add pressure if needed.</li>
                    <li>Wipe away excess glue with a damp cloth while still wet.</li>
                  </ol>
                </div>

                <div className="border-l-4 border-primary pl-4 py-2">
                  <h3 className="font-semibold text-sm mb-2">Curing</h3>
                  <ol className="space-y-2 text-sm list-decimal list-inside">
                    <li>Leave the assembly under clamps for at least 24 hours (follow glue manufacturer's recommendation).</li>
                    <li>Maintain a temperature-controlled environment (65-75°F preferred).</li>
                    <li>Keep humidity between 35-45% to minimize movement.</li>
                    <li>Do not disturb the clamps during this time.</li>
                  </ol>
                </div>
              </div>
            </Card>

            {/* Finishing */}
            <Card className="p-6 space-y-4">
              <h2 className="text-lg font-semibold mb-4">After Glue Cures</h2>
              <ol className="space-y-3 text-sm list-decimal list-inside">
                <li><span className="font-semibold">Remove clamps:</span> Carefully remove all clamps and cauls.</li>
                <li><span className="font-semibold">Inspect:</span> Check for gaps, voids, or misalignment. Minor issues can be addressed with filler or epoxy.</li>
                <li><span className="font-semibold">Flatten:</span> Use a jointer, planer, or hand plane to flatten the top surface smooth.</li>
                <li><span className="font-semibold">Sand:</span> Sand the entire board starting with 80 grit, progressing to 120 grit.</li>
                <li><span className="font-semibold">Shape:</span> Cut to final dimensions, shape edges, and add any handles or features.</li>
                <li><span className="font-semibold">Final sand:</span> Sand to 150+ grit for a smooth finish.</li>
                <li><span className="font-semibold">Finish:</span> Apply food-safe finish (mineral oil, beeswax, or specialized cutting board oil).</li>
              </ol>
            </Card>

            {/* Final Board Stats */}
            <Card className="p-6 bg-gradient-to-br from-green/5 to-green/10 border-green/20">
              <h2 className="text-lg font-semibold mb-4">Your Finished Board</h2>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Dimensions</p>
                    <p className="font-semibold">{metrics.endBoardLength.toFixed(1)}" × {metrics.boardWidth.toFixed(1)}" × {sourceBoardThickness}"</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Weight (estimated)</p>
                    <p className="font-semibold">{metrics.weight.toFixed(1)} lbs</p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  Your end-grain cutting board will feature the beautiful strip pattern from the edge view, with the end-grain texture from the {metrics.endGrainSlices} cross-sections.
                </p>
              </div>
            </Card>

            {/* Congratulations */}
            <Card className="p-6 bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200">
              <h2 className="text-lg font-bold mb-2">✨ Congratulations!</h2>
              <p className="text-sm">Your custom cutting board is complete. Enjoy your handcrafted creation and the craft that went into it. Remember to oil and care for your board regularly to keep it looking beautiful for years to come.</p>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useBoardStore } from '@/store/useBoardStore';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

export function GluePanel() {
  const { config, metrics } = useBoardStore();
  const { strips, sourceBoardThickness, kerf } = config;

  return (
    <div className="w-full max-w-4xl mx-auto pt-24 p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Step 3: Glue Panel</h1>
        <p className="text-muted-foreground">Join all strips together to create the edge-grain panel.</p>
      </div>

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

      {/* Panel Dimensions */}
      <Card className="p-6 bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
        <h2 className="text-lg font-semibold mb-4">Final Panel Dimensions</h2>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Width</p>
            <p className="text-2xl font-bold">{metrics.boardWidth.toFixed(1)}"</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Length</p>
            <p className="text-2xl font-bold">{config.sourceBoardLength}"</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Thickness</p>
            <p className="text-2xl font-bold">{sourceBoardThickness}"</p>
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
      <Card className="p-6 space-y-6">
        <h2 className="text-xl font-semibold">Glue-up Procedure</h2>
        
        <div className="space-y-4">
          <div className="border-l-4 border-primary pl-4 py-2">
            <h3 className="font-semibold text-sm mb-1">Preparation</h3>
            <ol className="space-y-2 text-sm list-decimal list-inside">
              <li>Joint all strip edges that will be glued to ensure they're square and flat.</li>
              <li>Do a dry run: lay out strips in order without glue and verify alignment.</li>
              <li>Lay waxed paper on your work surface to prevent glue from sticking.</li>
              <li>Set up clamps on the work surface with cauls on top and bottom.</li>
            </ol>
          </div>

          <div className="border-l-4 border-primary pl-4 py-2">
            <h3 className="font-semibold text-sm mb-1">Gluing</h3>
            <ol className="space-y-2 text-sm list-decimal list-inside">
              <li>Apply an even bead of wood glue to one edge of the first strip.</li>
              <li>Join the next strip and apply glue to its opposite edge.</li>
              <li>Continue this process for all {strips.length} strips.</li>
              <li>Work quickly - wood glue begins to gel after 10-15 minutes.</li>
            </ol>
          </div>

          <div className="border-l-4 border-primary pl-4 py-2">
            <h3 className="font-semibold text-sm mb-1">Clamping</h3>
            <ol className="space-y-2 text-sm list-decimal list-inside">
              <li>Position the glued strips onto the clamps with cauls on top and bottom.</li>
              <li>Tighten clamps evenly across the panel - alternate left to right.</li>
              <li>Verify the panel is flat and square before final tightening.</li>
              <li>Wipe off excess glue with a damp cloth while wet.</li>
            </ol>
          </div>

          <div className="border-l-4 border-primary pl-4 py-2">
            <h3 className="font-semibold text-sm mb-1">Drying</h3>
            <ol className="space-y-2 text-sm list-decimal list-inside">
              <li>Allow the glue to cure for at least 24 hours (follow glue manufacturer's recommendations).</li>
              <li>Keep the panel under clamps for full cure time in a temperature-controlled environment.</li>
              <li>Maintain {Math.round(45 + Math.random() * 20)}° F and 40% humidity if possible.</li>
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
  );
}

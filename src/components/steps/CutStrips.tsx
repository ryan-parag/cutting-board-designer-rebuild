import { useRef } from 'react';
import { useBoardStore } from '@/store/useBoardStore';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getSpecieById, getSpecieColor } from '@/data/species';
import { Canvas as R3FCanvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { AuthButton } from '../AuthButton';
import { NavLink } from '../NavLink';
import { Button } from '../ui/button';
import { LayoutGrid } from 'lucide-react';
import { Lighting, WoodStrip, CameraControls, BOARD_HEIGHT } from '@/components/Canvas';

export function CutStrips() {
  const { config, metrics, user } = useBoardStore();
  const { strips, sourceBoardLength, sourceBoardThickness, kerf } = config;
  const controlsRef = useRef<any>();
  const totalWidth = strips.reduce((sum, s) => sum + s.width, 0);
  const maxDim = Math.max(sourceBoardLength, totalWidth);
  const scale = 8 / maxDim;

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
          <h1 className="text-2xl md:text-3xl font-extrabold mb-2">Step 2: Cut Strips</h1>
          <p className="text-muted-foreground">Cut individual strips from your source board(s) according to the specifications below.</p>
        </div>

        {/* Source Board Overview */}
        <div className="flex flex-col">
          <h2 className="text-lg font-semibold mb-4">Source Board(s)</h2>
           {/* Summary Stats */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <Card className="p-4">
              <p className="text-xs text-muted-foreground mb-1">Length</p>
              <p className="text-xl font-bold">{sourceBoardLength}"</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-muted-foreground mb-1">Thickness</p>
              <p className="text-xl font-bold">{sourceBoardThickness}"</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-muted-foreground mb-1">Total Wood Needed</p>
              <p className="text-xl font-bold">{metrics.totalBoardFeet.toFixed(1)} <span className="text-sm">Board Feet</span></p>
            </Card>
          </div>
        </div>

        {/* Main 50/50 Layout */}
        <div className="grid lg:grid-cols-2 gap-8 items-start">
          {/* Left: Visualization */}
          <Card className="p-3 bg-gradient-to-br from-slate-50 to-slate-100 h-fit lg:sticky lg:top-32">
            <h2 className="text-lg font-semibold mb-2">3D Strips View</h2>
            <div className="relative bg-white/50 rounded h-64 md:h-80 overflow-hidden shadow-inner border border-black/5">
              <CameraControls controlsRef={controlsRef} />
              <R3FCanvas camera={{ position: [0, 8, 12], fov: 40 }} shadows gl={{ alpha: true }}>
                <Lighting />
                <OrbitControls ref={controlsRef} enablePan={false} minDistance={5} maxDistance={25} />
                <group rotation={[0, Math.PI / 4, 0]}>
                  {strips.map((strip, i) => (
                    <WoodStrip
                      key={strip.id}
                      id={strip.id}
                      x={0}
                      y={0}
                      z={(i - (strips.length - 1) / 2) * 1.2} // Spaced out along Z
                      w={sourceBoardLength * scale}
                      h={BOARD_HEIGHT * scale * 2}
                      d={strip.width * scale}
                      color={getSpecieColor(strip.specieId)}
                      selected={false}
                      grainType="edge"
                    />
                  ))}
                </group>
              </R3FCanvas>
            </div>
            <p className="text-xs text-muted-foreground text-center mt-4">Interactive 3D view of individual strips</p>
          </Card>

          {/* Right: Content */}
          <div className="space-y-6">
            {/* Cutting Plan */}
            <div>
              <h2 className="text-xl font-semibold mb-4">Cutting Plan</h2>
              <p className="text-muted-foreground mb-4">Cut {strips.length} strips to the following widths (grouped by species and dimension):</p>

              <div className="space-y-5">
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
                    <div className="relative" key={`${group.specieId}-${group.width}`}>
                      <Card className="relative p-4 flex items-center justify-between">
                        <div className="flex items-center gap-4 flex-1">
                          <div className="flex items-center gap-3">
                            <Badge variant="outline" className="text-base font-semibold">
                              {group.count} {group.count === 1 ? 'Strip' : 'Strips'}
                            </Badge>
                            <div
                              className="w-8 h-8 rounded border border-black/10"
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
                          <p className="text-sm font-mono font-semibold">
                            {group.width}" × {sourceBoardLength}" × {sourceBoardThickness}"
                          </p>
                        </div>
                      </Card>
                      {group.count > 1 && (
                        <>
                          <Card className="-z-10 h-20 absolute -bottom-1 right-1 left-1 transform" />
                          <Card className="-z-20 h-20 absolute -bottom-2 right-1 left-1 transform" />
                          <Card className="-z-30 h-20 absolute -bottom-3 right-1 left-1 transform" />
                        </>
                      )}
                    </div>
                  ));
                })()}
              </div>
            </div>

            {/* Instructions */}
            <Card className="p-6 space-y-4">
              <h2 className="text-xl font-semibold">Cutting Instructions</h2>
              <ol className="space-y-3 list-decimal list-inside">
                <li className="text-sm">
                  <span className="font-semibold">Prepare your boards:</span> Ensure your source material is square and flat. Mill all boards to {sourceBoardThickness}" thickness.
                </li>
                <li className="text-sm">
                  <span className="font-semibold">Set up your saw:</span> Use a table saw with a sharp blade set to the correct width for each strip.
                </li>
                <li className="text-sm">
                  <span className="font-semibold">Cut to length:</span> Cross-cut all material to {sourceBoardLength}" length.
                </li>
                <li className="text-sm">
                  <span className="font-semibold">Rip strips:</span> Rip each strip to its specified width in the order shown above. Use a fence for safety and accuracy.
                </li>
                <li className="text-sm">
                  <span className="font-semibold">Sand smooth:</span> Sand all strips to 120 grit or higher to prepare for gluing.
                </li>
                <li className="text-sm">
                  <span className="font-semibold">Keep organized:</span> Label or arrange strips in order - this will make assembly easier.
                </li>
              </ol>
            </Card>

            {/* Panel Overview */}
            <Card className="p-6 bg-gradient-to-br from-green/5 to-green/10 border-green/20">
              <h2 className="text-lg font-semibold mb-4">Resulting Panel</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 md:gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Panel Width</p>
                  <p className="text-xl md:text-2xl font-bold">{metrics.boardWidth.toFixed(1)}"</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Panel Length</p>
                  <p className="text-xl md:text-2xl font-bold">{sourceBoardLength}"</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Panel Thickness</p>
                  <p className="text-xl md:text-2xl font-bold">{sourceBoardThickness}"</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useMemo, useRef, useState, useEffect } from 'react';
import { Canvas as R3FCanvas } from '@react-three/fiber';
import { OrbitControls, Line, Text } from '@react-three/drei';
import { useBoardStore } from '@/store/useBoardStore';
import { getSpecieColor } from '@/data/species';
import * as THREE from 'three';
import { Grid, Loader, ZoomIn, ZoomOut } from 'lucide-react';
import { Button } from './ui/button';

export const BOARD_HEIGHT = 0.75; // visual thickness of the board in 3D units

export function CameraControls({ controlsRef }: { controlsRef: React.RefObject<any> }) {
  const [zoom, setZoom] = useState(100);
  const animationFrameRef = useRef<number | null>(null);
  const lastZoomRef = useRef(100);

  // Monitor camera FOV changes to detect scroll wheel zoom
  useEffect(() => {
    const updateZoomFromCamera = () => {
      if (controlsRef.current) {
        const cam: THREE.PerspectiveCamera = controlsRef.current.object;
        const currentZoom = Math.round(50 * (80 / cam.fov));
        
        // Only update state if zoom value has actually changed
        if (currentZoom !== lastZoomRef.current) {
          lastZoomRef.current = currentZoom;
          setZoom(currentZoom);
        }
      }
      animationFrameRef.current = requestAnimationFrame(updateZoomFromCamera);
    };

    animationFrameRef.current = requestAnimationFrame(updateZoomFromCamera);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  const updateZoom = (newZoom: number) => {
    const clampedZoom = Math.max(25, Math.min(200, newZoom));
    lastZoomRef.current = clampedZoom;
    setZoom(clampedZoom);
    if (controlsRef.current) {
      const cam: THREE.PerspectiveCamera = controlsRef.current.object;
      cam.fov = 80 / (clampedZoom / 50);
      cam.updateProjectionMatrix();
    }
  };

  const handleZoomOut = () => {
    updateZoom(zoom - 10);
  };

  const handleZoomIn = () => {
    updateZoom(zoom + 10);
  };

  const handleResetZoom = () => {
    updateZoom(100);
  };

  return (
    <div className="absolute bottom-8 lg:bottom-6 left-4 z-10 p-0 bg-black/10 backdrop-blur-xl shadow-lg rounded-full flex flex-col gap-2 w-auto">
      <div className="flex flex-col items-center gap-0">
        <div className="flex w-full gap-0 items-center">
          <Button
            size="default"
            variant="outline"
            onClick={handleZoomOut}
            className="flex-1 h-12 w-12 p-0 bg-transparent rounded-l-full rounded-r-none border-0"
          >
            <ZoomOut size={16} />
          </Button>
          <Button
            size="default"
            variant="outline"
            onClick={handleResetZoom}
            className="flex-1 h-12 w-auto px-2 bg-transparent rounded-none font-medium text-sm border-y-0 border-border border-x-1 min-w-16"
          >
            {zoom}%
          </Button>
          <Button
            size="default"
            variant="outline"
            onClick={handleZoomIn}
            className="flex-1 h-12 w-12 p-0 bg-transparent rounded-r-full rounded-l-none border-0"
          >
            <ZoomIn size={16} />
          </Button>
        </div>
      </div>
    </div>
  );
}

export function Canvas() {
  const { config, selectedStripId, unitSystem } = useBoardStore();
  const { strips, sourceBoardLength, sourceBoardThickness, endGrainThickness, kerf, flipEveryOther, rotateEveryOther } = config;

  const edgeControlsRef = useRef<any>();
  const endControlsRef = useRef<any>();
  const [currentTab, setCurrentTab] = useState('edge');
  const [isLoading, setIsLoading] = useState(false);

  if (strips.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 text-muted-foreground h-full">
        <Grid size={64} />
        <p className="text-sm">Add strips to start designing</p>
      </div>
    );
  }

  const totalWidth = strips.reduce((sum, s) => sum + s.width, 0);
  const sliceWidth = endGrainThickness + kerf;
  const numSlices = sliceWidth > 0 ? Math.floor(sourceBoardLength / sliceWidth) : 0;
  const endBoardLength = numSlices * sourceBoardThickness;

  const handleTabChange = (value: string) => {
    setIsLoading(true);
    setCurrentTab(value);
    // Simulate loading completion after a short delay
    const timer = setTimeout(() => setIsLoading(false), 300);
    return () => clearTimeout(timer);
  };

  return (
    <div className="w-full h-full flex flex-col items-center gap-8 pt-4 relative">
        <div className="h-full w-full relative z-0">
          {isLoading && (
            <div className="absolute inset-0 z-50 flex items-center justify-center bg-background/50 backdrop-blur-sm rounded-lg">
              <div className="flex flex-col items-center gap-3">
                <Loader className="w-8 h-8 animate-spin text-primary" />
                <p className="text-sm text-muted-foreground">Loading...</p>
              </div>
            </div>
          )}
          {
            config.boardType === 'edge' ? (
              <div className="h-full w-full">
                <div className="relative flex flex-col items-center gap-2 p-0 lg:p-4 w-full h-full">
                  <CameraControls controlsRef={edgeControlsRef} />
                  <div className="w-full h-full rounded-lg overflow-hidden" style={{ background: 'transparent' }}>
                    <R3FCanvas
                      camera={{ position: [0, 8, 12], fov: 40 }}
                      shadows
                      gl={{ antialias: true, alpha: true }}
                      style={{ background: 'transparent' }}
                    >
                      <BoardScene
                        strips={strips}
                        boardLength={sourceBoardLength}
                        totalWidth={totalWidth}
                        height={BOARD_HEIGHT}
                        selectedStripId={selectedStripId}
                        thickness={sourceBoardThickness}
                        controlsRef={edgeControlsRef}
                        unitSystem={unitSystem}
                      />
                    </R3FCanvas>
                  </div>
                </div>
              </div>
            ) : (
              <>
                {numSlices > 0 && (
                  <div className="relative flex flex-col items-center gap-2 w-full h-full">
                    <CameraControls controlsRef={endControlsRef} />
                    <div className="w-full h-full p-0 lg:p-4" style={{ background: 'transparent' }}>
                      <R3FCanvas
                        camera={{ position: [0, 8, 12], fov: 40 }}
                        shadows
                        gl={{ antialias: true, alpha: true }}
                        style={{ background: 'transparent' }}
                      >
                        <EndGrainScene
                          strips={strips}
                          numSlices={numSlices}
                          sourceBoardThickness={sourceBoardThickness}
                          endGrainThickness={endGrainThickness}
                          totalWidth={totalWidth}
                          endBoardLength={endBoardLength}
                          flipEveryOther={flipEveryOther}
                          rotateEveryOther={rotateEveryOther}
                          height={BOARD_HEIGHT}
                          thickness={sourceBoardThickness}
                          controlsRef={endControlsRef}
                          unitSystem={unitSystem}
                        />
                      </R3FCanvas>
                    </div>
                  </div>
                )}
              </>
            )
          }
        </div>
    </div>
  );
}

export function Lighting() {
  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight
        position={[5, 8, 5]}
        intensity={1}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight position={[-3, 4, -2]} intensity={0.3} />
    </>
  );
}

export interface BoardSceneProps {
  strips: { id: string; specieId: string; width: number }[];
  boardLength: number;
  totalWidth: number;
  height: number;
  selectedStripId: string | null;
  thickness: number;
  controlsRef: React.RefObject<any>;
  unitSystem?: 'imperial' | 'metric';
}

export function BoardScene({ strips, boardLength, totalWidth, height, selectedStripId, thickness, controlsRef, unitSystem = 'imperial' }: BoardSceneProps) {
  // Normalize so the board fits nicely in view
  const maxDim = Math.max(boardLength, totalWidth);
  const scale = 8 / maxDim;

  const scaledLength = boardLength * scale;
  const scaledTotalWidth = totalWidth * scale;
  const scaledHeight = height * scale * 2;

  const stripMeshes = useMemo(() => {
    const meshes: { id: string; x: number; y: number; z: number; w: number; h: number; d: number; color: string; selected: boolean }[] = [];
    let zOffset = -scaledTotalWidth / 2;

    for (const strip of strips) {
      const sw = strip.width * scale;
      meshes.push({
        id: strip.id,
        x: 0,
        y: 0,
        z: zOffset + sw / 2,
        w: scaledLength,
        h: scaledHeight,
        d: sw,
        color: getSpecieColor(strip.specieId),
        selected: strip.id === selectedStripId,
      });
      zOffset += sw;
    }
    return meshes;
  }, [strips, scaledLength, scaledTotalWidth, scale, height, selectedStripId, scaledHeight]);

  return (
    <>
      <Lighting />
      <OrbitControls ref={controlsRef} enablePan={false} minDistance={5} maxDistance={25} />
      <group>
        {stripMeshes.map((m) => (
          <WoodStrip key={m.id} {...m} grainType='edge' />
        ))}
      </group>
      <Dimensions
        scaledLength={scaledLength}
        scaledWidth={scaledTotalWidth}
        scaledHeight={scaledHeight}
        length={boardLength}
        width={totalWidth}
        thickness={thickness}
        unitSystem={unitSystem}
      />
    </>
  );
}

export interface EndGrainSceneProps {
  strips: { id: string; specieId: string; width: number }[];
  numSlices: number;
  sourceBoardThickness: number;
  endGrainThickness: number;
  totalWidth: number;
  endBoardLength: number;
  flipEveryOther: boolean;
  rotateEveryOther: boolean;
  height: number;
  thickness: number;
  controlsRef: React.RefObject<any>;
  gap?: number;
  showDimensions?: boolean;
  unitSystem?: 'imperial' | 'metric';
}
export function EndGrainScene({ strips, numSlices, sourceBoardThickness, endGrainThickness, totalWidth, endBoardLength, flipEveryOther, rotateEveryOther, height, thickness, controlsRef, gap = 0, showDimensions = true, unitSystem = 'imperial' }: EndGrainSceneProps) {
  const maxDim = Math.max(endBoardLength, totalWidth);
  const scale = 8 / maxDim;

  const scaledThickness = sourceBoardThickness * scale;
  const scaledTotalWidth = totalWidth * scale;
  const scaledEndBoardLength = endBoardLength * scale;
  // The height is scaled by 2 to make it more visible in the 3D view.
  // This is a visual adjustment and doesn't represent actual board thickness.
  // The actual thickness is passed to the Dimensions component.
  const scaledHeight = height * scale * 2; 
  const scaledGap = gap * scale;

  const meshes = useMemo(() => {
    const result: { key: string; x: number; y: number; z: number; w: number; h: number; d: number; color: string }[] = [];

    for (let sliceIdx = 0; sliceIdx < numSlices; sliceIdx++) {
      const totalLength = numSlices * scaledThickness + (numSlices - 1) * scaledGap;
      const xOffset = -totalLength / 2 + sliceIdx * (scaledThickness + scaledGap) + scaledThickness / 2;

      let sliceStrips = [...strips];
      if ((rotateEveryOther || flipEveryOther) && sliceIdx % 2 === 1) {
        sliceStrips = [...sliceStrips].reverse();
      }

      let zOffset = -scaledTotalWidth / 2;
      for (const strip of sliceStrips) {
        const sw = strip.width * scale;
        result.push({
          key: `${sliceIdx}-${strip.id}`,
          x: xOffset,
          y: 0,
          z: zOffset + sw / 2,
          w: scaledThickness,
          h: scaledHeight,
          d: sw,
          color: getSpecieColor(strip.specieId),
        });
        zOffset += sw;
      }
    }
    return result;
  }, [strips, numSlices, sourceBoardThickness, endBoardLength, totalWidth, scale, scaledThickness, scaledTotalWidth, flipEveryOther, rotateEveryOther, height, scaledEndBoardLength, scaledHeight, scaledGap]);

  return (
    <>
      <Lighting />
      <OrbitControls ref={controlsRef} enablePan={false} minDistance={5} maxDistance={25} />
      <group>
        {meshes.map((m) => (
          <WoodStrip key={m.key} id={m.key} {...m} selected={false} grainType='end' />
        ))}
      </group>
      {showDimensions && (
        <Dimensions
          scaledLength={gap > 0 ? scaledThickness : scaledEndBoardLength}
          scaledWidth={scaledTotalWidth}
          scaledHeight={scaledHeight}
          length={gap > 0 ? sourceBoardThickness : endBoardLength}
          width={totalWidth}
          thickness={gap > 0 ? endGrainThickness : thickness}
          unitSystem={unitSystem}
        />
      )}
    </>
  );
}

export function Dimensions({ scaledLength, scaledWidth, scaledHeight, length, width, thickness, unitSystem = 'imperial' }: { scaledLength: number, scaledWidth: number, scaledHeight: number, length: number, width: number, thickness: number, unitSystem?: 'imperial' | 'metric' }) {
    const textProps = {
      color: "black",
      fontSize: 0.35,
      anchorX: "center" as const,
      anchorY: "middle" as const,
    };
    const lineProps = {
        color: "black",
        linewidth: 1,
    }

    const offset = 1; // offset from the board
    const tickSize = 0.2;

    // Convert values and get units
    const lengthValue = unitSystem === 'metric' ? parseFloat((length * 25.4).toFixed(2)) : length;
    const widthValue = unitSystem === 'metric' ? parseFloat((width * 25.4).toFixed(2)) : width;
    const thicknessValue = unitSystem === 'metric' ? parseFloat((thickness * 25.4).toFixed(2)) : thickness;
    const unitLabel = unitSystem === 'metric' ? 'mm' : '"';

    return (
        <group>
            {/* Length Dimension */}
            <group position={[0, 0, scaledWidth / 2 + offset]}>
                <Line points={[[-scaledLength/2,0,0], [scaledLength/2,0,0]]} {...lineProps} />
                <Line points={[[-scaledLength/2,0,-tickSize], [-scaledLength/2,0,tickSize]]} {...lineProps} />
                <Line points={[[scaledLength/2,0,-tickSize], [scaledLength/2,0,tickSize]]} {...lineProps} />
                <Text position={[0, 0.5, 0]} rotation={[-Math.PI/2, 0, 0]} {...textProps}>
                    {`${lengthValue.toFixed(2)}${unitLabel}`}
                </Text>
            </group>

            {/* Width Dimension */}
            <group position={[scaledLength / 2 + offset, 0, 0]} rotation={[0, Math.PI/2, 0]}>
                <Line points={[[-scaledWidth/2,0,0], [scaledWidth/2,0,0]]} {...lineProps} />
                <Line points={[[-scaledWidth/2,0,-tickSize], [-scaledWidth/2,0,tickSize]]} {...lineProps} />
                <Line points={[[scaledWidth/2,0,-tickSize], [scaledWidth/2,0,tickSize]]} {...lineProps} />
                 <Text position={[0, 0.5, 0]} rotation={[-Math.PI/2, 0, 0]} {...textProps}>
                    {`${widthValue.toFixed(2)}${unitLabel}`}
                </Text>
            </group>

            {/* Thickness Dimension */}
            <group position={[-scaledLength / 2 - offset, 0, 0]}>
                <Line points={[[0, -scaledHeight/2, 0], [0, scaledHeight/2, 0]]} {...lineProps} />
                <Line points={[[-tickSize, -scaledHeight/2, 0], [tickSize, -scaledHeight/2, 0]]} {...lineProps} />
                <Line points={[[-tickSize, scaledHeight/2, 0], [tickSize, scaledHeight/2, 0]]} {...lineProps} />
                <Text position={[-0.5, 0, 0]} rotation={[0,0,0]} {...textProps} anchorX="right">
                    {`${thicknessValue.toFixed(2)}${unitLabel}`}
                </Text>
            </group>
        </group>
    )
}


export interface WoodStripProps {
  id: string;
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  d: number;
  color: string;
  selected: boolean;
  grainType: 'edge' | 'end';
}

export function WoodStrip({ x, y, z, w, h, d, color, selected, grainType }: WoodStripProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  const material = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: new THREE.Color(color),
      roughness: 0.65,
      metalness: 0.05,
    });
  }, [color]);

  return (
    <mesh
      ref={meshRef}
      position={[x, y, z]}
      material={material}
      castShadow
      receiveShadow
    >
      <boxGeometry args={[w - 0.02, h, d - 0.02]} />
      {selected && (
        <lineSegments>
          <edgesGeometry args={[new THREE.BoxGeometry(w, h, d)]} />
          <lineBasicMaterial color="#F59E0B" linewidth={2} />
        </lineSegments>
      )}
    </mesh>
  );
}

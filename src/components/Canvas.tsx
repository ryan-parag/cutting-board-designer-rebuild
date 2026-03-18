import { useMemo, useRef, useState } from 'react';
import { Canvas as R3FCanvas } from '@react-three/fiber';
import { OrbitControls, Line, Text } from '@react-three/drei';
import { useBoardStore } from '@/store/useBoardStore';
import { getSpecieColor } from '@/data/species';
import * as THREE from 'three';
import { Tabs, TabsList, TabsTrigger, TabsContent} from '@/components/ui/tabs';
import { Grid, InfoIcon } from 'lucide-react';
import { Button } from './ui/button';
import { Slider } from './ui/slider';
import { HoverCard, HoverCardTrigger, HoverCardContent } from './ui/hover-card';

const BOARD_HEIGHT = 0.75; // visual thickness of the board in 3D units

function CameraControls({ controlsRef }: { controlsRef: React.RefObject<any> }) {
  const [zoom, setZoom] = useState(100);

  const setCameraPosition = (pos: [number, number, number]) => {
    if (controlsRef.current) {
      controlsRef.current.object.position.set(...pos);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  };

  const handleZoomChange = (value: number[]) => {
    const newZoom = value[0];
    setZoom(newZoom);
    if (controlsRef.current) {
        const cam: THREE.PerspectiveCamera = controlsRef.current.object;
        cam.fov = 80 / (newZoom / 50);
        cam.updateProjectionMatrix();
    }
  };

  return (
    <div className="absolute bottom-10 lg:bottom-4 left-4 z-10 p-3 bg-background/50 backdrop-blur-md border border-black/10 rounded-lg shadow-xl flex flex-col gap-2 w-40">
      <div className="grid grid-cols-2 gap-2">
        <Button size="xs" variant="outline" onClick={() => setCameraPosition([0, 20, 0])}>Top</Button>
        <Button size="xs" variant="outline" onClick={() => setCameraPosition([20, 0, 0])}>Side</Button>
      </div>
      <div className="flex flex-col items-center gap-1">
          <div className="flex w-full items-center pb-1">
            <label className="text-xs w-full">Zoom</label>
            <span className="text-xs">{zoom.toFixed(0)}%</span>
          </div>
          <Slider defaultValue={[100]} min={25} max={200} step={1} onValueChange={handleZoomChange} />
      </div>
    </div>
  );
}

const BoardInfo = ({ style, knife, durability, price, best }) => {

  const info = [
    {
      label: 'Visual Style',
      value: style
    }, {
      label: 'Knife Friendliness',
      value: knife
    }, {
      label: 'Durability',
      value: durability
    }, {
      label: 'Pricee',
      value: price
    }, {
      label: 'Best For',
      value: best
    }
  ]

  return(
    <div className="flex flex-col text-xs w-full">
      <div className="flex items-start py-0.5 border-b border-black/10 gap-1 w-full">
        <strong className="w-32">Feature</strong>
        <strong className="w-full">Description</strong>
      </div>
      {
        info.map((item, i) => (
          <div key={i} className="flex items-start py-0.5 border-b border-black/10 gap-1 w-full">
            <strong className="w-32">{item.label}</strong>
            <span className="w-full">{item.value}</span>
          </div>
        ))
      }
    </div>
  )
}

export function Canvas() {
  const { config, selectedStripId } = useBoardStore();
  const { strips, sourceBoardLength, sourceBoardThickness, endGrainThickness, kerf, flipEveryOther, rotateEveryOther } = config;

  const edgeControlsRef = useRef<any>();
  const endControlsRef = useRef<any>();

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

  return (
    <div className="w-full h-full flex flex-col items-center gap-8 pt-4">
      <div className="inline-flex lg:hidden p-2 rounded-md bg-background border border-black/10 shadow-sm absolute bottom-10 right-4 text-sm font-extrabold gap-1 items-center transition group z-20">
        <img src="/logo.svg" alt="Cutting Board Designer" className="h-5 w-5" />
        <span className="hidden group-hover:inline-block">Cutting Board Designer</span>
      </div>
      <Tabs defaultValue="edge" className="w-full h-full flex flex-col items-center">
        <TabsList size={1} className="shadow-sm border border-black/5">
          <HoverCard size={3}>
            <HoverCardTrigger>
              <TabsTrigger value="edge">Edge-grain <InfoIcon size={16} className="ml-1"/></TabsTrigger>
            </HoverCardTrigger>
            <HoverCardContent>
              <p className="mb-2 text-xs">An edge-grain board is made by laying strips of wood side-by-side so that the "sides" (the long edge) of the wood are facing up.</p>
              <BoardInfo
                style={'Long, continuous wood planks'}
                knife={'Moderate'}
                durability={'High'}
                price={'$$'}
                best={'Heavy daily prep / Budget-friendly'}
              />
            </HoverCardContent>
          </HoverCard>
          <HoverCard size={3}>
            <HoverCardTrigger>
              <TabsTrigger value="end">End-grain<InfoIcon size={16} className="ml-1"/></TabsTrigger>
            </HoverCardTrigger>
            <HoverCardContent>
              <p className="mb-2 text-xs">An end-grain board is constructed by standing wood blocks vertically so that the "end" of the wood (the part with the growth rings) faces upward. It often looks like a checkerboard pattern.</p>
              <BoardInfo
                style={'Checkerboard or mosaic pattern'}
                knife={'Excellent'}
                durability={'Very High (with care)'}
                price={'$$$'}
                best={'Professional kits / High-end knives'}
              />
            </HoverCardContent>
          </HoverCard>
        </TabsList>

        <div className="h-[95%] w-full">
          <TabsContent value="edge" className="h-full w-full">
            <div className="relative flex flex-col items-center gap-2 p-4 w-full h-full">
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
                  />
                </R3FCanvas>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="end" className="h-full w-full">
              <>
                {numSlices > 0 && (
                  <div className="relative flex flex-col items-center gap-2 w-full h-full p-4">
                    <CameraControls controlsRef={endControlsRef} />
                    <div className="w-full h-full rounded-lg overflow-hidden" style={{ background: 'transparent' }}>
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
                        />
                      </R3FCanvas>
                    </div>
                  </div>
                )}
              </>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}

function Lighting() {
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

interface BoardSceneProps {
  strips: { id: string; specieId: string; width: number }[];
  boardLength: number;
  totalWidth: number;
  height: number;
  selectedStripId: string | null;
  thickness: number;
  controlsRef: React.RefObject<any>;
}

function BoardScene({ strips, boardLength, totalWidth, height, selectedStripId, thickness, controlsRef }: BoardSceneProps) {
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
          <WoodStrip key={m.id} {...m} />
        ))}
      </group>
      <Dimensions
        scaledLength={scaledLength}
        scaledWidth={scaledTotalWidth}
        scaledHeight={scaledHeight}
        length={boardLength}
        width={totalWidth}
        thickness={thickness}
      />
    </>
  );
}

interface EndGrainSceneProps {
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
}

function EndGrainScene({ strips, numSlices, sourceBoardThickness, endGrainThickness, totalWidth, endBoardLength, flipEveryOther, rotateEveryOther, height, thickness, controlsRef }: EndGrainSceneProps) {
  const maxDim = Math.max(endBoardLength, totalWidth);
  const scale = 8 / maxDim;

  const scaledThickness = sourceBoardThickness * scale;
  const scaledTotalWidth = totalWidth * scale;
  const scaledEndBoardLength = endBoardLength * scale;
  const scaledHeight = height * scale * 2;

  const meshes = useMemo(() => {
    const result: { key: string; x: number; y: number; z: number; w: number; h: number; d: number; color: string }[] = [];

    for (let sliceIdx = 0; sliceIdx < numSlices; sliceIdx++) {
      const xOffset = -endBoardLength * scale / 2 + sliceIdx * scaledThickness + scaledThickness / 2;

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
  }, [strips, numSlices, sourceBoardThickness, endBoardLength, totalWidth, scale, scaledThickness, scaledTotalWidth, flipEveryOther, rotateEveryOther, height, scaledEndBoardLength, scaledHeight]);

  return (
    <>
      <Lighting />
      <OrbitControls ref={controlsRef} enablePan={false} minDistance={5} maxDistance={25} />
      <group>
        {meshes.map((m) => (
          <WoodStrip key={m.key} id={m.key} {...m} selected={false} />
        ))}
      </group>
      <Dimensions
        scaledLength={scaledEndBoardLength}
        scaledWidth={scaledTotalWidth}
        scaledHeight={scaledHeight}
        length={endBoardLength}
        width={totalWidth}
        thickness={thickness}
      />
    </>
  );
}

function Dimensions({ scaledLength, scaledWidth, scaledHeight, length, width, thickness }: { scaledLength: number, scaledWidth: number, scaledHeight: number, length: number, width: number, thickness: number }) {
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

    return (
        <group>
            {/* Length Dimension */}
            <group position={[0, 0, scaledWidth / 2 + offset]}>
                <Line points={[[-scaledLength/2,0,0], [scaledLength/2,0,0]]} {...lineProps} />
                <Line points={[[-scaledLength/2,0,-tickSize], [-scaledLength/2,0,tickSize]]} {...lineProps} />
                <Line points={[[scaledLength/2,0,-tickSize], [scaledLength/2,0,tickSize]]} {...lineProps} />
                <Text position={[0, 0.5, 0]} rotation={[-Math.PI/2, 0, 0]} {...textProps}>
                    {`${length.toFixed(2)}"`}
                </Text>
            </group>

            {/* Width Dimension */}
            <group position={[scaledLength / 2 + offset, 0, 0]} rotation={[0, Math.PI/2, 0]}>
                <Line points={[[-scaledWidth/2,0,0], [scaledWidth/2,0,0]]} {...lineProps} />
                <Line points={[[-scaledWidth/2,0,-tickSize], [-scaledWidth/2,0,tickSize]]} {...lineProps} />
                <Line points={[[scaledWidth/2,0,-tickSize], [scaledWidth/2,0,tickSize]]} {...lineProps} />
                 <Text position={[0, 0.5, 0]} rotation={[-Math.PI/2, 0, 0]} {...textProps}>
                    {`${width.toFixed(2)}"`}
                </Text>
            </group>

            {/* Thickness Dimension */}
            <group position={[-scaledLength / 2 - offset, 0, 0]}>
                <Line points={[[0, -scaledHeight/2, 0], [0, scaledHeight/2, 0]]} {...lineProps} />
                <Line points={[[-tickSize, -scaledHeight/2, 0], [tickSize, -scaledHeight/2, 0]]} {...lineProps} />
                <Line points={[[-tickSize, scaledHeight/2, 0], [tickSize, scaledHeight/2, 0]]} {...lineProps} />
                <Text position={[-0.5, 0, 0]} rotation={[0,0,0]} {...textProps} anchorX="right">
                    {`${thickness.toFixed(2)}"`}
                </Text>
            </group>
        </group>
    )
}


interface WoodStripProps {
  id: string;
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  d: number;
  color: string;
  selected: boolean;
}

function WoodStrip({ x, y, z, w, h, d, color, selected }: WoodStripProps) {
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

import { useMemo, useRef, useState } from 'react';
import { Canvas as R3FCanvas } from '@react-three/fiber';
import { OrbitControls, Line, Text } from '@react-three/drei';
import { useBoardStore } from '@/store/useBoardStore';
import { getSpecieColor } from '@/data/species';
import * as THREE from 'three';
import { Tabs, TabsList, TabsTrigger, TabsContent} from '@/components/ui/tabs';
import { Grid, InfoIcon, Plus } from 'lucide-react';
import { Button } from './ui/button';
import { Slider } from './ui/slider';
import { HoverCard, HoverCardTrigger, HoverCardContent } from './ui/hover-card';
import { motion, AnimatePresence } from 'framer-motion';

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
    <div className="absolute bottom-8 lg:bottom-4 left-4 z-10 p-3 bg-background/50 backdrop-blur-md border border-black/10 rounded-lg shadow-xl flex flex-col gap-2 w-40">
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

  const [open, setOpen] = useState(true)

  const endGrainInfo = [
    'An end-grain board is made by laying strips of wood end-to-end so that the "ends" (the short edge) of the wood are facing up.',
    'Checkerboard or mosaic pattern',
    'Excellent',
    'Very High (with care)',
    '$$$',
    'Professional kits / High-end knives'
  ]

  const edgeGrainInfo = [
    'An edge-grain board is made by laying strips of wood side-by-side so that the "sides" (the long edge) of the wood are facing up.',
    'Long, continuous wood planks',
    'Moderate',
    'High',
    '$$',
    'Heavy daily prep / Budget-friendly'
  ]

  const cuttingBoardTypes = {
  edgeGrain: {
    name: "Edge-Grain Cutting Board",
    image: '/edge-example.svg',
    description: "Made by laying strips of wood side-by-side so that the 'sides' (the long edge) of the wood are facing up.",
    properties: [
      {
        label: 'Durability',
        value: 'These are generally more durable and less likely to warp or crack than a simple face-grain board.'
      },{
        label: 'Maintenance',
        value: 'They require less frequent oiling because the wood fibers are laid horizontally, making them less "thirsty."'
      },{
        label: 'Knife Wear',
        value: 'Since the wood fibers are laid flat, your knife blade essentially cuts across the fibers. Over time, this causes the blade to dull faster and leaves visible "scarring" or deep scratches on the board\'s surface.'
      },{
        label: 'Cost',
        value: 'Usually more affordable because they are easier and faster to manufacture.'
      }
    ]
  },
  endGrain: {
    name: "End-Grain Cutting Board",
    image: '/end-example.svg',
    description: "Constructed by standing wood blocks vertically so that the 'end' of the wood (growth rings) faces upward, often creating a checkerboard pattern.",
    properties: [
      {
        label: 'Self-Healing',
        value: 'Because the fibers are vertical, the knife blade slides between the fibers rather than cutting across them. When the knife is pulled away, the fibers spring back together. This keeps the board looking new for much longer.'
      },{
        label: 'Knife Protection',
        value: 'These are the "gold standard" for expensive knives. Because there is less resistance, your blade stays sharp significantly longer.'
      },{
        label: 'Maintenance',
        value: 'They are highly porous (acting like a bundle of straws), so they require regular seasoning with mineral oil to prevent drying and cracking.'
      },{
        label: 'Cost',
        value: 'Generally more expensive due to the complex labor involved in the glue-up and sanding process.'
      }
    ]
  }
};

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
    <div className="flex flex-col w-full mx-auto max-w-2xl gap-3 p-4 my-8 rounded-md bg-background border border-black/10 shadow-sm">
      <div className="h-20 w-20">
        <img src={cuttingBoardTypes.edgeGrain.image} alt={cuttingBoardTypes.edgeGrain.name}/>
      </div>
      <h3 className="font-bold text-lg">{cuttingBoardTypes.edgeGrain.name}</h3>
      <p>{cuttingBoardTypes.edgeGrain.description}</p>
      <ul>
        {cuttingBoardTypes.edgeGrain.properties.map((prop, i) => (
          <li className="text-base py-1" key ={i}>
            <p>
              <strong>{prop.label}:&nbsp;</strong>
              <span>{prop.value}</span>
            </p>
          </li>
        ))}
      </ul>
      <hr/>
      <div className="h-20 w-20">
        <img src={cuttingBoardTypes.endGrain.image} alt={cuttingBoardTypes.endGrain.name}/>
      </div>
      <h3 className="font-bold text-lg">{cuttingBoardTypes.endGrain.name}</h3>
      <p>{cuttingBoardTypes.endGrain.description}</p>
      <ul>
        {cuttingBoardTypes.endGrain.properties.map((prop, i) => (
          <li className="text-base py-1" key ={i}>
            <p>
              <strong>{prop.label}:&nbsp;</strong>
              <span>{prop.value}</span>
            </p>
          </li>
        ))}
      </ul>
      <hr/>
      <div className="border border-black/10 rounded-md">
        <button
          onClick={() => setOpen(!open)}
          className="px-4 py-2 font-bold text-lg flex items-center justify-between w-full transition hover:underline"
        >
          Compare
          <Plus size={24} className={`transition transform ${open ? 'rotate-45' : 'rotate-0'}`}/>
        </button>
        <AnimatePresence>
          {
            open && (
              <motion.div
                className="px-4 py-2"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.24, delay: 0 }}
              >
                <div className="flex flex-col text-sm w-full">
                  <div className="flex items-start py-2 border-b border-black/10 gap-1 w-full">
                    <strong className="w-72">Feature</strong>
                    <div className="flex items-center gap-1 w-full">
                      <div className="h-8 w-8">
                        <img src={cuttingBoardTypes.edgeGrain.image} alt={cuttingBoardTypes.edgeGrain.name}/>
                      </div>
                      <strong className="w-full">Edge Grain</strong>
                    </div>
                    <div className="flex items-center gap-1 w-full">
                      <div className="h-8 w-8">
                        <img src={cuttingBoardTypes.endGrain.image} alt={cuttingBoardTypes.endGrain.name}/>
                      </div>
                      <strong className="w-full">End Grain</strong>
                    </div>
                  </div>
                  {
                    info.map((item, i) => (
                      <div key={i} className="flex items-start py-2 border-b border-black/10 gap-1 w-full">
                        <strong className="w-72">{item.label}</strong>
                        <span className="w-full">{edgeGrainInfo[i+1]}</span>
                        <span className="w-full">{endGrainInfo[i+1]}</span>
                      </div>
                    ))
                  }
                </div>
              </motion.div>
            )
          }
        </AnimatePresence>
      </div>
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
      <Tabs defaultValue="edge" className="w-full h-full flex flex-col items-center">
        <TabsList size={1} className="shadow-sm border border-black/5">
          <TabsTrigger value="edge">Edge-grain</TabsTrigger>
          <TabsTrigger value="end">End-grain</TabsTrigger>
          <TabsTrigger value="info">Info</TabsTrigger>
        </TabsList>

        <div className="h-[95%] w-full">
          <TabsContent value="edge" className="h-full w-full">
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
                  />
                </R3FCanvas>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="end" className="h-full w-full">
              <>
                {numSlices > 0 && (
                  <div className="relative flex flex-col items-center gap-2 w-full h-full p-0 lg:p-4">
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
          <TabsContent value="info" className="h-full w-full">
            <BoardInfo
              style={'Checkerboard or mosaic pattern'}
              knife={'Excellent'}
              durability={'Very High (with care)'}
              price={'$$$'}
              best={'Professional kits / High-end knives'}
            />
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

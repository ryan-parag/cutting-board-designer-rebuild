import { useState } from 'react';
import { Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const BoardInfo = () => {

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
    }, {
      label: 'Knife Friendliness',
    }, {
      label: 'Durability',
    }, {
      label: 'Price',
    }, {
      label: 'Best For',
    }
  ]

  return(
    <div className="flex flex-col w-full mx-auto my-8 rounded-md bg-background border border-black/10 shadow-sm">
      <div className="border-b border-black/10">
        <button
          onClick={() => setOpen(!open)}
          className="px-4 py-4 font-bold text-lg flex items-center justify-between w-full transition hover:underline hover:bg-muted"
        >
          Quick Comparison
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
                      <div className="h-6 w-6">
                        <img src={cuttingBoardTypes.edgeGrain.image} alt={cuttingBoardTypes.edgeGrain.name}/>
                      </div>
                      <strong className="w-full">Edge Grain</strong>
                    </div>
                    <div className="flex items-center gap-1 w-full">
                      <div className="h-6 w-6">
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
      <div className="p-4">
        <div className="h-20 w-20">
          <img width="64px" src={cuttingBoardTypes.edgeGrain.image} alt={cuttingBoardTypes.edgeGrain.name}/>
        </div>
        <h3 className="font-bold text-xl">{cuttingBoardTypes.edgeGrain.name}</h3>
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
      </div>
      <hr/>
      <div className="p-4">
        <div className="h-20 w-20">
          <img width="64px" src={cuttingBoardTypes.endGrain.image} alt={cuttingBoardTypes.endGrain.name}/>
        </div>
        <h3 className="font-bold text-xl">{cuttingBoardTypes.endGrain.name}</h3>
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
      </div>
    </div>
  )
}

export default BoardInfo;
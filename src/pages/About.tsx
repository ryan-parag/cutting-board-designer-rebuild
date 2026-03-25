import { motion } from "framer-motion";
import CuttingBoardDesignerNav from "@/components/CuttingBoardDesignerNav";

const About = () => {
  return(
    <>
      <CuttingBoardDesignerNav back={'/'}/>
      <div className="flex flex-col w-full h-full items-center pt-24 lg:pt-40">
        <motion.div
          className="flex flex-col gap-2 items-start w-full max-w-full md:max-w-md p-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, delay: 0.1, type: "spring", stiffness: 100 }}
        >
          <h1 className="font-bold mb-2 text-2xl">About</h1>
          <p>Hey, I’m <a href="https://ryanparag.com" target="_blank" className="font-bold hover:underline">Ryan Parag</a>, a product designer in Tampa, FL. In my novice journey in woodworking, I wanted to make a visual way of planning/designing cutting boards for my own use. This project serves as a tribute and expansion of <a className="transition relative translate-y-0.5 inline-flex items-center py-0.5 px-2 rounded-sm border border-black/10 text-sm bg-white hover:bg-black/5 hover:border-black/20 text-black font-bold shadow-none hover:shadow transform active:scale-[97%] active:shadow-inner hover:underline" href="https://ericu.github.io/CBDJS/cb.html" target="_blank">Eric's Cutting Board Designer</a>.</p>
          <ul className="flex flex-col items-start gap-1">
            <li>Links:</li>
            <li><a href="https://github.com/ryanparag/cutting-board-designer" target="_blank" className="transition relative translate-y-0.5 inline-flex items-center py-0.5 px-2 rounded-sm border border-black/10 text-sm bg-white hover:bg-black/5 hover:border-black/20 text-black font-bold shadow-none hover:shadow transform active:scale-[97%] active:shadow-inner hover:underline">GitHub Repository</a></li>
            <li><a href="https://ryanparag.com" target="_blank" className="transition relative translate-y-0.5 inline-flex items-center py-0.5 px-2 rounded-sm border border-black/10 text-sm bg-white hover:bg-black/5 hover:border-black/20 text-black font-bold shadow-none hover:shadow transform active:scale-[97%] active:shadow-inner hover:underline">My Personal Site</a></li>
          </ul>
        </motion.div>
      </div>
    </>
  )
}

export default About;
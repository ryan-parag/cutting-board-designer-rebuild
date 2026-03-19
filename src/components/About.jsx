import { DialogContent } from '@/components/ui/dialog';
import { motion } from 'framer-motion';

const About = () => {
  return(
    <DialogContent>
      <motion.div
        className="h-10 w-10 transform"
        initial={{ opacity: 0, rotate: 0 }}
        animate={{ opacity: 1, rotate: '-10deg' }}
        transition={{ duration: 0.24, delay: 0.3, type: "spring", stiffness: 100 }}
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 264 264">
          <g clipPath="url(#logoClip0)">
            <path fill="#00d1b2" d="M128 256c56.089 0 87.269 0 107.635-20.365C256 215.269 256 184.089 256 128c0-56.089 0-87.27-20.365-107.635C215.269 0 184.089 0 128 0 71.911 0 40.73 0 20.365 20.365 0 40.731 0 71.911 0 128c0 56.089 0 87.269 20.365 107.635C40.731 256 71.911 256 128 256z"/>
            <path fill="#00d1b2" d="M128 256c56.089 0 87.269 0 107.635-20.365C256 215.269 256 184.089 256 128c0-56.089 0-87.27-20.365-107.635C215.269 0 184.089 0 128 0 71.911 0 40.73 0 20.365 20.365 0 40.731 0 71.911 0 128c0 56.089 0 87.269 20.365 107.635C40.731 256 71.911 256 128 256z"/>
            <path fill="rgba(0,0,0,0.2)" d="M156.764 57.347c1.714-6.396-6.277-10.82-10.788-5.973L82.412 119.67c-3.263 3.506-1.62 9.226 3.007 10.466l23.883 6.399a6.354 6.354 0 014.493 7.782l-14.559 54.336c-1.714 6.396 6.277 10.821 10.789 5.973l63.563-68.295c3.264-3.507 1.62-9.227-3.007-10.467l-23.883-6.399a6.354 6.354 0 01-4.493-7.782l14.559-54.336z"/>
            <path fill="white" d="M156.764 57.347c1.714-6.396-6.277-10.82-10.788-5.973L82.412 119.67c-3.263 3.506-1.62 9.226 3.007 10.466l23.883 6.399a6.354 6.354 0 014.493 7.782l-14.559 54.336c-1.714 6.396 6.277 10.821 10.789 5.973l63.563-68.295c3.264-3.507 1.62-9.227-3.007-10.467l-23.883-6.399a6.354 6.354 0 01-4.493-7.782l14.559-54.336z"/>
          </g>
          <defs>
            <clipPath id="logoClip0">
            <path fill="#fff" d="M0 0h256v256H0z"/>
            </clipPath>
          </defs>
        </svg>
      </motion.div>
      <p>Hey, I’m <a href="https://ryanparag.com" target="_blank" className="font-bold hover:underline">Ryan Parag</a>, a product designer in Tampa, FL. In my novice journey in woodworking, I wanted to make a visual way of planning/designing cutting boards for my own use. This project serves as a tribute and expansion of <a className="transition relative translate-y-0.5 inline-flex items-center py-0.5 px-2 rounded-sm border border-black/10 text-sm bg-white hover:bg-black/5 hover:border-black/20 text-black font-bold shadow-none hover:shadow transform active:scale-[97%] active:shadow-inner hover:underline" href="https://ericu.github.io/CBDJS/cb.html" target="_blank">Eric's Cutting Board Designer</a>.</p>
      <ul className="flex flex-col items-start gap-1">
        <li>Links:</li>
        <li><a href="https://github.com/ryanparag/cutting-board-designer" target="_blank" className="transition relative translate-y-0.5 inline-flex items-center py-0.5 px-2 rounded-sm border border-black/10 text-sm bg-white hover:bg-black/5 hover:border-black/20 text-black font-bold shadow-none hover:shadow transform active:scale-[97%] active:shadow-inner hover:underline">GitHub Repository</a></li>
        <li><a href="https://ryanparag.com" target="_blank" className="transition relative translate-y-0.5 inline-flex items-center py-0.5 px-2 rounded-sm border border-black/10 text-sm bg-white hover:bg-black/5 hover:border-black/20 text-black font-bold shadow-none hover:shadow transform active:scale-[97%] active:shadow-inner hover:underline">My Personal Site</a></li>
      </ul>
    </DialogContent>
  )
}

export default About;
import { DialogContent } from '@/components/ui/dialog';

const About = () => {
  return(
    <DialogContent>
      <p>Hey, I’m <a href="https://ryanparag.com" target="_blank" className="font-bold hover:underline">Ryan Parag</a>, a product designer in Tampa, FL. In my novice journey in woodworking, I wanted to make a visual way of planning/designing cutting boards for my own use. This project serves as a tribute and expansion of <a className="font-bold hover:underline" href="https://ericu.github.io/CBDJS/cb.html" target="_blank">Eric's Cutting Board Designer</a>.</p>
      <ul>
        <li>Links:</li>
        <li><a href="https://github.com/ryanparag/cutting-board-designer" target="_blank" className="font-bold hover:underline">GitHub Repository</a></li>
        <li><a href="https://ryanparag.com" target="_blank" className="font-bold hover:underline">My Personal Site</a></li>
      </ul>
    </DialogContent>
  )
}

export default About;
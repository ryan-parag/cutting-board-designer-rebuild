import { motion } from "framer-motion";
import BoardInfo from "@/components/BoardInfo";
import CuttingBoardDesignerNav from "@/components/CuttingBoardDesignerNav";

const Info = () => {
  return(
    <>
      <CuttingBoardDesignerNav back={'/'}/>
      <div className="flex flex-col w-full h-full items-center pt-24 lg:pt-40">
        <motion.div
          className="flex flex-col gap-2 items-start w-full max-w-3xl p-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, delay: 0.1, type: "spring", stiffness: 100 }}
        >
          <h1 className="font-bold text-2xl">Information</h1>
          <BoardInfo />
        </motion.div>
      </div>
    </>
  )
}

export default Info;
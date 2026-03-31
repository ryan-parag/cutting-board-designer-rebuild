import { NavLink } from "./NavLink";
import { ArrowLeft } from "lucide-react";
import { Button } from "./ui/button";
import { AuthButton } from "./AuthButton";

const CuttingBoardDesignerNav = ({ back }) => {
  return(
    <>
      <Button
        variant="outline"
        size="default"
        className="rounded-full fixed top-6 left-4 bg-black/5 border-black/10 backdrop-blur-xl hover:bg-white"
      >
        <NavLink to={`${back ? back : '/'}`}>
          <ArrowLeft className="h-4 w-4 inline mr-1" />
          Back 
        </NavLink>
      </Button>
      <div className="flex items-center justify-center gap-2 px-2 md:px-4 py-2 fixed top-6 left-1/2 -translate-x-1/2 z-20 rounded-full bg-black/5 border-black/10 backdrop-blur-xl shadow w-auto">
        <img src="/logo.svg" alt="Cutting Board Designer" className="rounded-full md:rounded-none h-8 w-8" />
        <span className="hidden md:inline text-base text-zinc-950 font-bold text-muted-foreground">
          Cutting Board Designer
        </span>
      </div>
      <div className="fixed top-6 right-4 z-20">
        <AuthButton />
      </div>
    </>
  )
}

export default CuttingBoardDesignerNav;
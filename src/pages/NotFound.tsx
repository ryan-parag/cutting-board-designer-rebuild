import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { NavLink } from "@/components/NavLink";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted">
      <div className="text-center">
        <h1 className="p-2 text-sm font-bold">
          <div className="inline-flex items-center gap-0 overflow-hidden rounded-sm border border-black/10">
            <span className="px-2 py-1 bg-black/10 border-r border-black/10">
              404
            </span>
            <span className="px-2 py-1 bg-transparent">
              Page Not Found
            </span>
          </div>
        </h1>
        <p className="mb-4 text-xl text-black/70">The page you're looking for could not be found.</p>
        <NavLink to={'/'}>
          <Button>
            Back to Cutting Board Designer
          </Button>
        </NavLink>

      </div>
    </div>
  );
};

export default NotFound;

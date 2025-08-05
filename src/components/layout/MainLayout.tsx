import Sidebar from "./Sidebar";
import MobileSidebar from "./MobileSidebar";
import { Outlet } from "react-router-dom";

const MainLayout = () => {
  return (
    <div className="h-full">
      <div className="h-full w-full flex">
        {/* Desktop Sidebar */}
        <div className="hidden md:flex h-full w-64 z-50 flex-col">
          <Sidebar />
        </div>
        
        {/* Mobile Sidebar */}
        <div className="md:hidden">
          <MobileSidebar />
        </div>
        
        <div className="flex-1 h-full overflow-y-auto bg-gray-50 dark:bg-gray-900">
          <div className="container max-w-6xl mx-auto py-6 px-4 md:px-6">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MainLayout;
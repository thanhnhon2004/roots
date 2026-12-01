import { useState } from "react";

import Sidebar from "./Sidebar";
import DashboardHeader from "./DashboardHeader";
import MobileNavigation from "./MobileNavigation";

import dashboardBg from "../../assets/images/dashboard-background.jpg";

function DashboardLayout({
  children,
  user,
  activeTab,
  onTabChange,
  onLogout,
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleToggleSidebar = () => {
    if (window.innerWidth >= 1024) {
      setCollapsed((prev) => !prev);
    } else {
      setMobileOpen((prev) => !prev);
    }
  };

  return (
    <main className="flex w-full h-dvh overflow-hidden bg-[#F5F6F3] text-[#202820]">
      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        activeTab={activeTab}
        onTabChange={onTabChange}
        onLogout={onLogout}
      />

      <section className="relative flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <img
            src={dashboardBg}
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover object-center blur-[5px] scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#F5F6F3]/15 via-[#F5F6F3]/30 to-[#F5F6F3]" />
        </div>

        <DashboardHeader
          user={user}
          onToggleSidebar={handleToggleSidebar}
        />

        <div className="relative z-10 flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 sm:px-7 lg:px-8 pt-2 pb-[calc(80px+env(safe-area-inset-bottom))] lg:pb-6">
          <div className="w-full max-w-[850px] mx-auto flex flex-col gap-4 lg:gap-5">
            {children}
          </div>
        </div>

        <MobileNavigation
          activeTab={activeTab}
          onTabChange={onTabChange}
        />
      </section>
    </main>
  );
}

export default DashboardLayout;
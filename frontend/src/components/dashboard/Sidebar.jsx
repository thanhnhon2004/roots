import {
  LayoutGrid,
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  Settings,
  LogOut,
  X,
} from "lucide-react";

import logo from "../../assets/images/logo.png";

const menuItems = [
  {
    id: "overview",
    label: "Tổng quan",
    icon: LayoutGrid,
  },
  {
    id: "history",
    label: "Lịch sử chấm công",
    icon: CalendarDays,
  },
  {
    id: "reports",
    label: "Báo cáo",
    icon: ChartNoAxesColumnIncreasing,
  },
  {
    id: "settings",
    label: "Cài đặt",
    icon: Settings,
  },
];

function Sidebar({
  collapsed,
  mobileOpen,
  onClose,
  activeTab,
  onTabChange,
  onLogout,
}) {
  return (
    <>
      {/* Overlay trên mobile */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          bg-white/95 backdrop-blur-xl
          border-r border-gray-200/60
          flex flex-col
          transition-all duration-300
          lg:relative lg:translate-x-0
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
          ${collapsed ? "lg:w-[84px]" : "w-[250px] lg:w-[250px]"}
        `}
      >
        {/* Header + logo */}
        <div className="relative flex items-center justify-center px-4 py-5">
          <img
            src={logo}
            alt="ROOTS"
            className={`
              h-auto object-contain transition-all duration-300
              ${collapsed ? "w-[42px]" : "w-[110px]"}
            `}
          />

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng menu"
            className="absolute top-4 right-3 text-gray-500 lg:hidden"
          >
            <X size={22} />
          </button>
        </div>

        {/* Menu */}
        <nav className="flex-1 px-3 pb-4 space-y-2 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                type="button"
                title={item.label}
                onClick={() => {
                  onTabChange(item.id);
                  onClose();
                }}
                className={`
                  relative w-full min-h-[52px]
                  flex items-center gap-3
                  rounded-2xl px-4 py-3
                  text-sm font-medium
                  transition-colors duration-200
                  ${collapsed ? "lg:justify-center" : ""}
                  ${
                    isActive
                      ? "bg-[#E3EEE6] text-[#28613E]"
                      : "text-gray-600 hover:bg-gray-100"
                  }
                `}
              >
                {isActive && (
                  <span className="absolute -left-3 top-1 bottom-1 w-[4px] rounded-r-full bg-[#28613E]" />
                )}

                <Icon
                  size={21}
                  strokeWidth={1.8}
                  className="shrink-0"
                />

                <span
                  className={`whitespace-nowrap ${
                    collapsed ? "lg:hidden" : ""
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Logout ở cuối */}
        <div className="border-t border-gray-200/70 p-3">
          <button
            type="button"
            onClick={() => {
              onClose();
              onLogout?.();
            }}
            className={`
              w-full min-h-[50px]
              flex items-center gap-3
              rounded-2xl px-4 py-3
              text-sm font-medium
              text-red-600
              hover:bg-red-50
              transition-colors duration-200
              ${collapsed ? "lg:justify-center" : ""}
            `}
          >
            <LogOut
              size={20}
              strokeWidth={1.9}
              className="shrink-0"
            />

            <span className={`${collapsed ? "lg:hidden" : ""}`}>
              Đăng xuất
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
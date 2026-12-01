
import {
  House,
  Clock,
  ChartNoAxesColumnIncreasing,
  UserRound,
} from "lucide-react";

const navigationItems = [
  {
    id: "overview",
    label: "Tổng quan",
    icon: House,
  },
  {
    id: "history",
    label: "Lịch sử",
    icon: Clock,
  },
  {
    id: "reports",
    label: "Báo cáo",
    icon: ChartNoAxesColumnIncreasing,
  },
  {
    id: "settings",
    label: "Cá nhân",
    icon: UserRound,
  },
];

function MobileNavigation({ activeTab, onTabChange }) {
  return (
    <nav
      className="
        fixed bottom-0 left-0 right-0
        z-30 lg:hidden
        bg-white/95 backdrop-blur-xl
        border-t border-gray-200/70
        pb-[env(safe-area-inset-bottom)]
      "
    >
      <div className="grid grid-cols-4 h-[64px]">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              aria-current={isActive ? "page" : undefined}
              className={`
                flex flex-col items-center
                justify-center gap-1
                transition-colors
                ${isActive
                  ? "text-[#247743]"
                  : "text-gray-500"}
              `}
            >
              <Icon
                size={23}
                strokeWidth={isActive ? 2.3 : 1.7}
              />

              <span
                className={`
                  text-[10px]
                  ${isActive
                    ? "font-semibold"
                    : "font-normal"}
                `}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export default MobileNavigation;

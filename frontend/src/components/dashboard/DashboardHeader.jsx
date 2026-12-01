
import { Menu } from "lucide-react";

function DashboardHeader({ user, onToggleSidebar }) {
  const displayName =
    user?.fullName ||
    user?.full_name ||
    user?.name ||
    user?.username ||
    "Nhân viên";

  const currentDate = new Intl.DateTimeFormat("vi-VN", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date());

  return (
    <header
      className="
        relative z-10 shrink-0
        px-5 py-5
        sm:px-7
        lg:px-8 lg:py-6
      "
    >
      <div
        className="
          flex flex-col items-start gap-5
          lg:flex-row lg:gap-4
        "
      >
        {/* Menu */}
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Mở hoặc thu gọn menu"
          className="
            p-1 rounded-lg
            text-[#26342B]
            hover:bg-white/40
            transition-colors
          "
        >
          <Menu size={25} strokeWidth={1.8} />
        </button>

        {/* Lời chào */}
        <div>
          <h1
            className="
              text-[24px] sm:text-[28px]
              lg:text-[30px]
              font-semibold
              tracking-tight
              text-[#202820]
              leading-tight
            "
          >
            Xin chào, {displayName}
          </h1>

          <p
            className="
              mt-1 text-sm
              text-[#576353]
              capitalize
            "
          >
            {currentDate}
          </p>
        </div>
      </div>
    </header>
  );
}

export default DashboardHeader;

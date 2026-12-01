
import {
  formatDuration,
  formatTime,
} from "../../utils/attendanceUtils";

function AttendanceSummary({
  checkInTime = null,
  checkOutTime = null,
  totalMinutes = null,
}) {
  const summaryItems = [
    {
      label: "Giờ vào",
      value: formatTime(checkInTime),
    },
    {
      label: "Giờ ra",
      value: formatTime(checkOutTime),
    },
    {
      label: "Tổng giờ",
      value: checkOutTime
        ? formatDuration(totalMinutes)
        : "--",
    },
  ];

  return (
    <section
      className="
        grid grid-cols-3
        gap-1.5 sm:gap-3 lg:gap-4
        rounded-2xl
        border border-white/60
        bg-white/80 backdrop-blur-xl
        p-2.5 sm:p-4 lg:p-5
        shadow-lg shadow-black/5
      "
    >
      {summaryItems.map((item) => (
        <div
          key={item.label}
          className="
            min-w-0
            rounded-xl
            bg-white/50
            border border-gray-200/70
            px-2 py-3
            sm:px-4 sm:py-4
          "
        >
          <p className="text-[11px] sm:text-sm text-gray-500">
            {item.label}
          </p>

          <p
            className={`
              mt-1
              font-semibold
              tabular-nums
              text-[#29332B]
              break-words
              ${
                item.label === "Tổng giờ"
                  ? "text-[14px] sm:text-xl lg:text-[24px]"
                  : "text-[19px] sm:text-2xl lg:text-[26px]"
              }
            `}
          >
            {item.value}
          </p>
        </div>
      ))}
    </section>
  );
}

export default AttendanceSummary;

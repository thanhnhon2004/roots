
import { Check, LogOut, LoaderCircle } from "lucide-react";

function AttendanceButton({
  isCheckedIn = false,
  loading = false,
  onAttendance,
}) {
  return (
    <section
      className="
        flex flex-col items-center
        justify-center text-center
        py-3 sm:py-5
        lg:py-[clamp(12px,3.5vh,36px)]
      "
    >
      {/* Nút Check In / Check Out */}
      <button
        type="button"
        onClick={onAttendance}
        disabled={loading}
        aria-label={
          isCheckedIn ? "Check Out" : "Check In"
        }
        className={`
          relative
          w-[100px] h-[100px]
          sm:w-[120px] sm:h-[120px]
          lg:w-[clamp(120px,17vh,150px)]
          lg:h-[clamp(120px,17vh,150px)]
          flex items-center justify-center
          rounded-full text-white
          shadow-xl
          transition-all duration-300
          hover:scale-105
          active:scale-95
          disabled:opacity-60
          disabled:cursor-not-allowed
          ${isCheckedIn
            ? "bg-[#BA793B] shadow-orange-900/15"
            : "bg-[#247D43] shadow-green-900/20"}
        `}
      >
        {loading ? (
          <LoaderCircle
            size={40}
            className="animate-spin"
          />
        ) : isCheckedIn ? (
          <LogOut
            size={45}
            strokeWidth={2.2}
          />
        ) : (
          <Check
            size={55}
            strokeWidth={2.5}
          />
        )}
      </button>

      {/* Tiêu đề */}
      <h2
        className="
          mt-3 lg:mt-4
          text-xl lg:text-2xl
          font-semibold
          text-[#202820]
        "
      >
        {isCheckedIn ? "Check Out" : "Check In"}
      </h2>

      {/* Hướng dẫn */}
      <p
        className="
          mt-1.5 max-w-[360px]
          text-xs sm:text-sm
          leading-relaxed
          text-[#465044]
        "
      >
        {isCheckedIn
          ? "Nhấn Check Out khi kết thúc ca làm việc."
          : "Sau khi Check In, nút sẽ chuyển thành Check Out."}
      </p>
    </section>
  );
}

export default AttendanceButton;

import {
  formatTime,
  formatDate,
  formatDuration,
} from "../../utils/attendanceUtils";
import {
  CalendarDays,
  Clock,
} from "lucide-react";






function AttendanceHistory({ records = [] }) {
  return (
    <section className="rounded-2xl bg-white/90 backdrop-blur-xl p-4 sm:p-5 shadow-sm">

      {/* Tiêu đề */}
      <div className="flex items-center gap-2 mb-5">

        <CalendarDays
          size={20}
          className="text-[#326B48]"
        />

        <h2 className="font-semibold text-[#202820]">
          Lịch sử chấm công
        </h2>

      </div>

      {/* Không có dữ liệu */}
      {records.length === 0 ? (
        <div className="py-10 text-center">

          <Clock
            size={36}
            className="mx-auto text-gray-300"
          />

          <p className="mt-3 text-sm text-gray-500">
            Chưa có dữ liệu chấm công.
          </p>

        </div>
      ) : (
        <div className="overflow-x-auto">

          <table className="w-full text-sm text-left whitespace-nowrap">

            <thead className="text-gray-500 border-b border-gray-200">

              <tr>
                <th className="py-3 pr-4 font-medium">
                  Ngày
                </th>

                <th className="py-3 pr-4 font-medium">
                  Giờ vào
                </th>

                <th className="py-3 pr-4 font-medium">
                  Giờ ra
                </th>

                <th className="py-3 pr-4 font-medium">
                  Tổng giờ
                </th>

                <th className="py-3 font-medium">
                  Trạng thái
                </th>
              </tr>

            </thead>

            <tbody>

              {records.map((record) => (
                <tr
                  key={record.attendanceId}
                  className="border-b border-gray-100 last:border-none"
                >

                  <td className="py-4 pr-4 font-medium">
                    {formatDate(record.workDate)}
                  </td>

                  <td className="py-4 pr-4 text-gray-600">
                    {formatTime(record.checkInTime)}
                  </td>

                  <td className="py-4 pr-4 text-gray-600">
                    {formatTime(record.checkOutTime)}
                  </td>

                  <td className="py-4 pr-4">
                    {formatDuration(record.totalMinutes)}
                  </td>

                  <td className="py-4">

                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                        record.status === "completed"
                          ? "bg-green-100 text-green-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {record.status === "completed"
                        ? "Hoàn thành"
                        : "Đang làm việc"}
                    </span>

                  </td>

                </tr>
              ))}

            </tbody>

          </table>

        </div>
      )}

    </section>
  );
}

export default AttendanceHistory;

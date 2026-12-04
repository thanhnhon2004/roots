
import {
  useState,
  useEffect,
  useRef,
} from "react";

import {
  LoaderCircle,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";

import DashboardLayout from "../components/dashboard/DashboardLayout";
import AttendanceButton from "../components/dashboard/AttendanceButton";
import AttendanceSummary from "../components/dashboard/AttendanceSummary";
import AttendanceHistory from "../components/dashboard/AttendanceHistory";
import AttendanceVerification from "../components/dashboard/AttendanceVerification";

import {
  getCurrentLocation,
} from "../services/locationService";

import {
  checkIn,
  checkOut,
  getAttendanceStatus,
  getAttendanceHistory,
} from "../services/attendanceService";

// ========================================
// TRẠNG THÁI MẶC ĐỊNH
// ========================================

const EMPTY_ATTENDANCE = {
  attendanceId: null,
  status: "not_checked_in",
  isCheckedIn: false,
  checkInTime: null,
  checkOutTime: null,
  totalMinutes: null,
  totalHours: null,
};


// ========================================
// LẤY NGÀY HIỆN TẠI THEO GIỜ VIỆT NAM
// ========================================

const getVietnamDate = () => {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
};
function DashboardPage({ user, onLogout }) {
  // ======================================
  // STATE
  // ======================================

  const [activeTab, setActiveTab] =
    useState("overview");

  const [notice, setNotice] =
    useState("");

  const [attendance, setAttendance] =
    useState(EMPTY_ATTENDANCE);

  const [records, setRecords] =
    useState([]);

  const [initialLoading, setInitialLoading] =
    useState(true);

  const [dataError, setDataError] =
    useState("");

  const [reloadKey, setReloadKey] =
    useState(0);

  const [attendanceLoading, setAttendanceLoading] =
    useState(false);

  const [locationData, setLocationData] =
    useState(null);

  const [networkData, setNetworkData] =
    useState(null);

  const [device, setDevice] = useState(null);

  const canUseDevice =
    device?.isVerified === true ||
    (device?.canRegister === true &&
      attendance.status === "not_checked_in");

  const deviceBlockedReason = canUseDevice
    ? ""
    : device?.canRegister && attendance.status === "checked_in"
      ? "Ca đang mở chưa có thiết bị được cấp phép. Vui lòng liên hệ quản lý."
      : device?.message || "Chưa xác định được thiết bị. Vui lòng cập nhật dữ liệu.";

  const [attendanceError, setAttendanceError] =
    useState("");

  const [attendanceStatus, setAttendanceStatus] =
    useState("");

  const [attendanceRecorded, setAttendanceRecorded] =
    useState(false);

  const requestInProgress = useRef(false);
// Ngày gần nhất đã kiểm tra
const lastCheckedDate = useRef(
  getVietnamDate()
);
  // ======================================
  // LẤY DỮ LIỆU KHI MỞ DASHBOARD
  // ======================================

  useEffect(() => {
    let isActive = true;

    const loadAttendanceData = async () => {
      try {
        const [
          statusResult,
          historyResult,
        ] = await Promise.all([
          getAttendanceStatus(),
          getAttendanceHistory(),
        ]);

        if (!isActive) return;

        setAttendance(
          statusResult.attendance ||
          EMPTY_ATTENDANCE
        );

        setDevice(statusResult.device ?? null);

        setRecords(
          historyResult.records || []
        );

        setDataError("");

      } catch (error) {
        if (!isActive) return;

        setDataError(
          error.message ||
          "Không thể tải dữ liệu chấm công."
        );

      } finally {
        if (isActive) {
          setInitialLoading(false);
        }
      }
    };

    loadAttendanceData();

    return () => {
      isActive = false;
    };
  }, [reloadKey, user?.userId]);

// ========================================
// TỰ ĐỘNG CẬP NHẬT KHI SANG NGÀY MỚI
// ========================================

useEffect(() => {
  const checkNewDay = () => {
    // Không cập nhật khi đang thực hiện chấm công
    if (requestInProgress.current) {
      return;
    }

    // Không tạo thêm request khi đang tải dữ liệu
    if (initialLoading) {
      return;
    }

    // Lấy ngày hiện tại theo giờ Việt Nam
    const currentDate = getVietnamDate();

    // Nếu vẫn cùng ngày thì không cần cập nhật
    if (
      currentDate === lastCheckedDate.current
    ) {
      return;
    }

    // Cập nhật ngày mới
    lastCheckedDate.current = currentDate;

    // Xóa thông báo của ngày trước
    setNotice("");
    setAttendanceError("");
    setAttendanceStatus("");

    // Xóa kết quả xác thực cũ
    setLocationData(null);
    setNetworkData(null);
    setAttendanceRecorded(false);

    // Yêu cầu tải lại dữ liệu từ Backend
    setInitialLoading(true);
    setDataError("");

    setReloadKey(
      (previous) => previous + 1
    );
  };

  // Kiểm tra mỗi 30 giây
  const intervalId = window.setInterval(
    checkNewDay,
    30000
  );

  // Kiểm tra khi người dùng mở lại tab
  const handleVisibilityChange = () => {
    if (
      document.visibilityState === "visible"
    ) {
      checkNewDay();
    }
  };

  document.addEventListener(
    "visibilitychange",
    handleVisibilityChange
  );

  // Kiểm tra khi cửa sổ được focus lại
  window.addEventListener(
    "focus",
    checkNewDay
  );

  // Dọn dẹp khi rời Dashboard
  return () => {
    window.clearInterval(intervalId);

    document.removeEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    window.removeEventListener(
      "focus",
      checkNewDay
    );
  };
}, [initialLoading]);

  // ======================================
  // TẢI LẠI DỮ LIỆU
  // ======================================

  const reloadAttendance = () => {
    if (requestInProgress.current) return;

    setInitialLoading(true);
    setDataError("");
    setNotice("");
    setAttendanceError("");
    setLocationData(null);
    setNetworkData(null);
    setAttendanceRecorded(false);
    setReloadKey((previous) => previous + 1);
  };

  // ======================================
  // CHECK IN / CHECK OUT
  // ======================================

  const handleAttendance = async () => {
    if (
      requestInProgress.current ||
      initialLoading ||
      dataError ||
      attendance.status === "completed" ||
      !canUseDevice
    ) {
      return;
    }

    requestInProgress.current = true;

    try {
      setAttendanceLoading(true);
      setAttendanceError("");
      setAttendanceStatus("");
      setNotice("");
      setLocationData(null);
      setNetworkData(null);
      setAttendanceRecorded(false);

      // Xác định thao tác người dùng
      const isCheckingOut =
        attendance.status === "checked_in";

      // 1. Lấy GPS mới
      setAttendanceStatus(
        "Đang xác định vị trí..."
      );

      const location = await getCurrentLocation();

      setLocationData(location);

      // 2. Xác thực và ghi nhận tại Backend
      setAttendanceStatus(
        isCheckingOut
          ? "Đang xác thực và Check Out..."
          : "Đang xác thực và Check In..."
      );

      const result = isCheckingOut
        ? await checkOut(
            location,
            attendance.attendanceId
          )
        : await checkIn(location);

      if (
        !result.attendance ||
        result.attendanceRecorded !== true
      ) {
        throw new Error(
          "Chưa xác nhận được kết quả chấm công."
        );
      }

      // 3. Cập nhật thông tin xác thực
      setLocationData(result.location);
      setNetworkData(result.network);
      setDevice(result.device ?? null);

      // 4. Cập nhật trạng thái chấm công
      setAttendance(result.attendance);
      setAttendanceRecorded(true);

      // 5. Cập nhật lịch sử ngay trên giao diện
      setRecords((previousRecords) => [
        result.attendance,

        ...previousRecords.filter(
          (record) =>
            record.attendanceId !==
            result.attendance.attendanceId
        ),
      ].slice(0, 30));

      // 6. Thông báo thành công
      setNotice(
        result.message ||
        "Chấm công thành công."
      );

    } catch (error) {
      // Hiển thị kết quả GPS/IP nếu Backend từ chối
      if (error.data?.location) {
        const verifiedLocation =
          error.data.location;

        if (
          Number.isFinite(verifiedLocation.latitude) &&
          Number.isFinite(verifiedLocation.longitude) &&
          Number.isFinite(verifiedLocation.accuracy)
        ) {
          setLocationData(verifiedLocation);
        }
      }

      if (error.data?.network) {
        setNetworkData(error.data.network);
      }

      // DEVICE_NOT_CHECKED chỉ có nghĩa GPS/IP chưa đạt;
      // không được ghi đè trạng thái thiết bị đã biết.
      if (error.data?.device &&
          error.data.device.code !== "DEVICE_NOT_CHECKED") {
        setDevice(error.data.device);
      }

      if (error.status === 401) {
        setAttendanceError(
          "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."
        );

      } else {
        setAttendanceError(
          error.message ||
          "Không thể thực hiện chấm công."
        );
      }

      // Đồng bộ lại trạng thái nếu yêu cầu có
      // khả năng đã được ghi hoặc bị trùng
      if (
        error.status === 409 ||
        error.status >= 500 ||
        !error.status
      ) {
        setInitialLoading(true);
        setReloadKey((previous) => previous + 1);
      }

    } finally {
      requestInProgress.current = false;
      setAttendanceLoading(false);
      setAttendanceStatus("");
    }
  };

  // ======================================
  // CHUYỂN MENU
  // ======================================

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  // ======================================
  // HIỂN THỊ NỘI DUNG
  // ======================================

  const renderContent = () => {
    // Đang tải dữ liệu
    if (
      initialLoading &&
      (activeTab === "overview" ||
       activeTab === "history")
    ) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[250px] gap-3">

          <LoaderCircle
            size={32}
            className="animate-spin text-[#326B48]"
          />

          <p className="text-sm text-gray-600">
            Đang tải dữ liệu chấm công...
          </p>

        </div>
      );
    }

    // Lỗi tải dữ liệu
    if (
      dataError &&
      (activeTab === "overview" ||
       activeTab === "history")
    ) {
      return (
        <section className="rounded-2xl bg-white/90 p-5">

          <p className="text-sm text-red-600">
            {dataError}
          </p>

          <button
            type="button"
            onClick={reloadAttendance}
            className="mt-4 flex items-center gap-2 rounded-xl bg-[#326B48] px-4 py-2 text-white"
          >
            <RefreshCw size={17} />
            Thử lại
          </button>

        </section>
      );
    }

    switch (activeTab) {
      case "overview":
        return (
          <>
            {/* Đã hoàn thành chấm công */}
            {attendance.status === "completed" ? (
              <section className="rounded-2xl bg-white/90 p-8 text-center shadow-sm">

                <CheckCircle2
                  size={64}
                  className="mx-auto text-green-600"
                />

                <h2 className="mt-4 text-xl font-semibold text-[#326B48]">
                  Đã hoàn thành chấm công
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                  Bạn đã Check In và Check Out hôm nay.
                </p>

              </section>
            ) : (
              <AttendanceButton
                isCheckedIn={attendance.isCheckedIn}
                loading={attendanceLoading}
                disabled={!canUseDevice}
                disabledReason={deviceBlockedReason}
                onAttendance={handleAttendance}
              />
            )}

            {/* Kết quả xác thực */}
            <AttendanceVerification
              loading={attendanceLoading}
              status={attendanceStatus}
              location={locationData}
              network={networkData}
              device={device}
              error={attendanceError}
              attendanceRecorded={attendanceRecorded}
            />

            {/* Thông báo */}
            {notice && (
              <div
                role="status"
                className="rounded-xl bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700"
              >
                {notice}
              </div>
            )}

            {/* Thống kê */}
          <AttendanceSummary
  checkInTime={attendance.checkInTime}
  checkOutTime={attendance.checkOutTime}
  totalMinutes={attendance.totalMinutes}
/>

            {/* Lịch sử */}
            <AttendanceHistory
              records={records}
            />

            {/* Đồng bộ dữ liệu */}
            <button
              type="button"
              disabled={attendanceLoading}
              onClick={reloadAttendance}
              className="flex items-center justify-center gap-2 text-sm text-[#326B48] disabled:opacity-50"
            >
              <RefreshCw size={16} />
              Cập nhật dữ liệu
            </button>
          </>
        );

      case "history":
        return (
          <AttendanceHistory records={records} />
        );

      case "reports":
        return (
          <section className="rounded-2xl bg-white/85 backdrop-blur-xl p-6 shadow-sm">

            <h2 className="text-xl font-semibold">
              Báo cáo chấm công
            </h2>

            <p className="mt-3 text-sm text-gray-500">
              Chức năng đang được phát triển.
            </p>

          </section>
        );

      case "settings":
        return (
          <section className="rounded-2xl bg-white/85 backdrop-blur-xl p-6 shadow-sm">

            <h2 className="text-xl font-semibold">
              Thông tin cá nhân
            </h2>

            <div className="mt-5 space-y-4">

              <div>
                <p className="text-sm text-gray-500">
                  Họ và tên
                </p>

                <p className="mt-1 font-medium">
                  {user?.fullName ||
                    user?.full_name ||
                    user?.name ||
                    "Chưa cập nhật"}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Tên đăng nhập
                </p>

                <p className="mt-1 font-medium">
                  {user?.username ||
                    "Chưa cập nhật"}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Vai trò
                </p>

                <p className="mt-1 font-medium">
                  {user?.role ||
                    "Chưa cập nhật"}
                </p>
              </div>

            </div>
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <DashboardLayout
      user={user}
      activeTab={activeTab}
      onTabChange={handleTabChange}
      onLogout={onLogout}
    >
      {renderContent()}
    </DashboardLayout>
  );
}

export default DashboardPage;

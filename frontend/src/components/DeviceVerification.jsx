
import {
  Smartphone,
  CheckCircle2,
  XCircle,
  Info,
  Clock,
} from "lucide-react";

const DeviceVerification = ({ device }) => {
  const isVerified =
    device?.isVerified === true;

  const isFirstDevice =
    device?.code === "FIRST_DEVICE";

  const isPending =
    device?.code === "DEVICE_PENDING";

  const isNotChecked =
    !device ||
    device.code === "DEVICE_NOT_CHECKED";

  let statusText = "Chưa kiểm tra thiết bị";

  let statusColor = "text-gray-500";

  let StatusIcon = Info;

  if (isVerified) {
    statusText = "Thiết bị hợp lệ";
    statusColor = "text-green-600";
    StatusIcon = CheckCircle2;

  } else if (isFirstDevice) {
    statusText = "Chưa đăng ký thiết bị";
    statusColor = "text-blue-600";
    StatusIcon = Info;

  } else if (isPending) {
    statusText = "Đang chờ phê duyệt";
    statusColor = "text-amber-600";
    StatusIcon = Clock;

  } else if (!isNotChecked) {
    statusText =
      device.code === "DEVICE_REVOKED"
        ? "Thiết bị đã bị thu hồi"
        : "Thiết bị chưa được cấp phép";

    statusColor = "text-red-600";
    StatusIcon = XCircle;
  }

  return (
    <div className="flex items-start gap-3 py-4">

      <div className="
        flex h-11 w-11 shrink-0
        items-center justify-center
        rounded-xl bg-gray-100
      ">
        <Smartphone
          size={22}
          className="text-gray-600"
        />
      </div>

      <div className="min-w-0 flex-1">

        <h3 className="
          text-sm font-semibold
          text-gray-800
        ">
          Thiết bị chấm công
        </h3>

        <p className={`
          mt-1 text-sm font-medium
          ${statusColor}
        `}>
          {statusText}
        </p>

        {device?.deviceName && (
          <p className="
            mt-1 text-xs text-gray-500
          ">
            {device.deviceName}

            {device.deviceId &&
              ` · Device #${device.deviceId}`}
          </p>
        )}

        {device?.message && (
          <p className="
            mt-1 text-xs leading-relaxed
            text-gray-500
          ">
            {device.message}
          </p>
        )}

      </div>

      <StatusIcon
        size={20}
        className={`shrink-0 ${statusColor}`}
      />

    </div>
  );
};

export default DeviceVerification;

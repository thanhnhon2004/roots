import { Smartphone, CheckCircle2, XCircle, Info, Clock } from "lucide-react";

function DeviceVerification({ device }) {
  const verified = device?.isVerified === true;
  const first = device?.code === "FIRST_DEVICE";
  const pending = device?.code === "DEVICE_PENDING";
  const unknown = !device || device.code === "DEVICE_NOT_CHECKED";
  const Icon = verified ? CheckCircle2 : pending ? Clock : first || unknown ? Info : XCircle;
  const color = verified ? "text-green-600" : pending ? "text-amber-600" : first || unknown ? "text-gray-500" : "text-red-600";
  const title = verified ? "Thiết bị hợp lệ"
    : first ? "Chưa đăng ký thiết bị"
    : pending ? "Đang chờ phê duyệt"
    : unknown ? "Chưa kiểm tra thiết bị"
    : device.code === "DEVICE_REVOKED" ? "Thiết bị đã bị thu hồi"
    : device.code === "DEVICE_LINKED_TO_OTHER_USER" ? "Thiết bị đã liên kết với tài khoản khác"
    : "Thiết bị chưa được cấp phép";

  return (
    <div className="mt-3 rounded-xl border border-gray-200 p-4">
      <div className="flex items-center gap-2">
        <Smartphone size={20} className="text-[#326B48] shrink-0" />
        <span className="font-medium text-sm flex-1">Xác thực thiết bị</span>
        <Icon size={20} className={`${color} shrink-0`} />
      </div>
      <div className="mt-3 space-y-2 text-xs sm:text-sm text-gray-600">
        <p className={`font-medium ${color}`}>{title}</p>
        {device?.deviceName && <p>{device.deviceName}{device.deviceId != null ? ` · Device #${device.deviceId}` : ""}</p>}
        {device?.message && <p>{device.message}</p>}
      </div>
    </div>
  );
}
export default DeviceVerification;

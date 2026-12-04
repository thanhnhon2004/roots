import { MapPin, Wifi, LoaderCircle, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import DeviceVerification from "./DeviceVerification";

function VerificationIcon({ verified, loading = false }) {
  if (verified === true) return <CheckCircle2 size={20} className="text-green-600 shrink-0" />;
  if (verified === false) return <XCircle size={20} className="text-red-500 shrink-0" />;
  if (loading) return <LoaderCircle size={20} className="animate-spin text-gray-400 shrink-0" />;
  return <AlertCircle size={20} className="text-amber-500 shrink-0" />;
}

function AttendanceVerification({ loading, status, location, network, device, error, attendanceRecorded = false }) {
  const isEligible = location?.isVerified === true && network?.isVerified === true && device?.isVerified === true;
  return (
    <section className="rounded-2xl bg-white/90 backdrop-blur-xl border border-gray-200/60 shadow-sm p-4 sm:p-5">
      <h2 className="font-semibold text-[#202820]">Kiểm tra điều kiện chấm công</h2>
      {loading && (
        <div className="flex items-center gap-3 mt-4 text-sm text-[#326B48]">
          <LoaderCircle size={20} className="animate-spin shrink-0" />
          <span>{status}</span>
        </div>
      )}
      {location && (
        <div className="mt-4 rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-2">
            <MapPin size={20} className="text-[#326B48]" />
            <span className="font-medium text-sm flex-1">Xác thực vị trí</span>
            <VerificationIcon verified={location.isVerified} loading={loading} />
          </div>
          <div className="mt-3 space-y-2 text-xs sm:text-sm text-gray-600">
            <p>Vĩ độ: {Number.isFinite(location.latitude) ? location.latitude.toFixed(6) : "Không xác định"}</p>
            <p>Kinh độ: {Number.isFinite(location.longitude) ? location.longitude.toFixed(6) : "Không xác định"}</p>
            <p>Độ chính xác: {Number.isFinite(location.accuracy) ? `±${Math.round(location.accuracy)} m` : "Không xác định"}</p>
            {Number.isFinite(location.distance) && <p>Khoảng cách đến ROOTS: <strong>{location.distance} m</strong></p>}
            {Number.isFinite(location.allowedRadius) && <p>Bán kính cho phép: {location.allowedRadius} m</p>}
            {location.message && <p className={location.isVerified ? "text-green-700" : "text-red-600"}>{location.message}</p>}
          </div>
        </div>
      )}
      {network && (
        <div className="mt-3 rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-2">
            <Wifi size={20} className="text-[#326B48]" />
            <span className="font-medium text-sm flex-1">Xác thực mạng ROOTS</span>
            <VerificationIcon verified={network.isVerified} loading={loading} />
          </div>
          <div className="mt-3 space-y-2 text-xs sm:text-sm text-gray-600">
            <p className="break-all">IP nguồn: {network.ipAddress || "Không xác định"}</p>
            <p>Phương pháp: {network.mode === "public" ? "Public IP" : network.mode === "lan" ? "Mạng LAN" : network.mode || "Không xác định"}</p>
            <p className={network.isVerified ? "text-green-700" : "text-red-600"}>
              {network.message || (network.isVerified ? "Mạng hợp lệ" : "Mạng chưa hợp lệ")}
            </p>
          </div>
        </div>
      )}
      <DeviceVerification device={device} />
      {!loading && !error && isEligible && (
        <div className="mt-4 flex items-start gap-2 rounded-xl bg-green-50 p-3 text-sm text-green-700">
          <CheckCircle2 size={20} className="shrink-0" />
          <span>{attendanceRecorded ? "Đã xác thực và ghi nhận chấm công thành công." : "Đã xác thực vị trí, mạng và thiết bị. Chưa ghi nhận chấm công."}</span>
        </div>
      )}
      {error && (
        <div role="alert" className="mt-4 flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle size={20} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </section>
  );
}
export default AttendanceVerification;

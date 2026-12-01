
export const formatDuration = (totalMinutes) => {
  if (
    !Number.isFinite(totalMinutes) ||
    totalMinutes < 0
  ) {
    return "--";
  }

  // Chỉ tính số phút đã hoàn thành
  const minutes = Math.floor(totalMinutes);

  const hours = Math.floor(minutes / 60);

  const remainingMinutes = minutes % 60;

  return `${hours} giờ ${remainingMinutes
    .toString()
    .padStart(2, "0")} phút`;
};

export const formatTime = (value) => {
  if (!value) {
    return "--:--";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "--:--";
  }

  return date.toLocaleTimeString("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
};

export const formatDate = (value) => {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return "--";
  }

  return value.split("-").reverse().join("/");
};

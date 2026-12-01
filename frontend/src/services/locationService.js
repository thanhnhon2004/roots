
export const getCurrentLocation = () => {
  return new Promise((resolve, reject) => {

    // Kiểm tra môi trường bảo mật
    if (!window.isSecureContext) {
      reject(
        new Error("Website cần HTTPS để sử dụng định vị.")
      );
      return;
    }

    // Kiểm tra trình duyệt có hỗ trợ định vị không
    if (!navigator.geolocation) {
      reject(
        new Error("Thiết bị không hỗ trợ định vị.")
      );
      return;
    }

    navigator.geolocation.getCurrentPosition(

      // Lấy vị trí thành công
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp,
        });
      },

      // Xử lý lỗi định vị
      (error) => {
        switch (error.code) {
          case 1:
            reject(
              new Error(
                "Bạn chưa cấp quyền truy cập vị trí."
              )
            );
            break;

          case 2:
            reject(
              new Error(
                "Không thể xác định vị trí hiện tại."
              )
            );
            break;

          case 3:
            reject(
              new Error(
                "Quá thời gian lấy vị trí. Vui lòng thử lại."
              )
            );
            break;

          default:
            reject(
              new Error("Không thể lấy vị trí thiết bị.")
            );
        }
      },

      // Cấu hình định vị
      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 0,
      }
    );
  });
};

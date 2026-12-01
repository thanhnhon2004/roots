
import rootsBg from "../../assets/images/roots-background.jpeg";

function LoginBackground({ children }) {
  return (
    <main
      className="
        w-full min-h-dvh
        lg:h-dvh lg:overflow-hidden
        grid grid-cols-1 lg:grid-cols-2
        bg-[#FDFDFB]
      "
    >
      {/* Bên trái: Ảnh cửa hàng */}
      <div className="hidden lg:block relative h-full overflow-hidden">
        <img
          src={rootsBg}
          alt="ROOTS Organic Store"
          className="
            absolute inset-0
            w-full h-full
            object-cover object-center
          "
        />
      </div>

      {/* Bên phải: Giao diện đăng nhập */}
      <div
        className="
          min-h-dvh lg:min-h-0 lg:h-full
          flex items-center justify-center
          bg-[#FDFDFB]
          px-6 py-6
          sm:px-10
          lg:px-[10%]
          lg:overflow-y-auto
        "
      >
        {children}
      </div>
    </main>
  );
}

export default LoginBackground;

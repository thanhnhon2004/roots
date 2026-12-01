
import logo from "../../assets/images/logo.png";

function LoginCard({ children }) {
  return (
    <section
      className="
        w-full max-w-[580px]
        flex flex-col
        mx-auto my-auto
      "
    >
      {/* Logo ROOTS */}
      <div className="flex justify-center mb-[clamp(12px,2.5vh,28px)]">
        <img
          src={logo}
          alt="ROOTS Organic Store"
          className="
            w-[clamp(110px,22vh,210px)]
            h-auto
            max-h-[10vh]
            object-contain
          "
        />
      </div>

      {/* Tiêu đề */}
      <div className="text-center mb-[clamp(16px,3.5vh,36px)]">
        <div className="flex items-center justify-center gap-4">

          {/* Trang trí bên trái */}
          <span
            aria-hidden="true"
            className="
              hidden sm:block
              flex-1 max-w-20 h-[3px]
              rounded-full
              bg-gradient-to-r
              from-transparent to-[#CBD3BD]
            "
          />

          <h1
            className="
              font-serif font-bold
              text-[clamp(26px,4.8vh,44px)]
              leading-tight
              text-[#254B35]
              whitespace-nowrap
            "
          >
            ĐĂNG NHẬP
          </h1>

          {/* Trang trí bên phải */}
          <span
            aria-hidden="true"
            className="
              hidden sm:block
              flex-1 max-w-20 h-[3px]
              rounded-full
              bg-gradient-to-l
              from-transparent to-[#CBD3BD]
            "
          />
        </div>

        <p
          className="
            mt-2
            text-[clamp(14px,2vh,18px)]
            text-[#4B5549]
          "
        >
          Chào mừng bạn quay lại
        </p>
      </div>

      {/* Form đăng nhập */}
      <div className="w-full">
        {children}
      </div>

      {/* Footer */}
      <footer
        className="
          mt-[clamp(24px,6vh,64px)]
          text-center
          text-[clamp(12px,1.7vh,16px)]
          text-[#444444]
        "
      >
        ROOTS Organic Store &amp; Juice Bar
      </footer>
    </section>
  );
}

export default LoginCard;

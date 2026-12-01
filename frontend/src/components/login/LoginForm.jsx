
import { User, Lock, Eye, EyeOff } from "lucide-react";
import { useState } from "react";

function LoginForm({
  onSubmit,
  loading,
  onForgotPassword,
  onRegister,
}) {
  // Lưu tên đăng nhập
  const [username, setUsername] = useState("");

  // Lưu mật khẩu
  const [password, setPassword] = useState("");

  // Trạng thái hiện/ẩn mật khẩu
  const [showPassword, setShowPassword] = useState(false);

  // Xử lý đăng nhập
  const handleSubmit = (event) => {
    event.preventDefault();

    if (!username.trim() || !password || loading) {
      return;
    }

    onSubmit({
      username: username.trim(),
      password,
    });
  };

  // Style dùng chung cho các ô nhập liệu
  const inputClassName = `
    w-full
   h-[clamp(44px,7vh,64px)]
    rounded-[14px]
    border border-[#DEDEDE]
    bg-white
    pl-14 pr-4
    text-base text-[#292929]
    placeholder:text-gray-400
    outline-none
    transition-all duration-200
    focus:border-[#326B48]
    focus:ring-2 focus:ring-[#326B48]/10
    disabled:bg-gray-50
  `;

  return (
    <form onSubmit={handleSubmit} className="w-full">

      {/* Tên đăng nhập */}
      <div className="mb-[clamp(12px,2vh,20px)]">
        <label
          htmlFor="username"
          className="
            block mb-2
            text-[clamp(14px,2vh,18px)]
            font-medium text-[#262626]
          "
        >
          Tên đăng nhập
        </label>

        <div className="relative">

          {/* Icon người dùng */}
          <User
            size={23}
            strokeWidth={1.6}
            aria-hidden="true"
            className="
              absolute left-5 top-1/2
              -translate-y-1/2
              text-[#999999]
              pointer-events-none
            "
          />

          <input
            id="username"
            name="username"
            type="text"
            value={username}
            onChange={(event) =>
              setUsername(event.target.value)
            }
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            disabled={loading}
            required
            className={inputClassName}
          />

        </div>
      </div>

      {/* Mật khẩu */}
      <div>
        <label
          htmlFor="password"
          className="
            block mb-2
            text-base xl:text-lg
            font-medium text-[#262626]
          "
        >
          Mật khẩu
        </label>

        <div className="relative">

          {/* Icon ổ khóa */}
          <Lock
            size={23}
            strokeWidth={1.6}
            aria-hidden="true"
            className="
              absolute left-5 top-1/2
              -translate-y-1/2
              text-[#999999]
              pointer-events-none
            "
          />

          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(event) =>
              setPassword(event.target.value)
            }
            autoComplete="current-password"
            disabled={loading}
            required
            className={`${inputClassName} !pr-14`}
          />

          {/* Hiện/ẩn mật khẩu */}
          <button
            type="button"
            onClick={() =>
              setShowPassword((prev) => !prev)
            }
            aria-label={
              showPassword
                ? "Ẩn mật khẩu"
                : "Hiện mật khẩu"
            }
            aria-pressed={showPassword}
            className="
              absolute right-5 top-1/2
              -translate-y-1/2
              p-1
              text-[#999999]
              hover:text-[#326B48]
              transition-colors
            "
          >
            {showPassword ? (
              <EyeOff size={23} strokeWidth={1.6} />
            ) : (
              <Eye size={23} strokeWidth={1.6} />
            )}
          </button>

        </div>
      </div>

      {/* Quên mật khẩu */}
      <div className="flex justify-end mt-[clamp(10px,2vh,20px)]">
        <button
          type="button"
          onClick={onForgotPassword}
          className="
            text-sm xl:text-base
            text-[#333333]
            hover:text-[#326B48]
            hover:underline
            transition-colors
          "
        >
          Quên mật khẩu?
        </button>
      </div>

      {/* Nút đăng nhập */}
      <button
        type="submit"
        disabled={loading}
        className="
          mt-[clamp(16px,4vh,36px)]
          w-full
          h-[clamp(44px,7vh,64px)]
          rounded-[14px]
          bg-[#326B48]
          text-white
          text-base xl:text-lg
          font-semibold
          shadow-lg shadow-green-900/10
          transition-all duration-200
          hover:bg-[#28583B]
          active:scale-[0.99]
          disabled:opacity-60
          disabled:cursor-not-allowed
          flex items-center justify-center
          gap-3
        "
      >
        {loading && (
          <span
            aria-hidden="true"
            className="
              w-5 h-5
              rounded-full
              border-2 border-white/40
              border-t-white
              animate-spin
            "
          />
        )}

        {loading ? "Đang đăng nhập..." : "Đăng nhập"}
      </button>

      {/* Đăng ký tài khoản */}
      <div
        className="
          mt-[clamp(12px,3vh,28px)]
          text-center
          text-sm xl:text-base
          text-[#444444]
        "
      >
        Chưa có tài khoản?{" "}

        <button
          type="button"
          onClick={onRegister}
          className="
            font-semibold
            text-[#326B48]
            hover:text-[#254B35]
            hover:underline
            transition-colors
          "
        >
          Đăng ký
        </button>
      </div>

    </form>
  );
}

export default LoginForm;

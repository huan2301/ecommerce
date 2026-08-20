import { useState, useEffect } from "react";
import { useSearchParams, useNavigate, Link } from "react-router";
import { Eye, EyeOff, Lock, Loader2, CheckCircle, XCircle } from "lucide-react";
import { toast } from "sonner";
import { authService } from "@/services/authService";
import Logo from "@/components/layout/Logo";

type Status = "verifying" | "valid" | "invalid" | "success";

// Password strength checker
const checkStrength = (pw: string) => {
  const checks = [
    { label: "Ít nhất 6 ký tự", pass: pw.length >= 6 },
    { label: "Có chữ hoa",       pass: /[A-Z]/.test(pw) },
    { label: "Có số",            pass: /\d/.test(pw)    },
    { label: "Có ký tự đặc biệt",pass: /[!@#$%^&*]/.test(pw) },
  ];
  const score = checks.filter((c) => c.pass).length;
  return { checks, score };
};

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate       = useNavigate();
  const token          = searchParams.get("token") || "";

  const [status, setStatus]     = useState<Status>("verifying");
  const [userName, setUserName] = useState("");
  const [pw, setPw]             = useState("");
  const [confirm, setConfirm]   = useState("");
  const [showPw, setShowPw]     = useState(false);
  const [loading, setLoading]   = useState(false);

  const { checks, score } = checkStrength(pw);
  const strengthColor = ["bg-gray-200", "bg-red-400", "bg-orange-400", "bg-yellow-400", "bg-green-500"][score];
  const strengthLabel = ["", "Yếu", "Trung bình", "Khá mạnh", "Mạnh"][score];

  // Verify token on mount
  useEffect(() => {
    if (!token) { setStatus("invalid"); return; }

    authService.verifyResetToken(token)
      .then((data) => {
        if (data.valid) {
          setStatus("valid");
          setUserName(data.name);
        } else {
          setStatus("invalid");
        }
      })
      .catch(() => setStatus("invalid"));
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.length < 6)        { toast.error("Mật khẩu phải ít nhất 6 ký tự"); return; }
    if (pw !== confirm)       { toast.error("Mật khẩu xác nhận không khớp"); return; }

    setLoading(true);
    try {
      await authService.resetPassword(token, pw);
      setStatus("success");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Có lỗi xảy ra");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
          <div className="bg-black px-8 py-8 text-center">
            <Link to="/" className="inline-flex justify-center mb-4">
              <Logo size="md" />
            </Link>
            <h1 className="text-white text-xl font-bold">Đặt lại mật khẩu</h1>
            {userName && <p className="text-gray-400 text-sm mt-1">Xin chào, {userName}</p>}
          </div>

          <div className="px-8 py-8">
            {/* Verifying */}
            {status === "verifying" && (
              <div className="text-center py-8">
                <Loader2 size={32} className="animate-spin text-gray-400 mx-auto mb-3" />
                <p className="text-gray-500 text-sm">Đang xác thực link...</p>
              </div>
            )}

            {/* Invalid */}
            {status === "invalid" && (
              <div className="text-center py-6">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <XCircle size={32} className="text-red-500" />
                </div>
                <h2 className="font-bold text-gray-900 mb-2">Link không hợp lệ</h2>
                <p className="text-gray-500 text-sm mb-6">
                  Link đặt lại mật khẩu đã hết hạn hoặc không hợp lệ.
                </p>
                <Link
                  to="/forgot-password"
                  className="block w-full bg-black text-white py-3.5 rounded-xl font-bold text-sm text-center hover:bg-gray-800 transition-colors"
                >
                  Yêu cầu link mới
                </Link>
              </div>
            )}

            {/* Success */}
            {status === "success" && (
              <div className="text-center py-6">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle size={32} className="text-green-600" />
                </div>
                <h2 className="font-bold text-gray-900 mb-2">Đổi mật khẩu thành công!</h2>
                <p className="text-gray-500 text-sm mb-6">
                  Mật khẩu của bạn đã được cập nhật. Vui lòng đăng nhập lại.
                </p>
                <button
                  onClick={() => navigate("/signin")}
                  className="w-full bg-black text-white py-3.5 rounded-xl font-bold text-sm hover:bg-gray-800 transition-colors"
                >
                  Đăng nhập ngay
                </button>
              </div>
            )}

            {/* Form */}
            {status === "valid" && (
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* New password */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Mật khẩu mới
                  </label>
                  <div className="relative">
                    <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type={showPw ? "text" : "password"}
                      value={pw}
                      onChange={(e) => setPw(e.target.value)}
                      placeholder="Nhập mật khẩu mới..."
                      className="w-full border border-gray-200 rounded-xl pl-10 pr-11 py-3 text-sm focus:outline-none focus:border-black transition-colors"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw(!showPw)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black"
                    >
                      {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>

                  {/* Strength bar */}
                  {pw && (
                    <div className="mt-2.5 space-y-2">
                      <div className="flex gap-1">
                        {[1, 2, 3, 4].map((i) => (
                          <div
                            key={i}
                            className={`h-1.5 flex-1 rounded-full transition-all ${
                              i <= score ? strengthColor : "bg-gray-100"
                            }`}
                          />
                        ))}
                      </div>
                      {strengthLabel && (
                        <p className={`text-xs font-medium ${
                          score <= 1 ? "text-red-500" :
                          score === 2 ? "text-orange-500" :
                          score === 3 ? "text-yellow-600" : "text-green-600"
                        }`}>
                          Độ mạnh: {strengthLabel}
                        </p>
                      )}
                      <div className="grid grid-cols-2 gap-1">
                        {checks.map((c) => (
                          <div key={c.label} className={`flex items-center gap-1 text-xs ${c.pass ? "text-green-600" : "text-gray-400"}`}>
                            <div className={`w-1.5 h-1.5 rounded-full ${c.pass ? "bg-green-500" : "bg-gray-300"}`} />
                            {c.label}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Confirm password */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Xác nhận mật khẩu
                  </label>
                  <div className="relative">
                    <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="password"
                      value={confirm}
                      onChange={(e) => setConfirm(e.target.value)}
                      placeholder="Nhập lại mật khẩu mới..."
                      className={`w-full border rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none transition-colors ${
                        confirm && pw !== confirm
                          ? "border-red-300 focus:border-red-400 bg-red-50"
                          : confirm && pw === confirm
                            ? "border-green-300 focus:border-green-400"
                            : "border-gray-200 focus:border-black"
                      }`}
                    />
                    {confirm && pw === confirm && (
                      <CheckCircle size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-green-500" />
                    )}
                  </div>
                  {confirm && pw !== confirm && (
                    <p className="text-xs text-red-500 mt-1.5">Mật khẩu không khớp</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading || pw !== confirm || pw.length < 6}
                  className="w-full bg-black text-white py-3.5 rounded-xl font-bold text-sm hover:bg-gray-800 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loading
                    ? <><Loader2 size={16} className="animate-spin" /> Đang cập nhật...</>
                    : "Đặt lại mật khẩu"
                  }
                </button>
              </form>
            )}

            {status !== "success" && (
              <div className="mt-5 pt-5 border-t text-center">
                <Link to="/signin" className="text-sm text-gray-400 hover:text-black transition-colors">
                  Quay lại đăng nhập
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
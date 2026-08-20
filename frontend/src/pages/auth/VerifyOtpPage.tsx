import { useState, useEffect, useRef } from "react";
import { useNavigate, useSearchParams, Link } from "react-router";
import { ArrowLeft, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { authService } from "@/services/authService";
import Logo from "@/components/layout/Logo";

export default function VerifyOtpPage() {
  const [searchParams]  = useSearchParams();
  const navigate        = useNavigate();
  const phone           = searchParams.get("phone") || "";
  const [otp, setOtp]   = useState(["", "", "", "", "", ""]);
  const [loading, setLoading]     = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  // Countdown
  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const handleChange = (idx: number, val: string) => {
    if (!/^\d*$/.test(val)) return; // only digits
    const next = [...otp];
    next[idx] = val.slice(-1);
    setOtp(next);
    if (val && idx < 5) inputs.current[idx + 1]?.focus();
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[idx] && idx > 0) {
      inputs.current[idx - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (pasted.length === 6) {
      setOtp(pasted.split(""));
      inputs.current[5]?.focus();
    }
  };

  const handleVerify = async () => {
    const code = otp.join("");
    if (code.length !== 6) { toast.error("Vui lòng nhập đủ 6 số"); return; }

    setLoading(true);
    try {
      const { token } = await authService.verifyOtp(phone, code);
      toast.success("Xác thực OTP thành công!");
      navigate(`/reset-password?token=${token}`);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Mã OTP không đúng");
      setOtp(["", "", "", "", "", ""]);
      inputs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      await authService.forgotPassword(phone);
      setCountdown(60);
      setOtp(["", "", "", "", "", ""]);
      inputs.current[0]?.focus();
      toast.success("Đã gửi lại mã OTP");
    } catch {
      toast.error("Không thể gửi lại. Thử sau.");
    } finally {
      setResending(false);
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
            <h1 className="text-white text-xl font-bold">Xác nhận OTP</h1>
            <p className="text-gray-400 text-sm mt-1">Nhập mã 6 số đã gửi đến</p>
            <p className="text-white font-semibold text-sm mt-1">
              {phone.slice(0, 3)}****{phone.slice(-3)}
            </p>
          </div>

          <div className="px-8 py-8">
            {/* OTP inputs */}
            <div className="flex gap-3 justify-center mb-8" onPaste={handlePaste}>
              {otp.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => { inputs.current[idx] = el; }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleChange(idx, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  className={`w-12 h-14 text-center text-2xl font-bold border-2 rounded-xl focus:outline-none transition-all ${
                    digit
                      ? "border-black bg-black text-white"
                      : "border-gray-200 hover:border-gray-300 focus:border-black"
                  }`}
                />
              ))}
            </div>

            <button
              onClick={handleVerify}
              disabled={loading || otp.join("").length !== 6}
              className="w-full bg-black text-white py-3.5 rounded-xl font-bold text-sm hover:bg-gray-800 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 mb-5"
            >
              {loading
                ? <><Loader2 size={16} className="animate-spin" /> Đang xác thực...</>
                : "Xác nhận"
              }
            </button>

            {/* Resend */}
            <div className="text-center">
              {countdown > 0 ? (
                <p className="text-sm text-gray-400">
                  Gửi lại sau <span className="font-bold text-gray-600">{countdown}s</span>
                </p>
              ) : (
                <button
                  onClick={handleResend}
                  disabled={resending}
                  className="text-sm text-black font-semibold hover:underline flex items-center gap-1.5 mx-auto"
                >
                  {resending
                    ? <><Loader2 size={14} className="animate-spin" /> Đang gửi...</>
                    : <><RefreshCw size={14} /> Gửi lại mã OTP</>
                  }
                </button>
              )}
            </div>

            <div className="mt-6 pt-6 border-t text-center">
              <Link to="/forgot-password" className="text-sm text-gray-400 hover:text-black flex items-center justify-center gap-1.5">
                <ArrowLeft size={14} /> Đổi phương thức xác thực
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
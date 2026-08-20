import { useState } from "react";
import { Link } from "react-router";
import { Mail, Phone, ArrowLeft, CheckCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { authService } from "@/services/authService";
import Logo from "@/components/layout/Logo";

type Step = "input" | "sent";
type Method = "email" | "phone";

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<Step>("input");
  const [method, setMethod] = useState<Method>("email");
  const [identifier, setIdentifier] = useState("");
  const [maskedTo, setMaskedTo] = useState("");
  const [loading, setLoading] = useState(false);
  const [sentType, setSentType] = useState<"email" | "phone">("email");

  const isPhone = (val: string) => /^(0|\+84)[0-9]{8,10}$/.test(val.trim());
  const isEmail = (val: string) => /\S+@\S+\.\S+/.test(val.trim());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) {
      toast.error("Vui lòng nhập thông tin");
      return;
    }

    // Auto detect method
    if (method === "email" && !isEmail(identifier)) {
      toast.error("Email không hợp lệ");
      return;
    }
    if (method === "phone" && !isPhone(identifier)) {
      toast.error("Số điện thoại không hợp lệ");
      return;
    }

    setLoading(true);
    try {
      const data = await authService.forgotPassword(identifier.trim());
      setMaskedTo(data.maskedTo || identifier);
      setSentType(data.type);
      setStep("sent");
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Có lỗi xảy ra");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
          {/* Header */}
          <div className="bg-black px-8 py-8 text-center">
            <Link to="/" className="inline-flex justify-center mb-4">
              <Logo size="md" />
            </Link>
            <h1 className="text-white text-xl font-bold">Quên mật khẩu?</h1>
            <p className="text-gray-400 text-sm mt-1">
              Chúng tôi sẽ giúp bạn lấy lại tài khoản
            </p>
          </div>

          <div className="px-8 py-8">
            {step === "input" ? (
              <>
                {/* Method toggle */}
                <div className="flex bg-gray-100 rounded-xl p-1 mb-6">
                  <button
                    onClick={() => {
                      setMethod("email");
                      setIdentifier("");
                    }}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                      method === "email"
                        ? "bg-white text-black shadow-sm"
                        : "text-gray-400 hover:text-gray-600"
                    }`}
                  >
                    <Mail size={15} /> Email
                  </button>
                  <button
                    onClick={() => {
                      setMethod("phone");
                      setIdentifier("");
                    }}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                      method === "phone"
                        ? "bg-white text-black shadow-sm"
                        : "text-gray-400 hover:text-gray-600"
                    }`}
                  >
                    <Phone size={15} /> Số điện thoại
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      {method === "email" ? "Địa chỉ email" : "Số điện thoại"}
                    </label>
                    <div className="relative">
                      <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
                        {method === "email" ? (
                          <Mail size={16} />
                        ) : (
                          <Phone size={16} />
                        )}
                      </div>
                      <input
                        type={method === "email" ? "email" : "tel"}
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        placeholder={
                          method === "email"
                            ? "email@example.com"
                            : "0912 345 678"
                        }
                        className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-black transition-colors"
                        autoFocus
                      />
                    </div>
                    <p className="text-xs text-gray-400 mt-2">
                      {method === "email"
                        ? "Nhập email đã đăng ký, chúng tôi sẽ gửi link đặt lại mật khẩu."
                        : "Nhập số điện thoại đã đăng ký, chúng tôi sẽ gửi mã OTP 6 số."}
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-black text-white py-3.5 rounded-xl font-bold text-sm hover:bg-gray-800 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <Loader2 size={16} className="animate-spin" /> Đang
                        gửi...
                      </>
                    ) : method === "email" ? (
                      "Gửi link đặt lại"
                    ) : (
                      "Gửi mã OTP"
                    )}
                  </button>
                </form>

                <div className="mt-6 text-center">
                  <Link
                    to="/signin"
                    className="text-sm text-gray-400 hover:text-black flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <ArrowLeft size={14} /> Quay lại đăng nhập
                  </Link>
                </div>
              </>
            ) : (
              /* ── Sent confirmation ── */
              <div className="text-center py-4">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
                  <CheckCircle size={32} className="text-green-600" />
                </div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">
                  {sentType === "email"
                    ? "Kiểm tra email!"
                    : "Kiểm tra tin nhắn!"}
                </h2>
                <p className="text-gray-500 text-sm leading-relaxed mb-6">
                  {sentType === "email" ? (
                    <>
                      Chúng tôi đã gửi link đặt lại mật khẩu đến
                      <br />
                      <span className="font-semibold text-gray-700">
                        {maskedTo}
                      </span>
                    </>
                  ) : (
                    <>
                      Mã OTP đã được gửi đến số
                      <br />
                      <span className="font-semibold text-gray-700">
                        {maskedTo}
                      </span>
                    </>
                  )}
                </p>

                {sentType === "phone" && (
                  <Link
                    to={`/verify-otp?phone=${encodeURIComponent(identifier)}`}
                    className="block w-full bg-black text-white py-3.5 rounded-xl font-bold text-sm hover:bg-gray-800 transition-colors mb-4"
                  >
                    Nhập mã OTP
                  </Link>
                )}

                <div className="space-y-2">
                  <button
                    onClick={() => {
                      setStep("input");
                      setIdentifier("");
                    }}
                    className="text-sm text-gray-400 hover:text-black transition-colors"
                  >
                    Không nhận được? Thử lại
                  </button>
                </div>

                <div className="mt-6 pt-6 border-t">
                  <Link
                    to="/signin"
                    className="text-sm text-gray-400 hover:text-black flex items-center justify-center gap-1.5"
                  >
                    <ArrowLeft size={14} /> Quay lại đăng nhập
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          Chưa có tài khoản?{" "}
          <Link
            to="/signup"
            className="text-gray-600 font-medium hover:text-black"
          >
            Đăng ký ngay
          </Link>
        </p>
      </div>
    </div>
  );
}

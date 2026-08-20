import { RotateCcw, CheckCircle, XCircle, Clock, Phone, Mail } from "lucide-react";

const SECTIONS = [
  {
    icon: CheckCircle,
    color: "text-emerald-600 bg-emerald-50",
    title: "Điều kiện đổi trả",
    items: [
      "Sản phẩm còn nguyên tem, nhãn mác, chưa qua sử dụng",
      "Trong vòng 7 ngày kể từ ngày nhận hàng",
      "Hóa đơn mua hàng hoặc xác nhận đơn hàng",
      "Sản phẩm không bị bẩn, rách hoặc hư hỏng do người dùng",
    ],
  },
  {
    icon: XCircle,
    color: "text-rose-600 bg-rose-50",
    title: "Không áp dụng đổi trả",
    items: [
      "Sản phẩm trong chương trình khuyến mãi / sale sâu trên 50%",
      "Sản phẩm đồ lót, bơi lội vì lý do vệ sinh",
      "Sản phẩm đã qua giặt, ủi hoặc sử dụng",
      "Sản phẩm đặt riêng theo yêu cầu khách hàng",
    ],
  },
];

const PROCESS = [
  { step: "01", title: "Liên hệ MOJI",          desc: "Hotline 1800 XXXX hoặc email support@moji.vn trong 7 ngày nhận hàng" },
  { step: "02", title: "Cung cấp thông tin",     desc: "Mã đơn hàng, lý do đổi trả và ảnh sản phẩm cần đổi"                  },
  { step: "03", title: "Gửi sản phẩm về",        desc: "MOJI sẽ cung cấp địa chỉ và hỗ trợ phí ship (1 lần)" },
  { step: "04", title: "Nhận sản phẩm mới",      desc: "Xử lý trong 3–5 ngày làm việc sau khi nhận hàng đổi" },
];

export default function PolicyPage() {
  return (
    <div className="bg-white">
      {/* Hero */}
      <section className="bg-gray-900 text-white py-20 px-4 text-center">
        <div className="max-w-2xl mx-auto">
          <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-5">
            <RotateCcw size={28} className="text-white" />
          </div>
          <h1 className="text-4xl font-black mb-3">Chính sách đổi trả</h1>
          <p className="text-gray-400">Cập nhật lần cuối: 01/01/2025</p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 py-16 space-y-14">
        {/* Intro */}
        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6 text-blue-800 text-sm leading-relaxed">
          <p className="font-bold text-base mb-2">🛡️ Cam kết của MOJI</p>
          <p>Chúng tôi luôn đặt sự hài lòng của khách hàng lên hàng đầu. Nếu vì bất kỳ lý do gì bạn không hài lòng với sản phẩm, MOJI cam kết hỗ trợ đổi trả nhanh chóng, thuận tiện và miễn phí phí ship một lần.</p>
        </div>

        {/* Conditions */}
        <div className="grid md:grid-cols-2 gap-6">
          {SECTIONS.map((s) => (
            <div key={s.title} className="border border-gray-100 rounded-2xl p-6">
              <div className={`w-10 h-10 rounded-xl ${s.color} flex items-center justify-center mb-4`}>
                <s.icon size={20} />
              </div>
              <h2 className="font-bold text-gray-900 text-lg mb-4">{s.title}</h2>
              <ul className="space-y-3">
                {s.items.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-gray-600">
                    <div className={`w-1.5 h-1.5 rounded-full mt-2 shrink-0 ${s.color.includes("emerald") ? "bg-emerald-400" : "bg-rose-400"}`} />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Process */}
        <div>
          <h2 className="text-2xl font-black text-gray-900 mb-8">Quy trình đổi trả</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {PROCESS.map((p) => (
              <div key={p.step} className="flex gap-4 bg-gray-50 rounded-2xl p-5">
                <span className="text-3xl font-black text-gray-200 shrink-0">{p.step}</span>
                <div>
                  <p className="font-bold text-gray-900 mb-1">{p.title}</p>
                  <p className="text-gray-500 text-sm leading-relaxed">{p.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Refund */}
        <div>
          <h2 className="text-2xl font-black text-gray-900 mb-5">Thời gian hoàn tiền</h2>
          <div className="space-y-3">
            {[
              { method: "Chuyển khoản / VNPay / MoMo", time: "3–5 ngày làm việc",  color: "bg-blue-50 text-blue-700"   },
              { method: "Thẻ tín dụng / Visa",          time: "7–15 ngày làm việc", color: "bg-purple-50 text-purple-700"},
              { method: "Đổi sản phẩm mới",             time: "3–5 ngày làm việc",  color: "bg-green-50 text-green-700"  },
              { method: "Tiền mặt (COD)",               time: "Chuyển khoản lại trong 3 ngày", color: "bg-amber-50 text-amber-700" },
            ].map((r) => (
              <div key={r.method} className="flex items-center justify-between p-4 rounded-xl border border-gray-100">
                <span className="text-sm font-medium text-gray-700">{r.method}</span>
                <span className={`text-xs font-bold px-3 py-1 rounded-full ${r.color}`}>
                  <Clock size={11} className="inline mr-1" />{r.time}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Contact */}
        <div className="bg-gray-900 text-white rounded-2xl p-7">
          <h2 className="font-bold text-xl mb-4">Cần hỗ trợ đổi trả?</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <a href="tel:1800xxxx" className="flex items-center gap-3 bg-white/10 rounded-xl p-4 hover:bg-white/15 transition-colors">
              <Phone size={18} className="text-gray-300" />
              <div>
                <p className="text-xs text-gray-400">Hotline</p>
                <p className="font-semibold">1800 XXXX (Miễn phí)</p>
              </div>
            </a>
            <a href="mailto:support@moji.vn" className="flex items-center gap-3 bg-white/10 rounded-xl p-4 hover:bg-white/15 transition-colors">
              <Mail size={18} className="text-gray-300" />
              <div>
                <p className="text-xs text-gray-400">Email</p>
                <p className="font-semibold">support@moji.vn</p>
              </div>
            </a>
          </div>
          <p className="text-gray-400 text-xs mt-4">Thứ 2 – Chủ nhật: 8:00 – 22:00</p>
        </div>
      </div>
    </div>
  );
}
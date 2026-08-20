import { Shield, Lock, Eye, Database, UserX, Mail } from "lucide-react";

const DATA_TYPES = [
  { label: "Thông tin cá nhân",  items: ["Họ tên, ngày sinh",  "Địa chỉ email", "Số điện thoại",      "Địa chỉ giao hàng"] },
  { label: "Thông tin giao dịch",items: ["Lịch sử đơn hàng",  "Phương thức thanh toán (không lưu thẻ)", "Lịch sử tìm kiếm", "Sản phẩm yêu thích"] },
  { label: "Thông tin kỹ thuật", items: ["Địa chỉ IP",        "Loại trình duyệt", "Hệ điều hành",     "Cookie và dữ liệu phiên"] },
];

const RIGHTS = [
  { icon: Eye,      title: "Quyền truy cập",  desc: "Bạn có quyền yêu cầu bản sao dữ liệu cá nhân mà chúng tôi lưu trữ về bạn."      },
  { icon: Database, title: "Quyền chỉnh sửa", desc: "Bạn có quyền yêu cầu chỉnh sửa thông tin không chính xác hoặc không đầy đủ."    },
  { icon: UserX,    title: "Quyền xóa",       desc: "Bạn có thể yêu cầu xóa dữ liệu cá nhân trong các trường hợp nhất định."         },
  { icon: Lock,     title: "Quyền phản đối",  desc: "Bạn có quyền phản đối việc xử lý dữ liệu cho mục đích tiếp thị trực tiếp."     },
];

export default function PrivacyPage() {
  return (
    <div className="bg-white">
      <section className="bg-gray-900 text-white py-20 px-4 text-center">
        <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-5">
          <Shield size={28} />
        </div>
        <h1 className="text-4xl font-black mb-2">Chính sách bảo mật</h1>
        <p className="text-gray-400 text-sm">Cập nhật lần cuối: 01/01/2025</p>
      </section>

      <div className="max-w-3xl mx-auto px-4 py-16 space-y-12">
        {/* Intro */}
        <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-6 text-emerald-800 text-sm leading-relaxed">
          <p className="font-bold text-base mb-2">🔒 Cam kết bảo mật của MOJI</p>
          <p>MOJI cam kết bảo vệ quyền riêng tư của bạn. Chúng tôi không bao giờ bán, cho thuê hay chia sẻ thông tin cá nhân của bạn với bên thứ ba vì mục đích thương mại mà không có sự đồng ý của bạn.</p>
        </div>

        {/* What we collect */}
        <section>
          <h2 className="text-2xl font-black text-gray-900 mb-5">Dữ liệu chúng tôi thu thập</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {DATA_TYPES.map((d) => (
              <div key={d.label} className="bg-gray-50 rounded-2xl p-5">
                <p className="font-bold text-gray-900 mb-3 text-sm">{d.label}</p>
                <ul className="space-y-2">
                  {d.items.map((item) => (
                    <li key={item} className="text-xs text-gray-500 flex items-center gap-2">
                      <div className="w-1 h-1 rounded-full bg-gray-400 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* How we use */}
        <section>
          <h2 className="text-2xl font-black text-gray-900 mb-5">Mục đích sử dụng dữ liệu</h2>
          <div className="space-y-3">
            {[
              { icon: "📦", title: "Xử lý đơn hàng",          desc: "Xử lý, giao hàng và thông báo trạng thái đơn hàng cho bạn"              },
              { icon: "🎯", title: "Cải thiện trải nghiệm",    desc: "Cá nhân hóa đề xuất sản phẩm và nội dung phù hợp với sở thích của bạn" },
              { icon: "📧", title: "Liên lạc và hỗ trợ",       desc: "Gửi thông báo đơn hàng, phản hồi yêu cầu hỗ trợ và khuyến mãi (nếu bạn đăng ký)"  },
              { icon: "🔐", title: "Bảo mật tài khoản",        desc: "Xác minh danh tính và phát hiện các hoạt động bất thường trên tài khoản"             },
              { icon: "📊", title: "Phân tích và cải thiện",   desc: "Hiểu cách người dùng tương tác để cải thiện sản phẩm và dịch vụ"       },
            ].map((item) => (
              <div key={item.title} className="flex gap-4 p-4 rounded-xl border border-gray-100 hover:border-gray-200 transition-colors">
                <span className="text-2xl">{item.icon}</span>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{item.title}</p>
                  <p className="text-gray-500 text-sm">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Cookie */}
        <section>
          <h2 className="text-2xl font-black text-gray-900 mb-4">Cookie</h2>
          <p className="text-gray-500 text-sm leading-relaxed mb-4">
            MOJI sử dụng cookie để cải thiện trải nghiệm của bạn trên website. Cookie giúp chúng tôi ghi nhớ tùy chọn của bạn, giữ bạn đăng nhập và phân tích cách website được sử dụng.
          </p>
          <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-600">
            Bạn có thể kiểm soát cookie thông qua cài đặt trình duyệt. Tuy nhiên, tắt một số cookie có thể ảnh hưởng đến chức năng của website.
          </div>
        </section>

        {/* Your rights */}
        <section>
          <h2 className="text-2xl font-black text-gray-900 mb-5">Quyền của bạn</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {RIGHTS.map((r) => (
              <div key={r.title} className="flex gap-4 bg-gray-50 rounded-2xl p-5">
                <div className="w-10 h-10 bg-black text-white rounded-xl flex items-center justify-center shrink-0">
                  <r.icon size={18} />
                </div>
                <div>
                  <p className="font-bold text-gray-900 text-sm mb-1">{r.title}</p>
                  <p className="text-gray-500 text-xs leading-relaxed">{r.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Security */}
        <section className="bg-gray-900 text-white rounded-2xl p-7">
          <h2 className="font-black text-xl mb-3">Bảo mật dữ liệu</h2>
          <p className="text-gray-300 text-sm leading-relaxed mb-4">
            Chúng tôi áp dụng các biện pháp bảo mật kỹ thuật và tổ chức phù hợp để bảo vệ dữ liệu cá nhân của bạn, bao gồm mã hóa SSL 256-bit, xác thực hai yếu tố và kiểm tra bảo mật định kỳ.
          </p>
          <div className="flex flex-wrap gap-3 text-xs">
            {["SSL 256-bit", "PCI-DSS Compliant", "Mã hóa dữ liệu", "Backup định kỳ"].map((badge) => (
              <span key={badge} className="bg-white/15 px-3 py-1.5 rounded-full font-medium">
                ✓ {badge}
              </span>
            ))}
          </div>
        </section>

        {/* Contact */}
        <div className="border border-gray-100 rounded-2xl p-6 text-center text-sm">
          <p className="text-gray-500 mb-3">Câu hỏi về chính sách bảo mật? Liên hệ Bộ phận DPO của chúng tôi:</p>
          <a href="mailto:privacy@moji.vn" className="inline-flex items-center gap-2 text-black font-semibold hover:underline">
            <Mail size={14} /> privacy@moji.vn
          </a>
        </div>
      </div>
    </div>
  );
}
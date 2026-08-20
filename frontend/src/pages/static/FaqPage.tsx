import { useState } from "react";
import { ChevronDown, Search } from "lucide-react";

const FAQS = [
  {
    cat: "Đặt hàng",
    items: [
      {
        q: "Làm thế nào để đặt hàng trên MOJI?",
        a: "Bạn có thể đặt hàng trực tiếp trên website moji.vn: chọn sản phẩm → thêm vào giỏ hàng → điền thông tin giao hàng → chọn phương thức thanh toán → xác nhận đơn hàng. Đơn hàng sẽ được xác nhận qua email trong vòng 30 phút.",
      },
      {
        q: "Tôi có thể đặt hàng qua điện thoại không?",
        a: "Có! Bạn có thể gọi đến hotline 1800 XXXX (miễn phí) từ Thứ 2 đến Chủ nhật, 8:00 – 22:00 để được nhân viên tư vấn và hỗ trợ đặt hàng trực tiếp.",
      },
      {
        q: "Đơn hàng đã đặt có thể thay đổi hoặc hủy không?",
        a: "Bạn có thể hủy hoặc thay đổi đơn hàng trong vòng 2 giờ sau khi đặt, khi đơn chưa được xử lý. Liên hệ hotline ngay để được hỗ trợ. Sau khi đơn đã xác nhận và đóng gói, bạn không thể hủy và cần sử dụng chính sách đổi trả.",
      },
    ],
  },
  {
    cat: "Giao hàng",
    items: [
      {
        q: "MOJI giao hàng đến những nơi nào?",
        a: "MOJI giao hàng toàn quốc 63 tỉnh thành thông qua các đối tác vận chuyển uy tín như GHN, GHTK, J&T Express. Với đơn hàng trong nội thành Hà Nội và TP. HCM, thời gian giao hàng là 1–2 ngày. Các tỉnh thành khác: 2–5 ngày làm việc.",
      },
      {
        q: "Phí vận chuyển là bao nhiêu?",
        a: "MOJI miễn phí vận chuyển cho đơn hàng từ 500,000₫ trở lên. Đơn hàng dưới 500,000₫ sẽ có phí ship 30,000₫. Trong các dịp khuyến mãi đặc biệt, MOJI có thể áp dụng free ship toàn bộ đơn hàng.",
      },
      {
        q: "Làm sao để theo dõi đơn hàng?",
        a: "Sau khi đặt hàng thành công, bạn đăng nhập vào tài khoản và vào mục 'Đơn hàng của tôi' để theo dõi trạng thái. Bạn cũng sẽ nhận được email thông báo khi đơn được xác nhận, giao cho đơn vị vận chuyển và khi giao thành công.",
      },
    ],
  },
  {
    cat: "Thanh toán",
    items: [
      {
        q: "MOJI chấp nhận những hình thức thanh toán nào?",
        a: "MOJI chấp nhận: Tiền mặt khi nhận hàng (COD), chuyển khoản ngân hàng / quét QR, ví VNPay, ví MoMo, ví ZaloPay, thẻ Visa/Mastercard. Tất cả giao dịch thanh toán online đều được bảo mật bằng mã hóa SSL 256-bit.",
      },
      {
        q: "Thanh toán trực tuyến có an toàn không?",
        a: "Hoàn toàn an toàn. MOJI sử dụng giao thức bảo mật SSL 256-bit, tuân thủ chuẩn PCI-DSS và không lưu trữ thông tin thẻ tín dụng của khách hàng trên hệ thống.",
      },
      {
        q: "Tôi thanh toán rồi nhưng không nhận được xác nhận đơn hàng?",
        a: "Hãy kiểm tra thư mục Spam/Junk trong email. Nếu sau 30 phút vẫn không nhận được, liên hệ hotline 1800 XXXX hoặc email support@moji.vn để được hỗ trợ ngay.",
      },
    ],
  },
  {
    cat: "Sản phẩm",
    items: [
      {
        q: "Sản phẩm của MOJI có đảm bảo chất lượng không?",
        a: "Tất cả sản phẩm MOJI đều được kiểm tra chất lượng nghiêm ngặt trước khi giao đến tay bạn. Chúng tôi cam kết 100% sản phẩm chính hãng, không bán hàng nhái, hàng giả.",
      },
      {
        q: "Làm thế nào để biết sản phẩm còn hàng không?",
        a: "Trạng thái tồn kho hiển thị trực tiếp trên trang sản phẩm. Nếu hiển thị 'Hết hàng', bạn có thể nhấn nút 'Thông báo khi có hàng' để nhận email khi sản phẩm được nhập thêm.",
      },
      {
        q: "Cách giặt và bảo quản sản phẩm MOJI?",
        a: "Mỗi sản phẩm đều có nhãn hướng dẫn giặt đính kèm. Thông thường: giặt máy ở nhiệt độ ≤30°C, lộn mặt trái, không dùng chất tẩy mạnh, phơi bóng mát và không vắt quá mạnh để giữ form áo.",
      },
    ],
  },
];

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`border rounded-xl overflow-hidden transition-all ${open ? "border-gray-300" : "border-gray-100"}`}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-gray-50 transition-colors"
      >
        <span className="font-semibold text-gray-900 text-sm pr-4">{q}</span>
        <ChevronDown
          size={18}
          className={`text-gray-400 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div className="px-5 pb-5 text-gray-500 text-sm leading-relaxed border-t border-gray-50 pt-4">
          {a}
        </div>
      )}
    </div>
  );
}

export default function FaqPage() {
  const [search, setSearch] = useState("");
  const [activecat, setActiveCat] = useState("Tất cả");

  const cats = ["Tất cả", ...FAQS.map((f) => f.cat)];
  const filtered = FAQS
    .filter((f) => activecat === "Tất cả" || f.cat === activecat)
    .map((f) => ({
      ...f,
      items: f.items.filter(
        (i) =>
          !search ||
          i.q.toLowerCase().includes(search.toLowerCase()) ||
          i.a.toLowerCase().includes(search.toLowerCase())
      ),
    }))
    .filter((f) => f.items.length > 0);

  return (
    <div className="bg-white">
      <section className="bg-gray-900 text-white py-20 px-4 text-center">
        <h1 className="text-4xl font-black mb-5">Câu hỏi thường gặp</h1>
        <div className="relative max-w-md mx-auto">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm kiếm câu hỏi..."
            className="w-full bg-white/10 border border-white/20 rounded-full pl-11 pr-5 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-white transition-colors text-sm"
          />
        </div>
      </section>

      <div className="max-w-3xl mx-auto px-4 py-12">
        {/* Category filter */}
        <div className="flex gap-2 flex-wrap mb-8">
          {cats.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCat(cat)}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                activecat === cat ? "bg-black text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-4xl mb-3">🔍</p>
            <p>Không tìm thấy câu hỏi phù hợp</p>
          </div>
        ) : (
          <div className="space-y-10">
            {filtered.map((section) => (
              <div key={section.cat}>
                <h2 className="text-xl font-black text-gray-900 mb-4 flex items-center gap-2">
                  <span className="w-1 h-5 bg-black rounded-full" />
                  {section.cat}
                </h2>
                <div className="space-y-2">
                  {section.items.map((item) => (
                    <FaqItem key={item.q} q={item.q} a={item.a} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Still need help */}
        <div className="mt-14 bg-gray-50 rounded-2xl p-8 text-center">
          <p className="text-2xl mb-2">🤔</p>
          <h3 className="font-black text-gray-900 text-lg mb-2">Không tìm thấy câu trả lời?</h3>
          <p className="text-gray-500 text-sm mb-5">Đội ngũ hỗ trợ của chúng tôi luôn sẵn sàng giúp bạn.</p>
          <div className="flex gap-3 justify-center flex-wrap">
            <a href="tel:1800xxxx" className="bg-black text-white px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-gray-800 transition-colors">
              📞 Gọi ngay
            </a>
            <a href="mailto:support@moji.vn" className="bg-gray-200 text-gray-700 px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-gray-300 transition-colors">
              ✉️ Gửi email
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
const SECTIONS = [
  {
    title: "1. Điều khoản sử dụng dịch vụ",
    content: `Bằng cách truy cập và sử dụng website moji.vn, bạn đồng ý tuân thủ và bị ràng buộc bởi các điều khoản và điều kiện sử dụng này. Nếu bạn không đồng ý với bất kỳ phần nào của các điều khoản này, vui lòng không sử dụng dịch vụ của chúng tôi.`,
  },
  {
    title: "2. Tài khoản người dùng",
    content: `Khi tạo tài khoản trên MOJI, bạn có trách nhiệm duy trì tính bảo mật của tài khoản và mật khẩu. Bạn đồng ý thông báo ngay cho chúng tôi khi phát hiện bất kỳ hành vi sử dụng trái phép nào đối với tài khoản của mình. MOJI không chịu trách nhiệm về bất kỳ tổn thất nào phát sinh từ việc bạn không bảo mật thông tin đăng nhập.`,
  },
  {
    title: "3. Sản phẩm và giá cả",
    content: `MOJI cố gắng hiển thị chính xác màu sắc và hình ảnh sản phẩm, tuy nhiên không thể đảm bảo màn hình của bạn hiển thị chính xác. Giá sản phẩm có thể thay đổi mà không cần thông báo trước. MOJI có quyền từ chối hoặc hủy bất kỳ đơn hàng nào đã đặt với giá không chính xác do lỗi hệ thống.`,
  },
  {
    title: "4. Quyền sở hữu trí tuệ",
    content: `Toàn bộ nội dung trên website bao gồm text, hình ảnh, logo, thiết kế, và phần mềm đều là tài sản của MOJI và được bảo vệ bởi luật sở hữu trí tuệ. Bạn không được sao chép, phân phối, hay sử dụng bất kỳ nội dung nào mà không có sự đồng ý bằng văn bản từ MOJI.`,
  },
  {
    title: "5. Hành vi bị cấm",
    content: `Người dùng không được phép: sử dụng dịch vụ cho mục đích bất hợp pháp; đăng tải nội dung vi phạm, xúc phạm hoặc có hại; cố gắng truy cập trái phép vào hệ thống; sử dụng bot, script tự động để thu thập dữ liệu; giả mạo danh tính người khác hoặc thông tin liên lạc.`,
  },
  {
    title: "6. Giới hạn trách nhiệm",
    content: `MOJI không chịu trách nhiệm về các thiệt hại gián tiếp, ngẫu nhiên, đặc biệt hoặc do hậu quả phát sinh từ việc sử dụng hoặc không thể sử dụng dịch vụ. Tổng trách nhiệm của MOJI không vượt quá số tiền bạn đã thanh toán trong 12 tháng gần nhất.`,
  },
  {
    title: "7. Thay đổi điều khoản",
    content: `MOJI có quyền cập nhật các điều khoản này bất cứ lúc nào. Chúng tôi sẽ thông báo về những thay đổi quan trọng qua email hoặc thông báo nổi bật trên website. Việc tiếp tục sử dụng dịch vụ sau khi thay đổi có nghĩa là bạn chấp nhận các điều khoản mới.`,
  },
  {
    title: "8. Luật áp dụng",
    content: `Các điều khoản này được điều chỉnh bởi luật pháp Việt Nam. Mọi tranh chấp phát sinh sẽ được giải quyết tại Tòa án nhân dân có thẩm quyền tại Hà Nội, Việt Nam.`,
  },
];

export default function TermsPage() {
  return (
    <div className="bg-white">
      <section className="bg-gray-900 text-white py-20 px-4 text-center">
        <h1 className="text-4xl font-black mb-2">Điều khoản sử dụng</h1>
        <p className="text-gray-400 text-sm">Cập nhật lần cuối: 01/01/2025</p>
      </section>

      <div className="max-w-3xl mx-auto px-4 py-16">
        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5 mb-10 text-blue-800 text-sm">
          Vui lòng đọc kỹ các điều khoản này trước khi sử dụng dịch vụ của MOJI. Bằng cách sử dụng website, bạn đồng ý với tất cả các điều khoản được nêu dưới đây.
        </div>

        <div className="space-y-8">
          {SECTIONS.map((s) => (
            <div key={s.title} className="border-b border-gray-100 pb-8 last:border-0">
              <h2 className="text-lg font-black text-gray-900 mb-3">{s.title}</h2>
              <p className="text-gray-500 text-sm leading-relaxed">{s.content}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 bg-gray-50 rounded-2xl p-6 text-center text-sm text-gray-500">
          Có câu hỏi về điều khoản sử dụng? Liên hệ{" "}
          <a href="mailto:legal@moji.vn" className="text-black font-semibold hover:underline">legal@moji.vn</a>
        </div>
      </div>
    </div>
  );
}
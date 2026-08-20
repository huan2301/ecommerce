import { Link } from "react-router";
import { ArrowRight, Heart, Leaf, Users, Award } from "lucide-react";

const TEAM = [
  { name: "Nguyễn Minh Tuấn", role: "CEO & Co-founder",    avatar: "MT" },
  { name: "Trần Thị Lan",     role: "Creative Director",   avatar: "TL" },
  { name: "Lê Văn Hùng",      role: "Head of Operations",  avatar: "LH" },
  { name: "Phạm Thu Hà",      role: "Marketing Director",  avatar: "PH" },
];

const VALUES = [
  {
    icon: Heart,
    title: "Đam mê thời trang",
    desc: "Chúng tôi tạo ra từng sản phẩm với tình yêu và sự cẩn thận, từ thiết kế đến từng đường khâu.",
    color: "bg-rose-50 text-rose-600",
  },
  {
    icon: Leaf,
    title: "Bền vững & Có trách nhiệm",
    desc: "Cam kết sử dụng vật liệu thân thiện với môi trường và quy trình sản xuất bền vững.",
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    icon: Users,
    title: "Cộng đồng trẻ",
    desc: "Lắng nghe và đồng hành cùng giới trẻ Việt Nam, mang phong cách hiện đại đến gần mọi người.",
    color: "bg-blue-50 text-blue-600",
  },
  {
    icon: Award,
    title: "Chất lượng hàng đầu",
    desc: "Mỗi sản phẩm đều trải qua quy trình kiểm soát chất lượng nghiêm ngặt trước khi đến tay bạn.",
    color: "bg-amber-50 text-amber-600",
  },
];

const MILESTONES = [
  { year: "2020", title: "Thành lập MOJI",            desc: "Ra mắt với 50 sản phẩm đầu tiên tại Hà Nội"   },
  { year: "2021", title: "Mở rộng toàn quốc",         desc: "Khai trương cửa hàng thứ 2 tại TP. Hồ Chí Minh" },
  { year: "2022", title: "10,000 khách hàng",          desc: "Đạt mốc 10,000 khách hàng trung thành"         },
  { year: "2023", title: "Ra mắt website MOJI.VN",    desc: "Mua sắm online tiện lợi mọi lúc mọi nơi"       },
  { year: "2024", title: "Cửa hàng thứ 3 — Đà Nẵng", desc: "Phủ sóng 3 thành phố lớn trên cả nước"         },
  { year: "2025", title: "50,000+ khách hàng",         desc: "Cộng đồng MOJI ngày càng lớn mạnh"            },
];

export default function AboutPage() {
  return (
    <div className="bg-white">
      {/* Hero */}
      <section className="bg-gradient-to-br from-gray-900 to-gray-800 text-white py-24 px-4 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: "radial-gradient(circle at 30% 50%, #f43f5e 0%, transparent 50%), radial-gradient(circle at 70% 50%, #8b5cf6 0%, transparent 50%)" }} />
        <div className="relative max-w-3xl mx-auto">
          <p className="text-rose-400 text-sm font-semibold tracking-widest uppercase mb-3">Về chúng tôi</p>
          <h1 className="text-5xl md:text-6xl font-black mb-5 leading-tight">
            Câu chuyện của MOJI
          </h1>
          <p className="text-gray-300 text-lg leading-relaxed">
            Từ một ý tưởng nhỏ năm 2020, MOJI đã trở thành thương hiệu thời trang trẻ được
            hàng chục nghìn bạn trẻ Việt Nam tin yêu và lựa chọn.
          </p>
        </div>
      </section>

      {/* Story */}
      <section className="max-w-6xl mx-auto px-4 py-20">
        <div className="grid md:grid-cols-2 gap-14 items-center">
          <div>
            <p className="text-rose-500 text-sm font-semibold tracking-widest uppercase mb-3">Câu chuyện bắt đầu</p>
            <h2 className="text-4xl font-black text-gray-900 leading-tight mb-5">
              Thời trang sinh ra từ niềm đam mê
            </h2>
            <div className="space-y-4 text-gray-500 leading-relaxed">
              <p>
                MOJI được thành lập vào năm 2020 bởi nhóm những người trẻ yêu thích thời trang,
                với khát vọng mang đến những thiết kế đẹp, chất lượng cao nhưng vẫn phù hợp với
                túi tiền của giới trẻ Việt Nam.
              </p>
              <p>
                Tên MOJI bắt nguồn từ "Modern" và "Ji" — ý nghĩa là sự hiện đại kết hợp với bản
                sắc văn hóa Á Đông. Chúng tôi tin rằng thời trang không chỉ là quần áo, mà còn
                là ngôn ngữ để bạn thể hiện cá tính và câu chuyện của bản thân.
              </p>
              <p>
                Sau 5 năm hoạt động, MOJI đã phục vụ hơn 50,000 khách hàng trên toàn quốc với
                hệ thống 3 cửa hàng tại Hà Nội, TP. Hồ Chí Minh và Đà Nẵng.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <img src="https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=400&q=80" className="rounded-2xl aspect-square object-cover" alt="" />
            <img src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=400&q=80" className="rounded-2xl aspect-[3/4] object-cover mt-6" alt="" />
            <img src="https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=400&q=80" className="rounded-2xl aspect-[3/4] object-cover -mt-6" alt="" />
            <img src="https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=400&q=80" className="rounded-2xl aspect-square object-cover" alt="" />
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-black text-white py-16 px-4">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { num: "50K+",  label: "Khách hàng"        },
            { num: "500+",  label: "Sản phẩm"          },
            { num: "3",     label: "Cửa hàng"           },
            { num: "5 ★",   label: "Đánh giá trung bình"},
          ].map((s) => (
            <div key={s.label}>
              <p className="text-4xl font-black text-white mb-1">{s.num}</p>
              <p className="text-gray-400 text-sm">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Values */}
      <section className="max-w-6xl mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <p className="text-violet-500 text-sm font-semibold tracking-widest uppercase mb-2">Giá trị cốt lõi</p>
          <h2 className="text-4xl font-black text-gray-900">Những điều chúng tôi tin tưởng</h2>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {VALUES.map((v) => (
            <div key={v.title} className="bg-gray-50 rounded-2xl p-6 hover:shadow-md transition-shadow">
              <div className={`w-12 h-12 ${v.color} rounded-xl flex items-center justify-center mb-4`}>
                <v.icon size={22} />
              </div>
              <h3 className="font-bold text-gray-900 mb-2">{v.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{v.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Timeline */}
      <section className="bg-gray-50 py-20 px-4">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-rose-500 text-sm font-semibold tracking-widest uppercase mb-2">Hành trình</p>
            <h2 className="text-4xl font-black text-gray-900">Những dấu mốc quan trọng</h2>
          </div>
          <div className="relative">
            <div className="absolute left-16 top-0 bottom-0 w-0.5 bg-gray-200" />
            <div className="space-y-8">
              {MILESTONES.map((m, i) => (
                <div key={i} className="flex gap-6 items-start">
                  <div className="w-14 shrink-0 text-right">
                    <span className="text-sm font-bold text-gray-400">{m.year}</span>
                  </div>
                  <div className="relative">
                    <div className="w-4 h-4 rounded-full bg-black border-4 border-white shadow-md absolute -left-7 top-1" />
                  </div>
                  <div className="bg-white rounded-2xl p-4 flex-1 shadow-sm border border-gray-100">
                    <p className="font-bold text-gray-900">{m.title}</p>
                    <p className="text-gray-500 text-sm mt-0.5">{m.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="max-w-6xl mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <p className="text-emerald-500 text-sm font-semibold tracking-widest uppercase mb-2">Đội ngũ</p>
          <h2 className="text-4xl font-black text-gray-900">Con người đứng sau MOJI</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {TEAM.map((t) => (
            <div key={t.name} className="text-center group">
              <div className="w-20 h-20 bg-gradient-to-br from-gray-800 to-gray-600 rounded-2xl flex items-center justify-center text-white font-black text-xl mx-auto mb-3 group-hover:scale-105 transition-transform">
                {t.avatar}
              </div>
              <p className="font-bold text-gray-900 text-sm">{t.name}</p>
              <p className="text-gray-400 text-xs mt-0.5">{t.role}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-br from-violet-600 to-purple-700 text-white py-16 px-4 text-center">
        <h2 className="text-3xl font-black mb-3">Hãy là một phần của MOJI</h2>
        <p className="text-white/70 mb-7">Khám phá bộ sưu tập mới nhất và tham gia cộng đồng MOJI ngay hôm nay</p>
        <Link to="/products" className="inline-flex items-center gap-2 bg-white text-purple-700 px-8 py-3.5 rounded-full font-bold hover:bg-purple-50 transition-colors">
          Khám phá ngay <ArrowRight size={16} />
        </Link>
      </section>
    </div>
  );
}
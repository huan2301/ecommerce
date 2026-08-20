import { useState } from "react";

type Gender = "nam" | "nu";

const SIZE_DATA: Record<Gender, {
  headers: string[];
  rows: { size: string; [key: string]: string }[];
}> = {
  nam: {
    headers: ["Size", "Chiều cao (cm)", "Cân nặng (kg)", "Ngực (cm)", "Eo (cm)", "Hông (cm)"],
    rows: [
      { size: "S",   height: "158–165", weight: "50–58",  chest: "84–88",  waist: "70–74",  hip: "88–92"  },
      { size: "M",   height: "165–170", weight: "58–65",  chest: "88–92",  waist: "74–78",  hip: "92–96"  },
      { size: "L",   height: "170–175", weight: "65–72",  chest: "92–96",  waist: "78–82",  hip: "96–100" },
      { size: "XL",  height: "175–180", weight: "72–80",  chest: "96–100", waist: "82–86",  hip: "100–104"},
      { size: "XXL", height: "180–185", weight: "80–90",  chest: "100–106",waist: "86–92",  hip: "104–110"},
    ],
  },
  nu: {
    headers: ["Size", "Chiều cao (cm)", "Cân nặng (kg)", "Ngực (cm)", "Eo (cm)", "Hông (cm)"],
    rows: [
      { size: "XS",  height: "150–155", weight: "40–47",  chest: "76–80",  waist: "60–64",  hip: "82–86"  },
      { size: "S",   height: "155–160", weight: "47–53",  chest: "80–84",  waist: "64–68",  hip: "86–90"  },
      { size: "M",   height: "160–165", weight: "53–58",  chest: "84–88",  waist: "68–72",  hip: "90–94"  },
      { size: "L",   height: "165–170", weight: "58–65",  chest: "88–94",  waist: "72–78",  hip: "94–100" },
      { size: "XL",  height: "170–175", weight: "65–72",  chest: "94–100", waist: "78–84",  hip: "100–106"},
    ],
  },
};

const TIPS = [
  { title: "Đo vòng ngực",  desc: "Đo vòng tròn phần đầy đặn nhất của ngực, giữ thước ngang và không quá chật.", icon: "📏" },
  { title: "Đo vòng eo",    desc: "Đo phần thắt eo tự nhiên, thường là vị trí hẹp nhất của thân người.",         icon: "📐" },
  { title: "Đo vòng hông",  desc: "Đo vòng tròn phần đầy đặn nhất của hông, giữ thước song song với mặt đất.",   icon: "📏" },
  { title: "Chọn size đúng","desc": "Nếu số đo của bạn nằm giữa hai size, hãy chọn size lớn hơn để thoải mái hơn.",icon:"✅"},
];

export default function SizeGuidePage() {
  const [gender, setGender] = useState<Gender>("nam");
  const { headers, rows } = SIZE_DATA[gender];

  return (
    <div className="bg-white">
      <section className="bg-gray-900 text-white py-20 px-4 text-center">
        <h1 className="text-4xl font-black mb-3">Hướng dẫn chọn size</h1>
        <p className="text-gray-400">Tìm size phù hợp nhất với vóc dáng của bạn</p>
      </section>

      <div className="max-w-4xl mx-auto px-4 py-16">
        {/* Gender toggle */}
        <div className="flex bg-gray-100 rounded-xl p-1 max-w-xs mb-10">
          {(["nam", "nu"] as const).map((g) => (
            <button
              key={g}
              onClick={() => setGender(g)}
              className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all ${
                gender === g ? "bg-white text-black shadow-sm" : "text-gray-400 hover:text-gray-600"
              }`}
            >
              {g === "nam" ? "Nam" : "Nữ"}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-2xl border border-gray-100 mb-14">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-900 text-white">
                {headers.map((h) => (
                  <th key={h} className="px-5 py-4 text-left font-semibold whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {rows.map((row, i) => (
                <tr key={row.size} className={`${i % 2 === 0 ? "bg-white" : "bg-gray-50"} hover:bg-blue-50 transition-colors`}>
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center justify-center w-10 h-10 bg-black text-white text-sm font-black rounded-xl">
                      {row.size}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-gray-600">{row.height}</td>
                  <td className="px-5 py-4 text-gray-600">{row.weight}</td>
                  <td className="px-5 py-4 text-gray-600">{row.chest}</td>
                  <td className="px-5 py-4 text-gray-600">{row.waist}</td>
                  <td className="px-5 py-4 text-gray-600">{row.hip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* How to measure */}
        <h2 className="text-2xl font-black text-gray-900 mb-7">Cách đo số đo</h2>
        <div className="grid md:grid-cols-2 gap-4 mb-14">
          {TIPS.map((t) => (
            <div key={t.title} className="bg-gray-50 rounded-2xl p-5 flex gap-4">
              <span className="text-3xl shrink-0">{t.icon}</span>
              <div>
                <p className="font-bold text-gray-900 mb-1">{t.title}</p>
                <p className="text-gray-500 text-sm leading-relaxed">{t.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Note */}
        <div className="bg-amber-50 border border-amber-100 rounded-2xl p-5 text-amber-800 text-sm">
          <p className="font-bold mb-2">⚠️ Lưu ý</p>
          <ul className="space-y-1.5 text-amber-700">
            <li>• Bảng size có thể thay đổi tùy theo từng loại sản phẩm cụ thể</li>
            <li>• Số liệu đo được tính theo đơn vị centimét (cm)</li>
            <li>• Nếu cần tư vấn thêm, hãy liên hệ hotline 1800 XXXX</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
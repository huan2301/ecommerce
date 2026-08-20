export default function Logo({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const s = { sm: 28, md: 36, lg: 48 }[size];
  const t = { sm: "text-lg", md: "text-2xl", lg: "text-3xl" }[size];

  return (
    <div className="flex items-center gap-2 select-none">
      <svg width={s} height={s} viewBox="0 0 36 36" fill="none">
        <rect width="36" height="36" rx="10" fill="black" />
        <text x="18" y="25" textAnchor="middle" fill="white"
          fontFamily="system-ui, sans-serif" fontWeight="800" fontSize="20">
          M
        </text>
        <circle cx="28" cy="10" r="4" fill="#f43f5e" />
      </svg>
      <span className={`${t} font-extrabold tracking-tight text-black`}>
        MOJI
      </span>
    </div>
  );
}
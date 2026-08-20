import { useState } from "react";
import { useAuthStore } from "@/stores/useAuthStore";
import { Camera, User, Mail, Phone, Lock } from "lucide-react";
import api from "@/lib/axios";
import { toast } from "sonner";

type InfoForm = {
  displayName: string;
  phone: string;
  bio: string;
};

type InfoField = keyof InfoForm;

export default function ProfilePage() {
  const { user, fetchMe } = useAuthStore();
  const [form, setForm] = useState({
    displayName: user?.displayName || "",
    phone: user?.phone || "",
    bio: user?.bio || "",
  });
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<"info" | "password">("info");
  const [pw, setPw] = useState({ current: "", new: "", confirm: "" });

  if (!user) return null;

  const handleSaveInfo = async () => {
    setSaving(true);
    try {
      await api.put("/users/me/update", form);
      await fetchMe();
      toast.success("Đã cập nhật thông tin");
    } catch {
      toast.error("Có lỗi xảy ra");
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (pw.new !== pw.confirm) {
      toast.error("Mật khẩu xác nhận không khớp");
      return;
    }
    if (pw.new.length < 6) {
      toast.error("Mật khẩu mới cần ít nhất 6 ký tự");
      return;
    }
    setSaving(true);
    try {
      await api.put("/users/me/password", {
        currentPassword: pw.current,
        newPassword: pw.new,
      });
      toast.success("Đã đổi mật khẩu thành công");
      setPw({ current: "", new: "", confirm: "" });
    } catch (e) {
      toast.error(
        (e as { response?: { data?: { message?: string } } }).response?.data
          ?.message || "Đổi mật khẩu thất bại",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Avatar section */}
      <div className="flex items-center gap-5 mb-8 p-6 bg-gray-50 rounded-2xl">
        <div className="relative">
          {user.avatarUrl ? (
            <img
              src={user.avatarUrl}
              className="w-20 h-20 rounded-full object-cover"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-black text-white flex items-center justify-center text-2xl font-bold">
              {user.displayName[0].toUpperCase()}
            </div>
          )}
          <button className="absolute bottom-0 right-0 bg-white border border-gray-200 rounded-full p-1.5 hover:bg-gray-50">
            <Camera size={12} />
          </button>
        </div>
        <div>
          <p className="font-bold text-lg">{user.displayName}</p>
          <p className="text-sm text-gray-500">{user.email}</p>
          {user.admin && (
            <span className="bg-black text-white text-xs px-2 py-0.5 rounded-full mt-1 inline-block">
              Admin
            </span>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b mb-6">
        {[
          {
            id: "info" as const,
            label: "Thông tin cá nhân",
            icon: <User size={14} />,
          },
          {
            id: "password" as const,
            label: "Đổi mật khẩu",
            icon: <Lock size={14} />,
          },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-all ${tab === t.id ? "border-black text-black" : "border-transparent text-gray-400 hover:text-black"}`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {tab === "info" ? (
        <div className="space-y-4">
          {[
            {
              name: "displayName",
              label: "Họ và tên",
              icon: <User size={14} />,
            },
            {
              name: "phone",
              label: "Số điện thoại",
              icon: <Phone size={14} />,
            },
            { name: "bio", label: "Giới thiệu", icon: <Mail size={14} /> },
          ].map((f) => (
            <div key={f.name}>
              <label className="flex items-center gap-1.5 text-xs font-medium text-gray-500 mb-1">
                {f.icon} {f.label}
              </label>
              {f.name === "bio" ? (
                <textarea
                  value={form[f.name as InfoField]}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, [f.name]: e.target.value }))
                  }
                  rows={3}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-black resize-none"
                />
              ) : (
                <input
                  value={form[f.name as InfoField]}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, [f.name]: e.target.value }))
                  }
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-black"
                />
              )}
            </div>
          ))}
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">
              Email
            </label>
            <input
              value={user.email}
              disabled
              className="w-full border border-gray-100 bg-gray-50 rounded-xl px-3 py-2.5 text-sm text-gray-400"
            />
          </div>
          <button
            onClick={handleSaveInfo}
            disabled={saving}
            className="w-full bg-black text-white py-3 rounded-xl font-semibold hover:bg-gray-800 disabled:opacity-50 transition-colors"
          >
            {saving ? "Đang lưu..." : "Lưu thay đổi"}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {[
            { key: "current", label: "Mật khẩu hiện tại" },
            { key: "new", label: "Mật khẩu mới" },
            { key: "confirm", label: "Xác nhận mật khẩu mới" },
          ].map((f) => (
            <div key={f.key}>
              <label className="text-xs font-medium text-gray-500 mb-1 block">
                {f.label}
              </label>
              <input
                type="password"
                value={(pw as unknown as Record<string, string>)[f.key]}
                onChange={(e) =>
                  setPw((p) => ({ ...p, [f.key]: e.target.value }))
                }
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-black"
              />
            </div>
          ))}
          <button
            onClick={handleChangePassword}
            disabled={saving}
            className="w-full bg-black text-white py-3 rounded-xl font-semibold hover:bg-gray-800 disabled:opacity-50 transition-colors"
          >
            {saving ? "Đang xử lý..." : "Đổi mật khẩu"}
          </button>
        </div>
      )}
    </div>
  );
}

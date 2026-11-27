"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { UserPlus } from "lucide-react";

interface UserRow {
  id: number;
  name: string;
  email: string;
  lineUserId: string | null;
  avatarUrl: string | null;
  role: "OWNER" | "VET" | "ADMIN";
  licenseNo: string | null;
  isActive: boolean;
  petCount: number;
  createdAt: string;
}

export default function BackofficeUsersClient({
  users,
  currentAdminId,
}: {
  users: UserRow[];
  currentAdminId: number;
}) {
  const router = useRouter();
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"OWNER" | "VET" | "ADMIN">("VET");
  const [licenseNo, setLicenseNo] = useState("");
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/backoffice/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role, licenseNo }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "สร้างบัญชีไม่สำเร็จ");
        return;
      }
      setShowCreate(false);
      setName("");
      setEmail("");
      setPassword("");
      setLicenseNo("");
      router.refresh();
    } catch {
      setError("เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRoleChange(userId: number, nextRole: string) {
    setActionError("");
    setBusyId(userId);
    try {
      const res = await fetch(`/api/backoffice/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: nextRole }),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || "ไม่สามารถเปลี่ยน Role ได้");
        return;
      }
      router.refresh();
    } catch {
      setActionError("เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ");
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleActive(userId: number, currentActive: boolean) {
    setActionError("");
    setBusyId(userId);
    try {
      const res = await fetch(`/api/backoffice/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !currentActive }),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || "ไม่สามารถเปลี่ยนสถานะได้");
        return;
      }
      router.refresh();
    } catch {
      setActionError("เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[12px] font-medium text-[#787065]">
            โมดูลเฉพาะผู้ดูแลระบบสูงสุด (Admin-only RBAC)
          </p>
          <h1 className="mt-1 text-[22px] font-semibold tracking-tight text-[#1f1b16]">
            จัดการบัญชีผู้ใช้งานและกำหนดสิทธิ์บทบาท
          </h1>
          <p className="mt-1 text-[13px] text-[#575047]">
            สัตวแพทย์และเจ้าของสัตว์เลี้ยงถูกบล็อกการเข้าถึงหน้านี้ด้วย Server RBAC Guard (HTTP 403)
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate(!showCreate)}
          className="inline-flex h-9 items-center gap-2 rounded-[8px] bg-[#0f766e] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#115e59]"
        >
          <UserPlus className="h-4 w-4" strokeWidth={1.5} />
          สร้างบัญชีเจ้าหน้าที่หรือสัตวแพทย์ใหม่
        </button>
      </div>

      {showCreate && (
        <form
          onSubmit={handleCreateUser}
          className="space-y-4 rounded-[14px] border border-[#1f1b16]/10 bg-white p-6"
        >
          <h3 className="text-[15px] font-semibold text-[#1f1b16]">
            สร้างบัญชีผู้ใช้ใหม่และกำหนดสิทธิ์ Role
          </h3>
          {error && (
            <div className="rounded-[8px] bg-[#b91c1c]/10 px-3 py-2 text-[12px] font-medium text-[#b91c1c]">
              {error}
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-4">
            <input
              type="text"
              required
              placeholder="ชื่อ - นามสกุล"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-9 rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-[13px] text-[#1f1b16] focus:border-[#0f766e] focus:bg-white focus:outline-none"
            />
            <input
              type="text"
              required
              placeholder="ชื่อผู้ใช้ หรือ อีเมล"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-9 rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-[13px] text-[#1f1b16] focus:border-[#0f766e] focus:bg-white focus:outline-none"
            />
            <input
              type="password"
              required
              minLength={4}
              placeholder="รหัสผ่าน (อย่างน้อย 4 ตัว)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-9 rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-[13px] text-[#1f1b16] focus:border-[#0f766e] focus:bg-white focus:outline-none"
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as "OWNER" | "VET" | "ADMIN")}
              className="h-9 rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-[13px] font-medium text-[#1f1b16]"
            >
              <option value="VET">สัตวแพทย์ (VET)</option>
              <option value="ADMIN">ผู้ดูแลระบบ (ADMIN)</option>
              <option value="OWNER">เจ้าของสัตว์เลี้ยง (OWNER)</option>
            </select>
          </div>
          {role === "VET" && (
            <input
              type="text"
              placeholder="เลขใบอนุญาตประกอบวิชาชีพการสัตวแพทย์ เช่น ว.สพ. 19901"
              value={licenseNo}
              onChange={(e) => setLicenseNo(e.target.value)}
              className="h-9 w-full rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-[13px] text-[#1f1b16]"
            />
          )}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="h-9 rounded-[8px] border border-[#1f1b16]/15 px-4 text-[13px] font-medium text-[#575047]"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="h-9 rounded-[8px] bg-[#0f766e] px-5 text-[13px] font-medium text-white hover:bg-[#115e59] disabled:opacity-50"
            >
              {submitting ? "กำลังสร้างบัญชี..." : "สร้างบัญชีผู้ใช้"}
            </button>
          </div>
        </form>
      )}

      {actionError && (
        <div className="rounded-[10px] border border-[#b91c1c]/20 bg-[#b91c1c]/8 px-4 py-2.5 text-[12px] font-medium text-[#b91c1c]">
          {actionError}
        </div>
      )}

      <div className="overflow-hidden rounded-[14px] border border-[#1f1b16]/10 bg-white">
        <table className="w-full text-left text-[13px]">
          <thead>
            <tr className="border-b border-[#1f1b16]/10 bg-[#efeae1] text-[12px] font-medium text-[#575047]">
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">ชื่อผู้ใช้งาน / บัญชี</th>
              <th className="px-4 py-3">โซนระบบ</th>
              <th className="px-4 py-3">กำหนดบทบาท (RBAC Role)</th>
              <th className="px-4 py-3">ข้อมูลเพิ่มเติม</th>
              <th className="px-4 py-3">สถานะบัญชี</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1f1b16]/8">
            {users.map((u) => {
              const isSelf = u.id === currentAdminId;
              return (
                <tr key={u.id} className="transition-colors hover:bg-[#f7f5f0]/70">
                  <td className="tabular-nums px-4 py-3.5 font-mono text-[12px] text-[#787065]">
                    #{u.id}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2.5">
                      {u.avatarUrl && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={u.avatarUrl}
                          alt={u.name}
                          className="h-8 w-8 shrink-0 rounded-full border border-[#1f1b16]/10 object-cover"
                        />
                      )}
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5 font-medium text-[#1f1b16]">
                          <span>{u.name}</span>
                          {u.lineUserId && (
                            <span className="rounded bg-[#06C755]/12 px-1.5 py-0.5 text-[11px] font-medium text-[#059b42]">
                              LINE Login
                            </span>
                          )}
                          {isSelf && (
                            <span className="text-[12px] font-normal text-[#0f766e]">
                              (บัญชีปัจจุบัน)
                            </span>
                          )}
                        </div>
                        <div className="font-mono text-[12px] text-[#787065]">
                          {u.lineUserId ? `LINE ID: ${u.lineUserId}` : u.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex rounded-[6px] px-2.5 py-0.5 text-[12px] font-medium ${
                        u.role === "OWNER"
                          ? "bg-[#efeae1] text-[#575047]"
                          : "border border-[#0f766e]/20 bg-[#0f766e]/8 text-[#0f766e]"
                      }`}
                    >
                      {u.role === "OWNER" ? "หน้าบ้าน" : "หลังบ้าน"}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <select
                      disabled={isSelf || busyId === u.id}
                      value={u.role}
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      className="h-8 rounded-[8px] border border-[#1f1b16]/15 bg-white px-2.5 text-[12px] font-medium text-[#1f1b16] disabled:opacity-60"
                    >
                      <option value="OWNER">Pet Owner (OWNER)</option>
                      <option value="VET">Veterinarian (VET)</option>
                      <option value="ADMIN">System Admin (ADMIN)</option>
                    </select>
                  </td>
                  <td className="tabular-nums px-4 py-3.5 text-[12px] text-[#575047]">
                    {u.role === "VET"
                      ? u.licenseNo
                        ? `ใบอนุญาต ${u.licenseNo}`
                        : "ยังไม่ระบุเลขใบอนุญาต"
                      : u.role === "OWNER"
                      ? `สัตว์เลี้ยง ${u.petCount} ตัว`
                      : "ดูแลระบบหลัก"}
                  </td>
                  <td className="px-4 py-3.5">
                    <button
                      type="button"
                      disabled={isSelf || busyId === u.id}
                      onClick={() => handleToggleActive(u.id, u.isActive)}
                      className={`inline-flex items-center gap-2 rounded-[6px] px-2.5 py-1 text-[12px] font-medium transition-colors disabled:opacity-50 ${
                        u.isActive
                          ? "bg-[#15803d]/10 text-[#15803d] hover:bg-[#b91c1c]/10 hover:text-[#b91c1c]"
                          : "bg-[#b91c1c]/10 text-[#b91c1c] hover:bg-[#15803d]/10 hover:text-[#15803d]"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          u.isActive ? "bg-[#15803d]" : "bg-[#b91c1c]"
                        }`}
                      />
                      {u.isActive ? "ใช้งานปกติ" : "ระงับชั่วคราว"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Camera,
  Cat,
  Check,
  Dog,
  Phone,
  Save,
  Trash2,
} from "lucide-react";
import BcsScaleBar from "@/components/BcsScaleBar";
import {
  ALLERGEN_LABEL_MAP,
  ALLERGEN_OPTIONS,
  CONDITION_OPTIONS,
} from "@/lib/constants";
import { compressImageToDataUrl } from "@/lib/imageUtils";
import { EnrichedPetProfile } from "@/types/petWorkspace";

export default function PetInfoPanel({
  pet,
  onPetDeleted,
}: {
  pet: EnrichedPetProfile;
  onPetDeleted?: () => void;
}) {
  const router = useRouter();

  const [name, setName] = useState(pet.name);
  const [gender, setGender] = useState(pet.gender);
  const [birthDate, setBirthDate] = useState(pet.birthDate);
  const [isNeutered, setIsNeutered] = useState(pet.isNeutered);
  const [activityLevel, setActivityLevel] = useState<"LOW" | "MODERATE" | "HIGH">(
    pet.activityLevel
  );
  const [weightKg, setWeightKg] = useState(pet.weightKg);
  const [bcsScore, setBcsScore] = useState(pet.bcsScore);
  const [mealsPerDay, setMealsPerDay] = useState(pet.mealsPerDay);
  const [monthlyBudgetThb, setMonthlyBudgetThb] = useState(pet.monthlyBudgetThb);
  const [microchipNo, setMicrochipNo] = useState(pet.microchipNo || "");
  const [coatColor, setCoatColor] = useState(pet.coatColor || "");
  const [bloodType, setBloodType] = useState(pet.bloodType || "");
  const [primaryClinic, setPrimaryClinic] = useState(pet.primaryClinic || "");
  const [clinicPhone, setClinicPhone] = useState(pet.clinicPhone || "");
  const [allergies, setAllergies] = useState<string[]>(pet.allergies);
  const [chronicConditions, setChronicConditions] = useState<string[]>(
    pet.chronicConditions
  );
  const [notes, setNotes] = useState(pet.notes || "");

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [error, setError] = useState("");

  // Sync local form state when user switches to a different pet in the sidebar
  useEffect(() => {
    setName(pet.name);
    setGender(pet.gender);
    setBirthDate(pet.birthDate);
    setIsNeutered(pet.isNeutered);
    setActivityLevel(pet.activityLevel);
    setWeightKg(pet.weightKg);
    setBcsScore(pet.bcsScore);
    setMealsPerDay(pet.mealsPerDay);
    setMonthlyBudgetThb(pet.monthlyBudgetThb);
    setMicrochipNo(pet.microchipNo || "");
    setCoatColor(pet.coatColor || "");
    setBloodType(pet.bloodType || "");
    setPrimaryClinic(pet.primaryClinic || "");
    setClinicPhone(pet.clinicPhone || "");
    setAllergies(pet.allergies);
    setChronicConditions(pet.chronicConditions);
    setNotes(pet.notes || "");
    setSaveMessage("");
    setError("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pet.id]);

  function toggleListItem(
    list: string[],
    val: string,
    setter: (next: string[]) => void
  ) {
    if (list.includes(val)) setter(list.filter((x) => x !== val));
    else setter([...list, val]);
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    setError("");
    try {
      const dataUrl = await compressImageToDataUrl(file, 560, 0.82);
      const res = await fetch(`/api/pets/${pet.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "UPDATE_PHOTO", photoDataUrl: dataUrl }),
      });
      if (!res.ok) {
        setError("ไม่สามารถอัปโหลดรูปโปรไฟล์ได้");
      } else {
        setSaveMessage("อัปเดตรูปภาพประจำตัวเรียบร้อยแล้ว");
        router.refresh();
      }
    } catch {
      setError("รูปภาพมีขนาดไม่รองรับ");
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function handleRemovePhoto() {
    setUploadingPhoto(true);
    setError("");
    try {
      const res = await fetch(`/api/pets/${pet.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "UPDATE_PHOTO", photoDataUrl: null }),
      });
      if (!res.ok) {
        setError("ไม่สามารถลบรูปโปรไฟล์ได้");
      } else {
        setSaveMessage("ลบรูปภาพประจำตัวเรียบร้อยแล้ว");
        router.refresh();
      }
    } catch {
      setError("เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ");
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function handleDeletePet() {
    if (
      !confirm(
        `ยืนยันการลบโปรไฟล์ "${pet.name}" พร้อมประวัติวัคซีน น้ำหนัก และเคสตรวจทั้งหมด? การลบไม่สามารถกู้คืนได้`
      )
    ) {
      return;
    }
    setDeleting(true);
    setError("");
    try {
      const res = await fetch(`/api/pets/${pet.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "ไม่สามารถลบโปรไฟล์สัตว์เลี้ยงได้");
        return;
      }
      if (onPetDeleted) {
        onPetDeleted();
      } else {
        router.refresh();
      }
    } catch {
      setError("เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ");
    } finally {
      setDeleting(false);
    }
  }

  async function handleSaveInfo(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaveMessage("");
    setError("");

    try {
      const res = await fetch(`/api/pets/${pet.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          gender,
          birthDate,
          isNeutered,
          activityLevel,
          weightKg,
          bcsScore,
          mealsPerDay,
          monthlyBudgetThb,
          microchipNo,
          coatColor,
          bloodType,
          primaryClinic,
          clinicPhone,
          allergies,
          chronicConditions,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "บันทึกข้อมูลไม่สำเร็จ");
      } else {
        setSaveMessage("บันทึกบัตรประจำตัวเวชระเบียนเรียบร้อยแล้ว");
        router.refresh();
      }
    } catch {
      setError("เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-12">
      {/* Left Column: Clinical Pet Identity Card + Breed Genetic Risks */}
      <div className="space-y-6 lg:col-span-5">
        <div className="rounded-[14px] border border-[#1f1b16]/10 bg-white p-6">
          <div className="flex items-start justify-between gap-4 border-b border-[#1f1b16]/8 pb-5">
            <div className="flex items-center gap-4">
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-[12px] border border-[#1f1b16]/10 bg-[#efeae1]">
                {pet.photoDataUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={pet.photoDataUrl}
                    alt={pet.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[#575047]">
                    {pet.species === "DOG" ? (
                      <Dog className="h-9 w-9" strokeWidth={1.5} />
                    ) : (
                      <Cat className="h-9 w-9" strokeWidth={1.5} />
                    )}
                  </div>
                )}
              </div>

              <div>
                <p className="text-[11px] font-medium text-[#787065]">บัตรประจำตัวสัตว์เลี้ยง</p>
                <h2 className="mt-0.5 text-[18px] font-semibold text-[#1f1b16]">
                  {pet.name}
                </h2>
                <p className="mt-0.5 text-[13px] text-[#575047]">
                  {pet.breed.nameTh} ({pet.breed.nameEn})
                </p>

                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-[12px] font-medium text-[#1f1b16] transition-colors hover:bg-[#efeae1]">
                    <Camera className="h-3.5 w-3.5 text-[#0f766e]" strokeWidth={1.5} />
                    <span>{uploadingPhoto ? "กำลังอัปโหลด..." : "อัปโหลดรูปน้อง"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingPhoto}
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                  {pet.photoDataUrl && (
                    <button
                      type="button"
                      onClick={handleRemovePhoto}
                      className="inline-flex h-8 items-center gap-1 rounded-[8px] px-2 text-[12px] text-[#787065] transition-colors hover:text-[#b91c1c]"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>ลบรูป</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3.5 text-[13px]">
            <div>
              <dt className="text-[11px] text-[#787065]">หมายเลขไมโครชิป</dt>
              <dd className="tabular-nums mt-0.5 font-mono text-[12px] font-medium text-[#1f1b16]">
                {pet.microchipNo || "ยังไม่ระบุ"}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-[#787065]">วันเกิดและอายุ</dt>
              <dd className="tabular-nums mt-0.5 font-medium text-[#1f1b16]">
                {pet.birthDate} ({pet.nutrition.ageText})
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-[#787065]">เพศและสถานะทำหมัน</dt>
              <dd className="mt-0.5 font-medium text-[#1f1b16]">
                {pet.gender === "FEMALE" ? "เพศเมีย" : "เพศผู้"} ·{" "}
                {pet.isNeutered ? "ทำหมันแล้ว" : "ยังไม่ทำหมัน"}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-[#787065]">กรุ๊ปเลือด</dt>
              <dd className="mt-0.5 font-medium text-[#1f1b16]">
                {pet.bloodType || "ยังไม่ระบุ"}
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="text-[11px] text-[#787065]">สีขนและลักษณะประจำตัว</dt>
              <dd className="mt-0.5 font-medium text-[#1f1b16]">
                {pet.coatColor || "ยังไม่ระบุ"}
              </dd>
            </div>
          </dl>

          <div className="mt-5 rounded-[10px] border border-[#1f1b16]/10 bg-[#f7f5f0] p-4">
            <div className="text-[11px] text-[#787065]">สถานพยาบาลประจำและเบอร์ฉุกเฉิน</div>
            <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[13px] font-medium text-[#1f1b16]">
                {pet.primaryClinic || "ยังไม่ได้ระบุคลินิกประจำ"}
              </span>
              {pet.clinicPhone && (
                <span className="tabular-nums inline-flex items-center gap-1.5 text-[12px] font-medium text-[#0f766e]">
                  <Phone className="h-3.5 w-3.5" strokeWidth={1.5} />
                  {pet.clinicPhone}
                </span>
              )}
            </div>
          </div>

          <div className="mt-5 border-t border-[#1f1b16]/8 pt-4">
            <BcsScaleBar score={pet.bcsScore} compact />
          </div>

          {pet.allergies.length > 0 && (
            <div className="mt-4 rounded-[10px] border border-[#b91c1c]/20 bg-[#b91c1c]/5 p-3.5 text-[12px]">
              <div className="flex items-center gap-2 font-medium text-[#b91c1c]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#b91c1c]" />
                <span>รายการแพ้อาหารที่ต้องงดเด็ดขาด</span>
              </div>
              <p className="mt-1 text-[#1f1b16]">
                {pet.allergies.map((a) => ALLERGEN_LABEL_MAP[a] || a).join(" · ")}
              </p>
            </div>
          )}
        </div>

        {/* Breed Genetic Risk Summary */}
        <div className="rounded-[14px] border border-[#1f1b16]/10 bg-white p-6">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-[15px] font-semibold text-[#1f1b16]">
              โรคเสี่ยงทางพันธุกรรมประจำสายพันธุ์ {pet.breed.nameTh}
            </h3>
            <span className="tabular-nums text-[12px] text-[#787065]">
              อายุขัยเฉลี่ย {pet.breed.lifespanYears}
            </span>
          </div>

          <div className="mt-4 space-y-2.5">
            {pet.geneticRisks.map((r, idx) => (
              <div
                key={idx}
                className="rounded-[10px] border border-[#1f1b16]/8 bg-[#f7f5f0] p-3.5 text-[12px]"
              >
                <div className="flex items-center justify-between gap-2 font-medium text-[#1f1b16]">
                  <span className="inline-flex items-center gap-1.5">
                    <AlertTriangle
                      className="h-3.5 w-3.5 text-[#b45309]"
                      strokeWidth={1.5}
                    />
                    {r.name}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 text-[11px] ${
                      r.severity === "HIGH" ? "text-[#b91c1c]" : "text-[#b45309]"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        r.severity === "HIGH" ? "bg-[#b91c1c]" : "bg-[#b45309]"
                      }`}
                    />
                    {r.severity === "HIGH" ? "เฝ้าระวังสูง" : "เฝ้าระวังปานกลาง"}
                  </span>
                </div>
                <p className="mt-1 text-[#575047]">อาการสังเกต: {r.symptoms}</p>
                <p className="mt-0.5 text-[#0f766e]">แนวทางป้องกัน: {r.prevention}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Column: Inline Clinical Profile Editor */}
      <form
        onSubmit={handleSaveInfo}
        className="space-y-5 rounded-[14px] border border-[#1f1b16]/10 bg-white p-6 lg:col-span-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1f1b16]/8 pb-4">
          <div>
            <h2 className="text-[16px] font-semibold text-[#1f1b16]">
              แก้ไขข้อมูลและประวัติสุขภาพ
            </h2>
            <p className="mt-0.5 text-[12px] text-[#787065]">
              บันทึกแล้วระบบจะอัปเดตพลังงานและสูตรอาหารทันที
            </p>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-9 items-center gap-2 rounded-[8px] bg-[#0f766e] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#115e59] disabled:opacity-50"
          >
            <Save className="h-4 w-4" strokeWidth={1.5} />
            <span>{saving ? "กำลังบันทึก..." : "บันทึกข้อมูล"}</span>
          </button>
        </div>

        {saveMessage && (
          <div className="flex items-center gap-2 rounded-[8px] border border-[#15803d]/25 bg-[#15803d]/8 px-3.5 py-2.5 text-[12px] font-medium text-[#15803d]">
            <Check className="h-4 w-4" strokeWidth={1.5} />
            <span>{saveMessage}</span>
          </div>
        )}

        {error && (
          <div className="rounded-[8px] border border-[#b91c1c]/20 bg-[#b91c1c]/8 px-3.5 py-2.5 text-[12px] font-medium text-[#b91c1c]">
            {error}
          </div>
        )}

        {/* Group 1: Identity & Registration */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-[12px] font-medium text-[#575047]">ชื่อสัตว์เลี้ยง</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 h-9 w-full rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-[13px] text-[#1f1b16] focus:border-[#0f766e] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#575047]">วันเกิด</label>
            <input
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="tabular-nums mt-1 h-9 w-full rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-[13px] text-[#1f1b16] focus:border-[#0f766e] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#575047]">เพศ</label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="mt-1 h-9 w-full rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-[13px] text-[#1f1b16]"
            >
              <option value="MALE">เพศผู้ (Male)</option>
              <option value="FEMALE">เพศเมีย (Female)</option>
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-[12px] font-medium text-[#575047]">
              เลขไมโครชิป (15 หลัก)
            </label>
            <input
              type="text"
              placeholder="เช่น 900115001284930"
              value={microchipNo}
              onChange={(e) => setMicrochipNo(e.target.value)}
              className="tabular-nums mt-1 h-9 w-full rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 font-mono text-[12px] text-[#1f1b16] focus:border-[#0f766e] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#575047]">สีขนและตำหนิ</label>
            <input
              type="text"
              placeholder="เช่น Fawn / ขาวเทา"
              value={coatColor}
              onChange={(e) => setCoatColor(e.target.value)}
              className="mt-1 h-9 w-full rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-[13px] text-[#1f1b16] focus:border-[#0f766e] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#575047]">กรุ๊ปเลือด</label>
            <input
              type="text"
              placeholder="เช่น DEA 1.1+ หรือ Type A"
              value={bloodType}
              onChange={(e) => setBloodType(e.target.value)}
              className="mt-1 h-9 w-full rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-[13px] text-[#1f1b16] focus:border-[#0f766e] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Group 2: Primary Clinic & Emergency Contact */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-[12px] font-medium text-[#575047]">
              คลินิกหรือโรงพยาบาลสัตว์ประจำ
            </label>
            <input
              type="text"
              placeholder="เช่น โรงพยาบาลสัตว์ทองหล่อ"
              value={primaryClinic}
              onChange={(e) => setPrimaryClinic(e.target.value)}
              className="mt-1 h-9 w-full rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-[13px] text-[#1f1b16] focus:border-[#0f766e] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#575047]">
              เบอร์โทรศัพท์ฉุกเฉินคลินิก
            </label>
            <input
              type="text"
              placeholder="เช่น 02-079-9999"
              value={clinicPhone}
              onChange={(e) => setClinicPhone(e.target.value)}
              className="tabular-nums mt-1 h-9 w-full rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-[13px] text-[#1f1b16] focus:border-[#0f766e] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Group 3: Weight, Activity, Meals, Budget & BCS */}
        <div className="grid gap-4 border-t border-[#1f1b16]/8 pt-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="block text-[12px] font-medium text-[#575047]">น้ำหนัก (กก.)</label>
            <input
              type="number"
              step="0.1"
              min="0.2"
              max="150"
              value={weightKg}
              onChange={(e) => setWeightKg(Number(e.target.value))}
              className="tabular-nums mt-1 h-9 w-full rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-[13px] text-[#1f1b16]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#575047]">สถานะทำหมัน</label>
            <select
              value={isNeutered ? "YES" : "NO"}
              onChange={(e) => setIsNeutered(e.target.value === "YES")}
              className="mt-1 h-9 w-full rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-2.5 text-[13px] text-[#1f1b16]"
            >
              <option value="YES">ทำหมันแล้ว</option>
              <option value="NO">ยังไม่ทำหมัน</option>
            </select>
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#575047]">ระดับกิจกรรม</label>
            <select
              value={activityLevel}
              onChange={(e) =>
                setActivityLevel(e.target.value as "LOW" | "MODERATE" | "HIGH")
              }
              className="mt-1 h-9 w-full rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-2.5 text-[13px] text-[#1f1b16]"
            >
              <option value="LOW">น้อย (ในบ้าน)</option>
              <option value="MODERATE">ปานกลาง</option>
              <option value="HIGH">สูง</option>
            </select>
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#575047]">จำนวนมื้อ/วัน</label>
            <select
              value={mealsPerDay}
              onChange={(e) => setMealsPerDay(Number(e.target.value))}
              className="tabular-nums mt-1 h-9 w-full rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-2.5 text-[13px] text-[#1f1b16]"
            >
              <option value={1}>1 มื้อ/วัน</option>
              <option value={2}>2 มื้อ/วัน</option>
              <option value={3}>3 มื้อ/วัน</option>
              <option value={4}>4 มื้อ/วัน</option>
            </select>
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#575047]">
              งบค่าอาหาร/เดือน (฿)
            </label>
            <input
              type="number"
              step="50"
              min="200"
              value={monthlyBudgetThb}
              onChange={(e) => setMonthlyBudgetThb(Number(e.target.value))}
              className="tabular-nums mt-1 h-9 w-full rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-[13px] text-[#1f1b16]"
            />
          </div>
        </div>

        <div className="rounded-[10px] border border-[#1f1b16]/10 bg-[#f7f5f0] p-4">
          <BcsScaleBar score={bcsScore} onSelect={setBcsScore} compact />
        </div>

        {/* Group 4: Allergies & Chronic Conditions */}
        <div>
          <label className="block text-[12px] font-medium text-[#575047]">
            ประวัติแพ้อาหาร (คลิกเพื่อเพิ่มหรือเอาออก)
          </label>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {ALLERGEN_OPTIONS.map((opt) => {
              const selected = allergies.includes(opt.value);
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => toggleListItem(allergies, opt.value, setAllergies)}
                  className={`rounded-[6px] px-2.5 py-1 text-[12px] font-medium transition-colors ${
                    selected
                      ? "bg-[#b91c1c] text-white"
                      : "bg-[#efeae1] text-[#575047] hover:text-[#1f1b16]"
                  }`}
                >
                  {opt.labelTh}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-[12px] font-medium text-[#575047]">
            โรคประจำตัวหรือเป้าหมายการดูแลพิเศษ
          </label>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {CONDITION_OPTIONS.map((opt) => {
              const selected = chronicConditions.includes(opt.value);
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() =>
                    toggleListItem(
                      chronicConditions,
                      opt.value,
                      setChronicConditions
                    )
                  }
                  className={`rounded-[6px] px-2.5 py-1 text-[12px] font-medium transition-colors ${
                    selected
                      ? "bg-[#0f766e] text-white"
                      : "bg-[#efeae1] text-[#575047] hover:text-[#1f1b16]"
                  }`}
                >
                  {opt.labelTh}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-[12px] font-medium text-[#575047]">
            บันทึกเวชระเบียนและข้อควรระวังเพิ่มเติม
          </label>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="ระบุอาการแพ้ยา พฤติกรรมการกิน หรือคำแนะนำจากสัตวแพทย์ประจำตัว"
            className="mt-1.5 w-full rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] p-3 text-[13px] text-[#1f1b16] focus:border-[#0f766e] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1f1b16]/8 pt-4">
          <p className="text-[11px] text-[#787065]">
            ต้องการลบเวชระเบียนของ {pet.name} ออกจากบัญชีของคุณหรือไม่?
          </p>
          <button
            type="button"
            disabled={deleting}
            onClick={handleDeletePet}
            className="inline-flex h-8 items-center gap-1.5 rounded-[8px] border border-[#b91c1c]/25 bg-white px-3 text-[12px] font-medium text-[#b91c1c] transition-colors hover:bg-[#b91c1c]/8 disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>{deleting ? "กำลังลบ..." : "ลบโปรไฟล์สัตว์เลี้ยง"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

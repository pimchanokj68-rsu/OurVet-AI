import { ALLERGEN_LABEL_MAP } from "./constants";

export interface PetScreeningContext {
  name: string;
  species: string;
  breedName: string;
  weightKg: number;
  bcsScore: number;
  allergies: string[];
  geneticRisksText: string;
}

const ALLERGEN_KEYWORDS: Record<string, string[]> = {
  chicken: ["chicken", "poultry", "ไก่", "สัตว์ปีก"],
  beef: ["beef", "เนื้อวัว", "วัว"],
  grain: ["grain", "wheat", "gluten", "barley", "oat", "oatmeal", "ธัญพืช", "ข้าวสาลี", "กลูเตน"],
  corn: ["corn", "cornstarch", "cornmeal", "maize", "ข้าวโพด"],
  dairy: ["dairy", "milk", "lactose", "cheese", "whey", "นม", "ชีส", "แลคโตส"],
  fish: ["fish", "salmon", "tuna", "mackerel", "seafood", "ปลา", "แซลมอน", "ทูน่า", "ทะเล"],
  egg: ["egg", "ไข่"],
  soy: ["soy", "soybean", "ถั่วเหลือง"],
  lamb: ["lamb", "เนื้อแกะ", "แกะ"],
};

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function containsNonNegatedAllergen(normalizedText: string, rawKeyword: string): boolean {
  const kw = rawKeyword.toLowerCase();
  const escaped = escapeRegExp(kw);
  const isAscii = /^[a-z0-9\s-]+$/.test(kw);

  if (isAscii) {
    const cleaned = normalizedText
      .replace(new RegExp(`(?<![a-z])${escaped}(?:e?s)?\\s*-?\\s*free(?![a-z])`, "g"), " ")
      .replace(new RegExp(`(?<![a-z])(?:no|without|free\\s+of|zero|0%)\\s+${escaped}(?:e?s)?(?![a-z])`, "g"), " ");
    return new RegExp(`(?<![a-z])${escaped}(?:e?s)?(?![a-z])`).test(cleaned);
  }

  const cleaned = normalizedText.replace(
    new RegExp(`(?:ปลอด|ไร้|ไม่ผสม|ไม่มี|ปราศจาก)\\s*${escaped}`, "g"),
    " "
  );
  return cleaned.includes(kw);
}

const EMERGENCY_KEYWORDS = [
  "ชัก",
  "หมดสติ",
  "หายใจลำบาก",
  "หายใจไม่ออก",
  "หอบหนัก",
  "เลือดออก",
  "อาเจียนไม่หยุด",
  "กินสารพิษ",
  "ช็อก",
  "ลิ้นม่วง",
];

const VET_SOON_KEYWORDS = [
  "ซึม",
  "ไม่กิน",
  "เบื่ออาหาร",
  "ท้องเสีย",
  "อาเจียน",
  "ไข้",
  "แผล",
  "หนอง",
  "ตาแดง",
  "บวม",
  "เดินกะเผลก",
  "ขาอ่อนแรง",
  "ปัสสาวะเป็นเลือด",
];

export const CATEGORY_LABEL_MAP: Record<string, string> = {
  skin: "ผิวหนังและขน",
  ear: "ช่องหู",
  eye: "ดวงตา",
  digestive: "ทางเดินอาหาร",
  mobility: "การเคลื่อนไหวและบาดแผล",
  general: "อาการทั่วไป",
};

export function screenPetCase(params: {
  petContext: PetScreeningContext;
  scanMode: "SYMPTOM" | "FOOD_LABEL";
  category: string;
  symptomNote: string;
  hasImage: boolean;
}): {
  urgencyLevel: string;
  formattedAssessment: string;
} {
  const { petContext, scanMode, category, symptomNote, hasImage } = params;
  const normalized = symptomNote.toLowerCase();

  if (scanMode === "FOOD_LABEL") {
    if (!normalized) {
      return {
        urgencyLevel: "PENDING_REVIEW",
        formattedAssessment: [
          `สรุปผลคัดกรอง: บันทึกรูปฉลากเข้าคิวให้สัตวแพทย์ตรวจสอบแล้ว (ยังไม่ยืนยันความปลอดภัยจนกว่าจะตรวจส่วนผสมจริง)`,
          petContext.allergies.length > 0
            ? `ประวัติแพ้ที่ต้องเฝ้าระวัง: ${petContext.allergies.map((a) => ALLERGEN_LABEL_MAP[a] || a).join(", ")}`
            : `ประวัติแพ้ที่บันทึกไว้: ไม่มีประวัติแพ้อาหาร`,
          `คำแนะนำ: หากต้องการคัดกรองสารก่อภูมิแพ้เบื้องต้นทันที สามารถพิมพ์หรือวางรายการส่วนผสม (Ingredients) แนบมาพร้อมรูปได้`,
        ].join("\n"),
      };
    }

    const matchedAllergens = petContext.allergies.filter((code) => {
      const keywords = ALLERGEN_KEYWORDS[code] || [code];
      return keywords.some((kw) => containsNonNegatedAllergen(normalized, kw));
    });

    if (matchedAllergens.length > 0) {
      const matchedLabels = matchedAllergens
        .map((code) => ALLERGEN_LABEL_MAP[code] || code)
        .join(", ");
      return {
        urgencyLevel: "UNSAFE_FOOD",
        formattedAssessment: [
          `สรุปผลคัดกรอง: พบส่วนผสมที่ตรงกับประวัติแพ้อาหารของ ${petContext.name}`,
          `สารก่อภูมิแพ้ที่ตรวจพบ: ${matchedLabels}`,
          `คำแนะนำ: ควรงดอาหารสูตรนี้ และรอสัตวแพทย์ยืนยันเพิ่มเติมจากข้อมูลที่แนบมา`,
        ].join("\n"),
      };
    }

    return {
      urgencyLevel: "SAFE_FOOD",
      formattedAssessment: [
        `สรุปผลคัดกรอง: ไม่พบคำสำคัญของสารก่อภูมิแพ้ที่บันทึกไว้ในข้อความที่ระบุ`,
        petContext.allergies.length > 0
          ? `ประวัติแพ้ที่ตรวจสอบ: ${petContext.allergies.map((a) => ALLERGEN_LABEL_MAP[a] || a).join(", ")}`
          : `ประวัติแพ้ที่ตรวจสอบ: ไม่มีประวัติแพ้อาหาร`,
        hasImage
          ? `หมายเหตุ: บันทึกรูปฉลากเข้าคิวให้สัตวแพทย์ตรวจสอบรายละเอียดเพิ่มเติมแล้ว`
          : `หมายเหตุ: บันทึกข้อมูลเข้าคิวให้สัตวแพทย์ตรวจสอบเพิ่มเติมแล้ว`,
      ].join("\n"),
    };
  }

  let urgencyLevel: "EMERGENCY" | "VET_SOON" | "MONITOR" = "MONITOR";
  let headline = "ระดับสังเกตอาการ — ส่งเคสให้สัตวแพทย์ตรวจทานแล้ว";
  let guidance = "สังเกตอาการต่อเนื่อง 24 ชม. จดความถี่ของอาการ และรอคำแนะนำจากสัตวแพทย์";

  if (EMERGENCY_KEYWORDS.some((kw) => normalized.includes(kw))) {
    urgencyLevel = "EMERGENCY";
    headline = "พบคำสำคัญกลุ่มอาการฉุกเฉิน — ควรพาพบสัตวแพทย์ทันที";
    guidance = "หากอาการรุนแรงหรือแย่ลง ไม่ควรรอผลตรวจออนไลน์ ให้พาไปโรงพยาบาลสัตว์ทันที";
  } else if (VET_SOON_KEYWORDS.some((kw) => normalized.includes(kw))) {
    urgencyLevel = "VET_SOON";
    headline = "ควรนัดพบสัตวแพทย์ภายใน 1–2 วัน";
    guidance = "งดให้ยาคนเอง เตรียมข้อมูลอาหารและอาการล่าสุดไว้ให้สัตวแพทย์ตรวจ";
  }

  const categoryLabel = CATEGORY_LABEL_MAP[category] || category;
  return {
    urgencyLevel,
    formattedAssessment: [
      `คัดกรองเบื้องต้น (${categoryLabel}): ${headline}`,
      `ข้อมูลอ้างอิง: ${petContext.breedName} · ${petContext.weightKg} กก. · BCS ${petContext.bcsScore}/9`,
      `คำแนะนำเบื้องต้น: ${guidance}`,
    ].join("\n"),
  };
}

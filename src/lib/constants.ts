export interface OptionItem {
  value: string;
  labelTh: string;
  labelEn: string;
}

export const ALLERGEN_OPTIONS: OptionItem[] = [
  { value: "chicken", labelTh: "โปรตีนจากไก่", labelEn: "Chicken" },
  { value: "beef", labelTh: "เนื้อวัว", labelEn: "Beef" },
  { value: "grain", labelTh: "ธัญพืชและกลูเตนข้าวสาลี", labelEn: "Grain / Wheat Gluten" },
  { value: "corn", labelTh: "ข้าวโพด", labelEn: "Corn" },
  { value: "dairy", labelTh: "นมและแลคโตส", labelEn: "Dairy / Lactose" },
  { value: "fish", labelTh: "ปลาและอาหารทะเล", labelEn: "Fish / Seafood" },
  { value: "egg", labelTh: "ไข่", labelEn: "Egg" },
  { value: "soy", labelTh: "ถั่วเหลือง", labelEn: "Soy" },
  { value: "lamb", labelTh: "เนื้อแกะ", labelEn: "Lamb" },
];

export const CONDITION_OPTIONS: OptionItem[] = [
  { value: "sensitive_skin", labelTh: "ผิวหนังแพ้ง่าย / ขนร่วง", labelEn: "Sensitive Skin & Coat" },
  { value: "weight_control", labelTh: "ควบคุมน้ำหนัก / หลังทำหมัน", labelEn: "Weight & Neutered Care" },
  { value: "urinary", labelTh: "นิ่ว / ระบบทางเดินปัสสาวะ", labelEn: "Urinary Tract Care" },
  { value: "kidney", labelTh: "โรคไตเรื้อรัง (ควบคุมฟอสฟอรัส)", labelEn: "Renal / Kidney Support" },
  { value: "joint", labelTh: "ข้อต่อและสะโพกเสื่อม", labelEn: "Joint & Mobility Care" },
  { value: "hairball", labelTh: "ก้อนขนอุดตัน (แมว)", labelEn: "Hairball Control" },
  { value: "digestive", labelTh: "ระบบย่อยอาหารบอบบาง", labelEn: "Digestive Care" },
  { value: "heart", labelTh: "ดูแลกล้ามเนื้อหัวใจ (ควบคุมโซเดียม)", labelEn: "Cardiac Support" },
];

export const BCS_DESCRIPTIONS: Record<
  number,
  { title: string; detail: string; status: "UNDERWEIGHT" | "IDEAL" | "OVERWEIGHT" | "OBESE" }
> = {
  1: { title: "1/9 ผอมแห้งรุนแรง", detail: "เห็นซี่โครง กระดูกสันหลัง และเชิงกรานชัดเจน ไม่มีไขมันสะสม", status: "UNDERWEIGHT" },
  2: { title: "2/9 ผอมมาก", detail: "เห็นซี่โครงชัดเจน เอวคอดลึก มวลกล้ามเนื้อลดลง", status: "UNDERWEIGHT" },
  3: { title: "3/9 น้ำหนักต่ำกว่าเกณฑ์", detail: "คลำเจอซี่โครงง่ายมากแทบไม่มีชั้นไขมัน เห็นเอวคอดชัด", status: "UNDERWEIGHT" },
  4: { title: "4/9 สมส่วนค่อนไปทางเพรียว", detail: "คลำซี่โครงได้ง่าย มีชั้นไขมันบาง มองจากด้านบนเห็นเอวชัดเจน", status: "IDEAL" },
  5: { title: "5/9 สมส่วนตามเกณฑ์มาตรฐาน", detail: "สัดส่วนเหมาะสม คลำซี่โครงเจอโดยมีไขมันหุ้มพอดี หน้าท้องกระชับ", status: "IDEAL" },
  6: { title: "6/9 เริ่มมีน้ำหนักเกิน", detail: "มีชั้นไขมันหุ้มซี่โครงหนาขึ้นเล็กน้อย เริ่มเห็นส่วนเว้าเอวลดลง", status: "OVERWEIGHT" },
  7: { title: "7/9 น้ำหนักเกินเกณฑ์", detail: "คลำซี่โครงได้ยากภายใต้ชั้นไขมันหนา มีไขมันสะสมบริเวณโคนหางและหลัง", status: "OVERWEIGHT" },
  8: { title: "8/9 ภาวะอ้วน", detail: "คลำไม่พบซี่โครงหากไม่กดลึก ไม่เห็นส่วนเอว หน้าท้องหย่อนกลม", status: "OBESE" },
  9: { title: "9/9 ภาวะอ้วนรุนแรง", detail: "ไขมันสะสมหนาทั่วอก สันหลัง คอ และขา เสี่ยงโรคข้อและเบาหวานสูง", status: "OBESE" },
};

export const ALLERGEN_LABEL_MAP = Object.fromEntries(
  ALLERGEN_OPTIONS.map((item) => [item.value, item.labelTh])
);

export const CONDITION_LABEL_MAP = Object.fromEntries(
  CONDITION_OPTIONS.map((item) => [item.value, item.labelTh])
);

export interface GeneticRiskItem {
  name: string;
  severity: "HIGH" | "MEDIUM" | "LOW";
  symptoms: string;
  prevention: string;
}

export const ROLE_BADGE_CONFIG = {
  GUEST: {
    label: "ผู้เยี่ยมชม (Guest)",
    portal: "หน้าบ้าน",
    color: "bg-[#efeae1] text-[#575047] border-[#1f1b16]/10",
  },
  OWNER: {
    label: "เจ้าของสัตว์เลี้ยง (Pet Owner)",
    portal: "หน้าบ้าน",
    color: "bg-[#0f766e]/10 text-[#0f766e] border-[#0f766e]/20",
  },
  VET: {
    label: "สัตวแพทย์ (Vet / Specialist)",
    portal: "หลังบ้าน",
    color: "bg-[#efeae1] text-[#1f1b16] border-[#1f1b16]/15",
  },
  ADMIN: {
    label: "ผู้ดูแลระบบ (System Admin)",
    portal: "หลังบ้าน",
    color: "bg-[#1f1b16] text-[#f7f5f0] border-[#1f1b16]",
  },
} as const;

export interface RbacPermissionRow {
  module: string;
  action: string;
  zone: "FRONT" | "BACK";
  guest: string;
  owner: string;
  vet: string;
  admin: string;
}

export const URGENCY_META: Record<string, { label: string; dot: string; text: string }> = {
  NORMAL: { label: "อาการทั่วไป", dot: "bg-[#15803d]", text: "text-[#15803d]" },
  MONITOR: { label: "สังเกตอาการที่บ้าน", dot: "bg-[#b45309]", text: "text-[#b45309]" },
  VET_SOON: { label: "ควรนัดพบสัตวแพทย์", dot: "bg-[#b45309]", text: "text-[#b45309]" },
  EMERGENCY: { label: "ฉุกเฉิน พบสัตวแพทย์ทันที", dot: "bg-[#b91c1c]", text: "text-[#b91c1c]" },
  PENDING_REVIEW: { label: "รอสัตวแพทย์ตรวจฉลาก", dot: "bg-[#b45309]", text: "text-[#b45309]" },
  SAFE_FOOD: { label: "ไม่พบสารแพ้ในข้อความฉลาก", dot: "bg-[#15803d]", text: "text-[#15803d]" },
  UNSAFE_FOOD: { label: "พบส่วนผสมที่แพ้ในฉลาก", dot: "bg-[#b91c1c]", text: "text-[#b91c1c]" },
};

export function getDefaultPortalForRole(role?: string | null): string {
  if (role === "ADMIN" || role === "VET") return "/backoffice";
  if (role === "OWNER") return "/dashboard";
  return "/login";
}

export const RBAC_MATRIX_ROWS: RbacPermissionRow[] = [
  {
    module: "คลังสายพันธุ์และคำนวณแคลอรีพื้นฐาน",
    action: "ดูข้อมูลโรคพันธุกรรมตามสายพันธุ์ และทดลองคำนวณ RER/MER เบื้องต้นบนหน้าเว็บ",
    zone: "FRONT",
    guest: "เข้าถึงได้",
    owner: "เข้าถึงได้",
    vet: "เข้าถึงได้",
    admin: "เข้าถึงได้",
  },
  {
    module: "สมุดโปรไฟล์สัตว์เลี้ยงหลายตัว",
    action: "สร้าง แก้ไข และลบโปรไฟล์สุนัข-แมว ประวัติแพ้อาหาร โรคประจำตัว และงบรายเดือน",
    zone: "FRONT",
    guest: "ไม่อนุญาต",
    owner: "เฉพาะสัตว์เลี้ยงตนเอง",
    vet: "ไม่แก้ไขข้อมูลลูกค้า",
    admin: "ไม่แก้ไขข้อมูลลูกค้า",
  },
  {
    module: "ส่งรูปอาการและฉลากอาหารให้สัตวแพทย์ตรวจ",
    action: "อัปโหลดรูปอาการหรือส่วนผสมอาหารเพื่อคัดกรองสารแพ้เบื้องต้นและส่งให้สัตวแพทย์ตรวจทาน",
    zone: "FRONT",
    guest: "ต้องเข้าสู่ระบบ",
    owner: "ส่งเคสและดูความเห็นแพทย์",
    vet: "ตรวจทานเคสที่ส่งเข้ามา",
    admin: "ดูสถิติและลบเคสขยะ",
  },
  {
    module: "แผนโภชนาการ คัดกรองภูมิแพ้ และงบรายเดือน",
    action: "คำนวณกรัมต่อมื้อ ตัดอาหารที่มีสารแพ้ 100% เทียบราคาต่อเดือนกับงบประมาณ",
    zone: "FRONT",
    guest: "เฉพาะค่าพลังงานพื้นฐาน",
    owner: "ครบทุกฟังก์ชัน (ของตน)",
    vet: "เฉพาะค่าพลังงานพื้นฐาน (/calculator)",
    admin: "เฉพาะค่าพลังงานพื้นฐาน (/calculator)",
  },
  {
    module: "การแจ้งเตือนยา วัคซีน และกราฟน้ำหนัก/BCS",
    action: "ตั้งแจ้งเตือนกินยา บันทึกประวัติฉีดวัคซีนจริง และติดตามกราฟแนวโน้มน้ำหนัก",
    zone: "FRONT",
    guest: "ไม่อนุญาต",
    owner: "เฉพาะสัตว์เลี้ยงตนเอง",
    vet: "ไม่อนุญาต",
    admin: "ไม่อนุญาต",
  },
  {
    module: "การเข้าถึงระบบจัดการหลังบ้าน (/backoffice)",
    action: "เข้าใช้งานคอนโซลหลังบ้านสำหรับสัตวแพทย์และผู้ดูแลระบบ",
    zone: "BACK",
    guest: "บล็อก (Redirect Login)",
    owner: "บล็อก (403 Forbidden)",
    vet: "เข้าหน้าตรวจเคส (สัตวแพทย์)",
    admin: "เข้าสู่ระบบหลังบ้าน (แอดมิน)",
  },
  {
    module: "ตรวจทานเคสอาการ/ฉลาก และบันทึกความเห็นแพทย์ (/backoffice/cases)",
    action: "ตรวจสอบรูปถ่ายและผลคัดกรองเบื้องต้นของลูกค้า พร้อมบันทึกคำแนะนำสัตวแพทย์ส่งกลับหน้าเว็บ",
    zone: "BACK",
    guest: "ไม่อนุญาต",
    owner: "ไม่อนุญาต",
    vet: "ตรวจทานและเขียนคำวินิจฉัย",
    admin: "ดูรายการและลบเคสขยะ",
  },
  {
    module: "รับรองสูตรอาหารทางการแพทย์ (Vet Verified)",
    action: "ตรวจสอบสารก่อภูมิแพ้และกดอนุมัติป้ายรับรอง Vet Verified ให้สูตรอาหาร",
    zone: "BACK",
    guest: "ไม่อนุญาต",
    owner: "ไม่อนุญาต",
    vet: "อนุมัติหรือถอนการรับรอง",
    admin: "สงวนสิทธิ์เฉพาะสัตวแพทย์",
  },
  {
    module: "ฐานข้อมูลสายพันธุ์ วัคซีน และราคาสินค้าอาหาร",
    action: "จัดการข้อมูลสายพันธุ์และวัคซีน (Vet & Admin) เพิ่มสินค้าและอัปเดตราคาตลาด (Admin)",
    zone: "BACK",
    guest: "ไม่อนุญาต",
    owner: "ไม่อนุญาต",
    vet: "เพิ่มและแก้ไขสายพันธุ์/วัคซีน",
    admin: "จัดการสินค้า ราคา และลบข้อมูล",
  },
  {
    module: "จัดการผู้ใช้และสิทธิ์ RBAC (/backoffice/users)",
    action: "สร้างบัญชีเจ้าหน้าที่ เปลี่ยน Role และระงับผู้ใช้",
    zone: "BACK",
    guest: "ไม่อนุญาต",
    owner: "ไม่อนุญาต",
    vet: "บล็อก (403 เฉพาะ Admin)",
    admin: "สิทธิ์เต็มรูปแบบ",
  },
];

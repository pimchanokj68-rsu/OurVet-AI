import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding OurVet AI MySQL database (pawplan_db on port 3307)...");

  await prisma.userReview.deleteMany();
  await prisma.triageCase.deleteMany();
  await prisma.careReminder.deleteMany();
  await prisma.vaccineRecord.deleteMany();
  await prisma.weightLog.deleteMany();
  await prisma.pet.deleteMany();
  await prisma.foodProduct.deleteMany();
  await prisma.vaccineTemplate.deleteMany();
  await prisma.breed.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("1234", 10);

  // 1. Users across RBAC Roles
  const adminUser = await prisma.user.create({
    data: {
      name: "กิตติพงศ์ ระบบดี (System Admin)",
      email: "admin",
      passwordHash,
      role: "ADMIN",
      isActive: true,
    },
  });

  const vetUser = await prisma.user.create({
    data: {
      name: "สพ.ญ. ณัฐณิชา เวชชากุล",
      email: "vet",
      passwordHash,
      role: "VET",
      licenseNo: "ว.สพ. 18429",
      isActive: true,
    },
  });

  const owner1 = await prisma.user.create({
    data: {
      name: "พิมพ์ชนก ใจดี",
      email: "owner",
      passwordHash,
      role: "OWNER",
      isActive: true,
    },
  });

  const owner2 = await prisma.user.create({
    data: {
      name: "ธนภัทร รักสัตว์",
      email: "owner2",
      passwordHash,
      role: "OWNER",
      isActive: true,
    },
  });

  // 2. Breeds & Genetic Risks
  const frenchBulldog = await prisma.breed.create({
    data: {
      species: "DOG",
      nameTh: "เฟรนช์ บูลด็อก",
      nameEn: "French Bulldog",
      sizeCategory: "MEDIUM",
      minWeightKg: 9.0,
      maxWeightKg: 13.0,
      lifespanYears: "10 - 12 ปี",
      overview:
        "สุนัขโครงสร้างกะทัดรัด หน้าสั้น ร่าเริง เข้ากับครอบครัวได้ดีเยี่ยม แต่มีโครงสร้างทางเดินหายใจเฉพาะตัวและผิวหนังบอบบางแพ้ง่าย",
      nutritionNote:
        "มักพบภูมิแพ้โปรตีนไก่และกลูเตนธัญพืช ควรเลือกโปรตีนย่อยง่าย เช่น ปลาแซลมอนหรือเนื้อแกะ เสริมกรดไขมัน Omega-3 และคุมน้ำหนักไม่ให้เกินเกณฑ์เพื่อลดภาระการหายใจ",
      geneticRisks: JSON.stringify([
        {
          name: "กลุ่มอาการทางเดินหายใจสุนัขหน้าสั้น (BOAS)",
          severity: "HIGH",
          symptoms: "หายใจเสียงดัง กรนหนัก หอบง่ายเมื่ออากาศร้อน",
          prevention: "ควบคุม BCS ให้อยู่ที่ 4-5/9 หลีกเลี่ยงอากาศร้อนจัด และการออกกำลังกายหักโหม",
        },
        {
          name: "โรคภูมิแพ้อาหารและผิวหนังอักเสบ (Food & Atopic Dermatitis)",
          severity: "HIGH",
          symptoms: "คันเกาอุ้งเท้า หูอักเสบซ้ำซาก ขนร่วงเป็นหย่อม ท้องเสียเรื้อรัง",
          prevention: "คัดกรองสารก่อภูมิแพ้ในอาหารอย่างเคร่งครัด ดูแลความสะอาดรอยยับบนใบหน้า",
        },
        {
          name: "โรคหมอนรองกระดูกทับเส้นประสาท (IVDD)",
          severity: "MEDIUM",
          symptoms: "ปวดหลัง เดินเซ ขาหลังอ่อนแรง ไม่ยอมกระโดด",
          prevention: "หลีกเลี่ยงการกระโดดขึ้น-ลงโซฟาสูง และรักษาน้ำหนักตัวให้สมส่วน",
        },
      ]),
      careChecklist: JSON.stringify([
        "ตรวจสุขภาพช่องหูและเช็ดร่องแก้มสัปดาห์ละ 2-3 ครั้ง",
        "ประเมินคะแนนร่างกาย (BCS) ทุกเดือนไม่ให้เกิน 5/9",
        "ตรวจภูมิแพ้และสุขภาพผิวหนังประจำปีกับสัตวแพทย์",
      ]),
      updatedByRole: "VET",
    },
  });

  const goldenRetriever = await prisma.breed.create({
    data: {
      species: "DOG",
      nameTh: "โกลเด้น รีทรีฟเวอร์",
      nameEn: "Golden Retriever",
      sizeCategory: "LARGE",
      minWeightKg: 25.0,
      maxWeightKg: 34.0,
      lifespanYears: "10 - 12 ปี",
      overview:
        "สุนัขพันธุ์ใหญ่ใจดี ฉลาด เป็นมิตรสูง ชอบทำกิจกรรมและการว่ายน้ำ แต่มีความเสี่ยงโรคข้อต่อและภาวะน้ำหนักเกินได้ง่ายมาก",
      nutritionNote:
        "ต้องการสารอาหารบำรุงข้อต่อ (Glucosamine & Chondroitin) และควบคุมแคลอรีต่อมื้ออย่างแม่นยำเนื่องจากมียีนที่ทำให้รู้สึกหิวตลอดเวลา",
      geneticRisks: JSON.stringify([
        {
          name: "โรคข้อสะโพกและข้อศอกเสื่อม (Hip & Elbow Dysplasia)",
          severity: "HIGH",
          symptoms: "ลุกนั่งลำบาก เดินส่ายสะโพก วิ่งกระโดดลดลง",
          prevention: "ควบคุมน้ำหนักตั้งแต่วัยเด็ก เลือกอาหารที่มีสารบำรุงข้อและออกกำลังกายด้วยการว่ายน้ำ",
        },
        {
          name: "โรคหัวใจลิ้นเอออร์ติกตีบ (SAS)",
          severity: "MEDIUM",
          symptoms: "เหนื่อยง่ายผิดปกติ เป็นลมหลังออกกำลังกาย",
          prevention: "ฟังเสียงหัวใจและตรวจคลื่นไฟฟ้าหัวใจ/Echo ประจำปี",
        },
      ]),
      careChecklist: JSON.stringify([
        "เอกซเรย์คัดกรองข้อสะโพกเมื่ออายุครบ 1-2 ปี",
        "แปรงขนลดการอับชื้นและป้องกันผิวหนังอักเสบ (Hot Spot)",
      ]),
      updatedByRole: "VET",
    },
  });

  await prisma.breed.create({
    data: {
      species: "DOG",
      nameTh: "ปอมเมอเรเนียน",
      nameEn: "Pomeranian",
      sizeCategory: "SMALL",
      minWeightKg: 1.8,
      maxWeightKg: 3.5,
      lifespanYears: "12 - 16 ปี",
      overview:
        "สุนัขพันธุ์ตุ๊กตาขนาดเล็ก ขนฟูสองชั้น ตื่นตัวและร่าเริง โครงสร้างกระดูกขาเล็กบอบบาง",
      nutritionNote:
        "เม็ดอาหารต้องขนาดเล็กเคี้ยวง่าย พลังงานต่อกรัมเหมาะสม และเน้นบำรุงผิวหนัง-เส้นขนพร้อมดูแลสุขภาพช่องปากลดหินปูน",
      geneticRisks: JSON.stringify([
        {
          name: "โรคสะบ้าเคลื่อน (Patellar Luxation)",
          severity: "HIGH",
          symptoms: "เดินยกขาหลังเขย่งเป็นจังหวะ เจ็บข้อเข่า",
          prevention: "ปูแผ่นกันลื่นในบ้าน ตัดขนอุ้งเท้าสม่ำเสมอ และควบคุมน้ำหนัก",
        },
        {
          name: "โรคหลอดลมตีบ (Tracheal Collapse)",
          severity: "HIGH",
          symptoms: "ไอแห้งเสียงคล้ายห่านร้อง โดยเฉพาะเวลาตื่นเต้นหรือถูกดึงปลอกคอ",
          prevention: "เปลี่ยนจากปลอกคอเป็นสายรัดอก (Harness) 100%",
        },
      ]),
      careChecklist: JSON.stringify([
        "ขูดหินปูนและแปรงฟันสม่ำเสมอเนื่องจากพันธุ์เล็กเกิดโรคปริทันต์ง่าย",
        "ตรวจข้อเข่าลูกสะบ้าทุก 6 เดือน",
      ]),
      updatedByRole: "VET",
    },
  });

  await prisma.breed.create({
    data: {
      species: "DOG",
      nameTh: "เพมโบรก เวลช์ คอร์กี้",
      nameEn: "Pembroke Welsh Corgi",
      sizeCategory: "MEDIUM",
      minWeightKg: 10.0,
      maxWeightKg: 14.0,
      lifespanYears: "12 - 15 ปี",
      overview:
        "สุนัขต้อนแกะขาสั้นลำตัวยาว พลังงานสูง ฉลาด แต่โครงสร้างกระดูกสันหลังรับน้ำหนักมาก",
      nutritionNote:
        "ต้องควบคุมแคลอรีและไขมันอย่างเคร่งครัด หากอ้วนจะเพิ่มแรงกดที่หมอนรองกระดูกสันหลังโดยตรง",
      geneticRisks: JSON.stringify([
        {
          name: "โรคหมอนรองกระดูกสันหลังเสื่อม (IVDD)",
          severity: "HIGH",
          symptoms: "เจ็บหลัง เดินลากขาหลัง อัมพาตครึ่งหลัง",
          prevention: "ทำทางลาดแทนบันได และคุมคะแนน BCS ไม่ให้เกิน 5/9 เด็ดขาด",
        },
      ]),
      careChecklist: JSON.stringify([
        "ชั่งน้ำหนักทุก 2 สัปดาห์เพื่อสกัดภาวะอ้วนตั้งแต่เนิ่นๆ",
      ]),
      updatedByRole: "VET",
    },
  });

  const scottishFold = await prisma.breed.create({
    data: {
      species: "CAT",
      nameTh: "สก็อตติช โฟลด์",
      nameEn: "Scottish Fold",
      sizeCategory: "MEDIUM",
      minWeightKg: 3.0,
      maxWeightKg: 5.5,
      lifespanYears: "11 - 14 ปี",
      overview:
        "แมวหูพับหน้ากลม นิสัยอ่อนโยน ติดเจ้าของ แต่ยีนหูพับสัมพันธ์กับการพัฒนาของกระดูกอ่อนและข้อต่อทั่วร่างกาย",
      nutritionNote:
        "เน้นอาหารควบคุมน้ำหนักเพื่อลดแรงกดทับข้อต่อ เสริม Omega-3 (EPA/DHA) บำรุงข้อ และดูแลสมดุลแร่ธาตุป้องกันนิ่วในระบบปัสสาวะ",
      geneticRisks: JSON.stringify([
        {
          name: "โรคกระดูกอ่อนและข้อเสื่อมพันธุกรรม (Osteochondrodysplasia)",
          severity: "HIGH",
          symptoms: "หางแข็งไม่งอ ขาแข็ง เดินกะเผลก ไม่ค่อยกระโดดขึ้นที่สูง",
          prevention: "ห้ามปล่อยให้อ้วน เสริมสารบำรุงข้อต่อตามคำแนะนำสัตวแพทย์ และจัดกระบะทรายขอบต่ำ",
        },
        {
          name: "โรคกล้ามเนื้อหัวใจหนาตัว (HCM)",
          severity: "MEDIUM",
          symptoms: "ซึม หายใจเร็วทางช่องท้อง อ้าปากหอบ",
          prevention: "อัลตราซาวด์หัวใจ (Echocardiogram) คัดกรองปีละ 1 ครั้ง",
        },
        {
          name: "โรคถุงน้ำในไตทางพันธุกรรม (PKD)",
          severity: "MEDIUM",
          symptoms: "ดื่มน้ำมาก ปัสสาวะมาก น้ำหนักลดเมื่ออายุมากขึ้น",
          prevention: "ตรวจค่าไต (SDMA/Creatinine) และอัลตราซาวด์ช่องท้องประจำปี",
        },
      ]),
      careChecklist: JSON.stringify([
        "สังเกตความยืดหยุ่นของโคนหางและการก้าวเดินทุกเดือน",
        "ตั้งน้ำพุแมวกระตุ้นการดื่มน้ำให้เพียงพอ 40-50 ml/กก./วัน",
      ]),
      updatedByRole: "VET",
    },
  });

  await prisma.breed.create({
    data: {
      species: "CAT",
      nameTh: "เปอร์เซีย",
      nameEn: "Persian",
      sizeCategory: "MEDIUM",
      minWeightKg: 3.2,
      maxWeightKg: 5.5,
      lifespanYears: "12 - 15 ปี",
      overview:
        "แมวขนยาวหนา หน้าบี้ นิสัยสงบเรียบร้อย เลี้ยงในบ้านได้ดี แต่ต้องการการดูแลเรื่องก้อนขน ดวงตา และระบบทางเดินปัสสาวะเป็นพิเศษ",
      nutritionNote:
        "ควรเลือกสูตรผสมใยอาหารธรรมชาติลดการก่อตัวของก้อนขน (Hairball Control) และควบคุมค่า pH ปัสสาวะรวมถึงฟอสฟอรัส",
      geneticRisks: JSON.stringify([
        {
          name: "โรคถุงน้ำในไต (Polycystic Kidney Disease - PKD)",
          severity: "HIGH",
          symptoms: "เบื่ออาหาร อาเจียน ดื่มน้ำเยอะ ค่าไตสูง",
          prevention: "ตรวจอัลตราซาวด์ไตและค่าเลือดประจำปี หลีกเลี่ยงอาหารเค็มหรือฟอสฟอรัสสูงเกิน",
        },
        {
          name: "ภาวะก้อนขนอุดตันทางเดินอาหาร (Trichobezoar)",
          severity: "MEDIUM",
          symptoms: "สำรอกก้อนขนบ่อย ท้องผูก เบื่ออาหาร",
          prevention: "แปรงขนทุกวัน ร่วมกับอาหารสูตร Hairball ที่มีใยอาหารเหมาะสม",
        },
      ]),
      careChecklist: JSON.stringify([
        "เช็ดคราบน้ำตาทุกวันและแปรงขนอย่างน้อยวันละ 1 ครั้ง",
        "ตรวจปัสสาวะและค่าไตทุก 6-12 เดือน",
      ]),
      updatedByRole: "VET",
    },
  });

  await prisma.breed.create({
    data: {
      species: "CAT",
      nameTh: "บริติช ชอร์ตแฮร์",
      nameEn: "British Shorthair",
      sizeCategory: "LARGE",
      minWeightKg: 4.0,
      maxWeightKg: 7.0,
      lifespanYears: "12 - 16 ปี",
      overview:
        "แมวโครงสร้างแน่น ขนสั้นหนาแน่นคล้ายกำมะหยี่ สุขุม ไม่ชอบกระโดดโลดโผน จึงเสี่ยงต่อโรคอ้วนหลังทำหมันสูงมาก",
      nutritionNote:
        "เน้นโปรตีนคุณภาพสูงรักษามวลกล้ามเนื้อ ไขมันปานกลาง-ต่ำ และเสริมทอรีนกับแอล-คาร์นิทีนดูแลกล้ามเนื้อหัวใจ",
      geneticRisks: JSON.stringify([
        {
          name: "โรคกล้ามเนื้อหัวใจหนาตัว (Hypertrophic Cardiomyopathy - HCM)",
          severity: "HIGH",
          symptoms: "เหนื่อยง่าย หายใจหอบ ภาวะลิ่มเลือดอุดตันขาหลัง",
          prevention: "คัดกรอง NT-proBNP หรือ Echo หัวใจประจำปี",
        },
      ]),
      careChecklist: JSON.stringify([
        "ชั่งน้ำหนักและคุมปริมาณอาหารเป็นกรัมต่อมื้ออย่างเคร่งครัดหลังทำหมัน",
      ]),
      updatedByRole: "VET",
    },
  });

  await prisma.breed.create({
    data: {
      species: "CAT",
      nameTh: "แมวไทย / พันธุ์ผสมขนสั้น",
      nameEn: "Thai Domestic Shorthair",
      sizeCategory: "MEDIUM",
      minWeightKg: 3.0,
      maxWeightKg: 5.0,
      lifespanYears: "14 - 18 ปี",
      overview:
        "แมวพื้นเมืองและพันธุ์ผสมที่มีภูมิคุ้มกันแข็งแรง คล่องแคล่ว ปรับตัวเก่ง แต่ยังพบปัญหานิ่วและโรคไตเรื้อรังสูงหากกินอาหารไม่เหมาะสม",
      nutritionNote:
        "เลือกอาหารที่มีโปรตีนจากเนื้อสัตว์เป็นหลัก โซเดียมต่ำ และเสริมความชื้นด้วยอาหารเปียกหรือน้ำสะอาดหลายจุด",
      geneticRisks: JSON.stringify([
        {
          name: "โรคทางเดินปัสสาวะส่วนล่างในแมว (FLUTD / นิ่ว)",
          severity: "MEDIUM",
          symptoms: "เข้ากระบะทรายบ่อย ปัสสาวะกะปริบกะปรอยหรือมีเลือดปน",
          prevention: "ควบคุมแร่ธาตุแมกนีเซียม/ฟอสฟอรัสในอาหาร และกระตุ้นการดื่มน้ำ",
        },
      ]),
      careChecklist: JSON.stringify([
        "ฉีดวัคซีนหลักและป้องกันปรสิตสม่ำเสมอแม้เลี้ยงระบบปิด",
      ]),
      updatedByRole: "VET",
    },
  });

  // 3. Commercial Food Products (Dogs & Cats)
  const dogFoodSalmonCare = await prisma.foodProduct.create({
    data: {
      brand: "Purina Pro Plan",
      name: "Adult Sensitive Skin & Stomach (Salmon & Mackarel) สูตรดูแลผิวหนังและคุมน้ำหนัก",
      species: "DOG",
      lifeStage: "ADULT",
      foodType: "DRY",
      kcalPerKg: 3580,
      proteinPct: 27.0,
      fatPct: 13.5,
      fiberPct: 4.0,
      bagSizeKg: 2.5,
      priceThb: 790,
      allergens: JSON.stringify(["fish"]),
      suitableConditions: JSON.stringify(["sensitive_skin", "weight_control", "digestive"]),
      contraindications: JSON.stringify([]),
      highlights: "ปราศจากโปรตีนไก่ ข้าวสาลี และข้าวโพด ใช้เนื้อปลาแซลมอนแท้ช่วยลดอาการคันผิวหนังและคุมพลังงานเหมาะสม",
      vetVerified: true,
      vetClinicalNote: "ปลอดภัยสำหรับสุนัขที่แพ้ไก่และธัญพืชกลูเตน สัดส่วนไขมัน 13.5% เหมาะกับสุนัขทำหมันที่ต้องการคุม BCS",
      verifiedById: vetUser.id,
    },
  });

  await prisma.foodProduct.create({
    data: {
      brand: "Buzz Netura",
      name: "Holistic Grain-Free Salmon & Pea (สุนัขโตทุกสายพันธุ์ เกรนฟรี)",
      species: "DOG",
      lifeStage: "ADULT",
      foodType: "DRY",
      kcalPerKg: 3520,
      proteinPct: 26.0,
      fatPct: 14.0,
      fiberPct: 4.5,
      bagSizeKg: 3.0,
      priceThb: 690,
      allergens: JSON.stringify(["fish"]),
      suitableConditions: JSON.stringify(["sensitive_skin", "weight_control"]),
      contraindications: JSON.stringify([]),
      highlights: "สูตร Holistic เกรนฟรี ไม่มีไก่ ไม่มีธัญพืชและถั่วเหลือง คุ้มค่างบประมาณต่อเดือนสูงมาก",
      vetVerified: true,
      vetClinicalNote: "ตัวเลือกความคุ้มค่าสูงสำหรับสุนัขแพ้ไก่และข้าวโพด พลังงานปานกลางช่วยคุมน้ำหนักได้ดี",
      verifiedById: vetUser.id,
    },
  });

  await prisma.foodProduct.create({
    data: {
      brand: "Hill's Science Diet",
      name: "Adult Lamb Meal & Brown Rice (สูตรเนื้อแกะและข้าวกล้อง บำรุงผิวและข้อ)",
      species: "DOG",
      lifeStage: "ADULT",
      foodType: "DRY",
      kcalPerKg: 3660,
      proteinPct: 21.5,
      fatPct: 14.2,
      fiberPct: 3.5,
      bagSizeKg: 3.0,
      priceThb: 1090,
      allergens: JSON.stringify(["lamb"]),
      suitableConditions: JSON.stringify(["sensitive_skin", "joint", "digestive"]),
      contraindications: JSON.stringify([]),
      highlights: "โปรตีนเดี่ยวจากเนื้อแกะ ปราศจากโปรตีนไก่และกลูเตนข้าวสาลี ย่อยง่าย เสริม Omega-6 และวิตามินอี",
      vetVerified: true,
      vetClinicalNote: "เหมาะกับสุนัขที่แพ้ทั้งไก่และปลาทะเล โภชนาการได้มาตรฐาน AAFCO",
      verifiedById: vetUser.id,
    },
  });

  await prisma.foodProduct.create({
    data: {
      brand: "Royal Canin",
      name: "Medium Light Weight Care (สูตรควบคุมน้ำหนักสุนัขพันธุ์กลาง)",
      species: "DOG",
      lifeStage: "ADULT",
      foodType: "DRY",
      kcalPerKg: 3320,
      proteinPct: 27.0,
      fatPct: 11.0,
      fiberPct: 10.5,
      bagSizeKg: 3.0,
      priceThb: 980,
      allergens: JSON.stringify(["chicken", "corn", "grain"]),
      suitableConditions: JSON.stringify(["weight_control", "joint"]),
      contraindications: JSON.stringify([]),
      highlights: "ลดไขมันเหลือ 11% เสริมใยอาหารให้อิ่มนาน พร้อมแอล-คาร์นิทีนเร่งการเผาผลาญ (มีส่วนผสมของไก่และข้าวโพด)",
      vetVerified: true,
      vetClinicalNote: "ลดน้ำหนักได้ผลดีมาก แต่ห้ามใช้ในสุนัขที่มีประวัติแพ้โปรตีนไก่หรือข้าวโพด",
      verifiedById: vetUser.id,
    },
  });

  await prisma.foodProduct.create({
    data: {
      brand: "Royal Canin",
      name: "Maxi Joint & Coat Adult (สูตรสุนัขพันธุ์ใหญ่ บำรุงข้อสะโพก)",
      species: "DOG",
      lifeStage: "ADULT",
      foodType: "DRY",
      kcalPerKg: 3820,
      proteinPct: 26.0,
      fatPct: 17.0,
      fiberPct: 2.5,
      bagSizeKg: 10.0,
      priceThb: 2350,
      allergens: JSON.stringify(["chicken", "corn", "grain"]),
      suitableConditions: JSON.stringify(["joint"]),
      contraindications: JSON.stringify(["kidney"]),
      highlights: "เสริมคอลลาเจนและ EPA/DHA เข้มข้นรองรับน้ำหนักตัวสุนัขพันธุ์ใหญ่ เช่น โกลเด้น รีทรีฟเวอร์",
      vetVerified: true,
      vetClinicalNote: "ขนาดถุง 10 กก. ช่วยประหยัดต้นทุนรายเดือนสำหรับสุนัขหนัก 25 กก. ขึ้นไป",
      verifiedById: vetUser.id,
    },
  });

  await prisma.foodProduct.create({
    data: {
      brand: "SmartHeart Gold",
      name: "Puppy Lamb & Rice (สูตรลูกสุนัขเติบโต เนื้อแกะและข้าว)",
      species: "DOG",
      lifeStage: "JUNIOR",
      foodType: "DRY",
      kcalPerKg: 3920,
      proteinPct: 28.0,
      fatPct: 18.0,
      fiberPct: 3.0,
      bagSizeKg: 3.0,
      priceThb: 650,
      allergens: JSON.stringify(["lamb", "egg"]),
      suitableConditions: JSON.stringify(["digestive", "sensitive_skin"]),
      contraindications: JSON.stringify(["kidney", "weight_control"]),
      highlights: "เสริม DHA จากน้ำมันปลาทะเลพัฒนาสมองลูกสุนัข ปราศจากข้าวโพดและข้าวสาลี",
      vetVerified: false,
      vetClinicalNote: null,
      verifiedById: null,
    },
  });

  await prisma.foodProduct.create({
    data: {
      brand: "Purina Pro Plan",
      name: "Bright Mind Senior 7+ Salmon & Rice (สูตรสุนัขสูงวัย บำรุงสมองและข้อต่อ)",
      species: "DOG",
      lifeStage: "SENIOR",
      foodType: "DRY",
      kcalPerKg: 3420,
      proteinPct: 28.0,
      fatPct: 12.5,
      fiberPct: 4.5,
      bagSizeKg: 2.5,
      priceThb: 890,
      allergens: JSON.stringify(["fish"]),
      suitableConditions: JSON.stringify(["joint", "weight_control", "sensitive_skin", "heart"]),
      contraindications: JSON.stringify([]),
      highlights: "สูตรเฉพาะสุนัขอายุ 7 ปีขึ้นไป ปราศจากโปรตีนไก่และข้าวโพด เสริม MCTs และกลูโคซามีนบำรุงข้อต่อ",
      vetVerified: true,
      vetClinicalNote: "ลดภาระข้อต่อและคุมพลังงานเหมาะกับสุนัขสูงวัย ปลอดภัยต่อสุนัขที่แพ้ไก่และกลูเตน",
      verifiedById: vetUser.id,
    },
  });

  await prisma.foodProduct.create({
    data: {
      brand: "Buzz Netura",
      name: "Holistic All Life Stages Salmon & Sweet Potato (สุนัขทุกช่วงวัย เกรนฟรี)",
      species: "DOG",
      lifeStage: "ALL_STAGES",
      foodType: "DRY",
      kcalPerKg: 3550,
      proteinPct: 26.5,
      fatPct: 14.0,
      fiberPct: 4.2,
      bagSizeKg: 3.0,
      priceThb: 720,
      allergens: JSON.stringify(["fish"]),
      suitableConditions: JSON.stringify(["sensitive_skin", "digestive", "joint"]),
      contraindications: JSON.stringify([]),
      highlights: "สูตรเกรนฟรีรองรับสุนัขทุกช่วงวัยตั้งแต่โตเต็มวัยจนถึงสูงวัย ปลอดไก่และธัญพืช",
      vetVerified: true,
      vetClinicalNote: "เหมาะกับบ้านที่เลี้ยงสุนัขหลายช่วงวัยและต้องการสูตรปลอดโปรตีนไก่ในงบคุ้มค่า",
      verifiedById: vetUser.id,
    },
  });

  // Cat Foods
  const catFoodKaniva = await prisma.foodProduct.create({
    data: {
      brand: "Kaniva",
      name: "Indoor Sterilized Salmon, Tuna & Rice (สูตรแมวเลี้ยงในบ้านทำหมัน ดูแลไตและปัสสาวะ)",
      species: "CAT",
      lifeStage: "ADULT",
      foodType: "DRY",
      kcalPerKg: 3620,
      proteinPct: 32.0,
      fatPct: 12.5,
      fiberPct: 5.0,
      bagSizeKg: 2.8,
      priceThb: 550,
      allergens: JSON.stringify(["fish"]),
      suitableConditions: JSON.stringify(["urinary", "weight_control", "sensitive_skin", "hairball"]),
      contraindications: JSON.stringify([]),
      highlights: "ไม่มีข้าวโพด ไม่มีกลูเตน โซเดียมต่ำช่วยลดความเสี่ยงโรคไตและนิ่ว พร้อม Omega-3 บำรุงข้อและขน",
      vetVerified: true,
      vetClinicalNote: "ควบคุมโซเดียมและแมกนีเซียมได้ดี ราคาประหยัด เหมาะสำหรับแมวโตทำหมันในบ้าน",
      verifiedById: vetUser.id,
    },
  });

  await prisma.foodProduct.create({
    data: {
      brand: "Hill's Science Diet",
      name: "Adult Urinary Hairball Control (ดูแลทางเดินปัสสาวะและก้อนขน)",
      species: "CAT",
      lifeStage: "ADULT",
      foodType: "DRY",
      kcalPerKg: 3680,
      proteinPct: 31.5,
      fatPct: 15.0,
      fiberPct: 7.2,
      bagSizeKg: 1.58,
      priceThb: 720,
      allergens: JSON.stringify(["chicken", "grain"]),
      suitableConditions: JSON.stringify(["urinary", "hairball", "joint"]),
      contraindications: JSON.stringify([]),
      highlights: "ควบคุมระดับแมกนีเซียมอย่างแม่นยำดูแลระบบปัสสาวะทั้งระบบ พร้อมใยอาหารธรรมชาติลดก้อนขน",
      vetVerified: true,
      vetClinicalNote: "แนะนำสูงสำหรับแมวสก็อตติช โฟลด์ และเปอร์เซียที่ไม่มีประวัติแพ้โปรตีนไก่",
      verifiedById: vetUser.id,
    },
  });

  await prisma.foodProduct.create({
    data: {
      brand: "Purina Pro Plan",
      name: "Housecat Sterilised/Weight Loss Salmon & Tuna (คุมน้ำหนักและดูแลข้อ-ปัสสาวะ)",
      species: "CAT",
      lifeStage: "ADULT",
      foodType: "DRY",
      kcalPerKg: 3510,
      proteinPct: 36.0,
      fatPct: 11.5,
      fiberPct: 5.5,
      bagSizeKg: 2.5,
      priceThb: 890,
      allergens: JSON.stringify(["fish", "grain"]),
      suitableConditions: JSON.stringify(["weight_control", "urinary", "joint", "hairball"]),
      contraindications: JSON.stringify(["kidney"]),
      highlights: "โปรตีนสูง 36% รักษามวลกล้ามเนื้อ ไขมันต่ำเพียง 11.5% เสริมโพรไบโอติกมีชีวิตและโอเมก้าดูแลข้อต่อ",
      vetVerified: true,
      vetClinicalNote: "เหมาะมากสำหรับแมวโครงสร้างเสี่ยงข้อเสื่อมอย่าง Scottish Fold เพื่อคุมน้ำหนักไม่ให้กดทับข้อ",
      verifiedById: vetUser.id,
    },
  });

  await prisma.foodProduct.create({
    data: {
      brand: "Royal Canin",
      name: "Veterinary Renal Feline (อาหารประกอบการรักษาโรคไตเรื้อรังในแมว)",
      species: "CAT",
      lifeStage: "SENIOR",
      foodType: "PRESCRIPTION",
      kcalPerKg: 3920,
      proteinPct: 23.0,
      fatPct: 17.0,
      fiberPct: 4.6,
      bagSizeKg: 2.0,
      priceThb: 960,
      allergens: JSON.stringify(["chicken", "corn", "soy"]),
      suitableConditions: JSON.stringify(["kidney", "heart"]),
      contraindications: JSON.stringify([]),
      highlights: "จำกัดปริมาณฟอสฟอรัสต่ำพิเศษและปรับระดับโปรตีนคุณภาพสูงลดของเสียคั่งในกระแสเลือด",
      vetVerified: true,
      vetClinicalNote: "ใช้สำหรับแมวสูงวัยหรือแมวที่ตรวจพบค่าไตสูง (IRIS Stage 2-4) ภายใต้การดูแลของสัตวแพทย์",
      verifiedById: vetUser.id,
    },
  });

  await prisma.foodProduct.create({
    data: {
      brand: "Kaniva",
      name: "Indoor Senior 7+ Salmon, Tuna & Rice (สูตรแมวสูงวัย โซเดียมต่ำ ดูแลข้อและไต)",
      species: "CAT",
      lifeStage: "SENIOR",
      foodType: "DRY",
      kcalPerKg: 3480,
      proteinPct: 30.0,
      fatPct: 11.5,
      fiberPct: 5.5,
      bagSizeKg: 2.8,
      priceThb: 590,
      allergens: JSON.stringify(["fish"]),
      suitableConditions: JSON.stringify(["urinary", "kidney", "joint", "weight_control", "hairball"]),
      contraindications: JSON.stringify([]),
      highlights: "เม็ดนิ่มเคี้ยวง่ายสำหรับแมวสูงวัย 7 ปีขึ้นไป โซเดียมและฟอสฟอรัสสมดุล ไม่มีข้าวโพดและกลูเตน",
      vetVerified: true,
      vetClinicalNote: "สูตรทั่วไปสำหรับแมวสูงวัยที่สุขภาพดีหรือต้องการควบคุมโซเดียม-ไขมัน",
      verifiedById: vetUser.id,
    },
  });

  await prisma.foodProduct.create({
    data: {
      brand: "Petheria",
      name: "Holistic Kitten & Mother Duck & Salmon (สูตรลูกแมวเกรนฟรี รอรับรองโดยสัตวแพทย์)",
      species: "CAT",
      lifeStage: "JUNIOR",
      foodType: "DRY",
      kcalPerKg: 4050,
      proteinPct: 38.0,
      fatPct: 19.0,
      fiberPct: 2.8,
      bagSizeKg: 1.5,
      priceThb: 590,
      allergens: JSON.stringify(["fish", "egg"]),
      suitableConditions: JSON.stringify(["sensitive_skin", "digestive"]),
      contraindications: JSON.stringify(["kidney", "weight_control"]),
      highlights: "โปรตีนจากเป็ดและปลาแซลมอน ปราศจากไก่ นม และธัญพืช เสริมทอรีนและโคลอสตรุม",
      vetVerified: false,
      vetClinicalNote: null,
      verifiedById: null,
    },
  });

  // 4. Vaccine Templates (Dogs & Cats)
  const dogVaxCombined = await prisma.vaccineTemplate.create({
    data: {
      species: "DOG",
      nameTh: "วัคซีนรวมสุนัข 5 โรค (DHPPi)",
      nameEn: "Canine 5-in-1 Core Vaccine (DHPPi+L)",
      isCore: true,
      recommendedAgeWeeks: 8,
      boosterIntervalMonths: 12,
      description: "ป้องกันโรคหัดสุนัข ลำไส้อักเสบพาร์โวไวรัส ตับอักเสบ หวัดหลอดลมอักเสบ และโรคฉี่หนู",
      estimatedCostThb: 450,
    },
  });

  const dogVaxRabies = await prisma.vaccineTemplate.create({
    data: {
      species: "DOG",
      nameTh: "วัคซีนป้องกันโรคพิษสุนัขบ้า",
      nameEn: "Rabies Vaccine (Canine)",
      isCore: true,
      recommendedAgeWeeks: 12,
      boosterIntervalMonths: 12,
      description: "วัคซีนบังคับตามกฎหมาย ป้องกันโรคพิษสุนัขบ้าซึ่งติดต่อสู่คนและสัตว์เลี้ยงลูกด้วยนมได้",
      estimatedCostThb: 200,
    },
  });

  const dogParasite = await prisma.vaccineTemplate.create({
    data: {
      species: "DOG",
      nameTh: "ป้องกันเห็บหมัดและพยาธิหนอนหัวใจ",
      nameEn: "Flea, Tick & Heartworm Prevention",
      isCore: true,
      recommendedAgeWeeks: 8,
      boosterIntervalMonths: 3,
      description: "ป้องกันพยาธิเม็ดเลือดจากเห็บหมัดและพยาธิหนอนหัวใจจากยุง (แบบเคี้ยวหรือหยดหลังทุก 1-3 เดือน)",
      estimatedCostThb: 590,
    },
  });

  await prisma.vaccineTemplate.create({
    data: {
      species: "DOG",
      nameTh: "วัคซีนป้องกันโรคหลอดลมอักเสบติดต่อ (Kennel Cough)",
      nameEn: "Bordetella / Kennel Cough Vaccine",
      isCore: false,
      recommendedAgeWeeks: 16,
      boosterIntervalMonths: 12,
      description: "วัคซีนทางเลือก แนะนำสำหรับสุนัขที่ไปคาเฟ่สัตว์เลี้ยง โรงแรมสุนัข หรืออาบน้ำตัดขนนอกบ้านเป็นประจำ",
      estimatedCostThb: 420,
    },
  });

  const catVaxFvrcp = await prisma.vaccineTemplate.create({
    data: {
      species: "CAT",
      nameTh: "วัคซีนรวมแมว หัดและหวัดแมว (FVRCP)",
      nameEn: "Feline Core Vaccine (FVRCP)",
      isCore: true,
      recommendedAgeWeeks: 8,
      boosterIntervalMonths: 12,
      description: "ป้องกันโรคหัดแมว (Panleukopenia) และโรคระบบทางเดินหายใจส่วนต้นจากไวรัสเฮอร์ปีส์และแคลิไซ",
      estimatedCostThb: 420,
    },
  });

  const catVaxRabies = await prisma.vaccineTemplate.create({
    data: {
      species: "CAT",
      nameTh: "วัคซีนป้องกันโรคพิษสุนัขบ้าในแมว",
      nameEn: "Rabies Vaccine (Feline)",
      isCore: true,
      recommendedAgeWeeks: 12,
      boosterIntervalMonths: 12,
      description: "วัคซีนหลักป้องกันโรคพิษสุนัขบ้า จำเป็นแม้เลี้ยงแมวระบบปิดในคอนโดหรือบ้าน",
      estimatedCostThb: 200,
    },
  });

  const catVaxFelv = await prisma.vaccineTemplate.create({
    data: {
      species: "CAT",
      nameTh: "วัคซีนป้องกันโรคลิวคีเมียในแมว (FeLV)",
      nameEn: "Feline Leukemia Virus Vaccine (FeLV)",
      isCore: false,
      recommendedAgeWeeks: 12,
      boosterIntervalMonths: 12,
      description: "ป้องกันไวรัสลิวคีเมียที่กดภูมิคุ้มกันและก่อมะเร็งต่อมน้ำเหลือง (ต้องตรวจเลือดว่าผลเป็นลบก่อนฉีด)",
      estimatedCostThb: 480,
    },
  });

  await prisma.vaccineTemplate.create({
    data: {
      species: "CAT",
      nameTh: "หยดหลังป้องกันไรหู หมัด และพยาธิหนอนหัวใจแมว",
      nameEn: "Broad-Spectrum Feline Parasite Spot-on",
      isCore: true,
      recommendedAgeWeeks: 8,
      boosterIntervalMonths: 1,
      description: "ปกป้องพยาธิหนอนหัวใจจากยุงและปรสิตภายนอก-ภายในเป็นประจำทุกเดือน",
      estimatedCostThb: 320,
    },
  });

  // 5. Pets for Owner 1 (พิมพ์ชนก ใจดี)
  const now = new Date();
  const mochiBirth = new Date(now.getFullYear() - 2, now.getMonth() - 4, 15);
  const mochi = await prisma.pet.create({
    data: {
      ownerId: owner1.id,
      name: "น้องโมจิ (Mochi)",
      species: "DOG",
      breedId: frenchBulldog.id,
      gender: "MALE",
      birthDate: mochiBirth,
      weightKg: 13.2,
      bcsScore: 6,
      isNeutered: true,
      activityLevel: "LOW",
      mealsPerDay: 2,
      allergies: JSON.stringify(["chicken", "grain", "corn"]),
      chronicConditions: JSON.stringify(["sensitive_skin", "weight_control"]),
      monthlyBudgetThb: 1400,
      selectedFoodId: dogFoodSalmonCare.id,
      avatarEmoji: "DOG",
      microchipNo: "900115001284930",
      coatColor: "Fawn (น้ำตาลอ่อนหน้ากากดำ)",
      bloodType: "DEA 1.1 Positive",
      primaryClinic: "โรงพยาบาลสัตว์ทองหล่อ",
      clinicPhone: "02-079-9999",
      notes: "แพ้เนื้อไก่และข้าวโพดชัดเจน (กินแล้วคันอุ้งเท้าและหูแดง) กำลังลดน้ำหนักจาก 14.1 กก. เป้าหมายคือ 12.2 กก.",
    },
  });

  const katiBirth = new Date(now.getFullYear() - 3, now.getMonth() - 1, 10);
  const kati = await prisma.pet.create({
    data: {
      ownerId: owner1.id,
      name: "น้องกะทิ (Kati)",
      species: "CAT",
      breedId: scottishFold.id,
      gender: "FEMALE",
      birthDate: katiBirth,
      weightKg: 4.3,
      bcsScore: 5,
      isNeutered: true,
      activityLevel: "LOW",
      mealsPerDay: 3,
      allergies: JSON.stringify(["dairy"]),
      chronicConditions: JSON.stringify(["joint", "urinary", "hairball"]),
      monthlyBudgetThb: 950,
      selectedFoodId: catFoodKaniva.id,
      avatarEmoji: "CAT",
      microchipNo: "900115001938421",
      coatColor: "Silver Shaded Cream",
      bloodType: "Type A",
      primaryClinic: "คลินิกรักแมวเฉพาะทาง",
      clinicPhone: "02-712-4500",
      notes: "เลี้ยงระบบปิด 100% ตั้งน้ำพุไว้ 2 จุด เน้นคุมน้ำหนักเพื่อถนอมข้อสะโพกและขาหลัง",
    },
  });

  // Pet for Owner 2 (to test RBAC row-level isolation)
  await prisma.pet.create({
    data: {
      ownerId: owner2.id,
      name: "ลัคกี้ (Lucky)",
      species: "DOG",
      breedId: goldenRetriever.id,
      gender: "MALE",
      birthDate: new Date(now.getFullYear() - 4, 2, 20),
      weightKg: 31.5,
      bcsScore: 6,
      isNeutered: true,
      activityLevel: "MODERATE",
      mealsPerDay: 2,
      allergies: JSON.stringify([]),
      chronicConditions: JSON.stringify(["joint"]),
      monthlyBudgetThb: 2500,
      avatarEmoji: "DOG",
      notes: "ว่ายน้ำทุกวันอาทิตย์",
    },
  });

  // 6. Weight Logs for Mochi & Kati
  const monthsAgo = (m) => new Date(now.getFullYear(), now.getMonth() - m, 10);
  await prisma.weightLog.createMany({
    data: [
      { petId: mochi.id, weightKg: 14.1, bcsScore: 7, recordedAt: monthsAgo(3), note: "เริ่มปรับสูตรอาหารคุมแคลอรี" },
      { petId: mochi.id, weightKg: 13.8, bcsScore: 7, recordedAt: monthsAgo(2), note: "งดขนมที่มีแป้งและไก่" },
      { petId: mochi.id, weightKg: 13.5, bcsScore: 6, recordedAt: monthsAgo(1), note: "อาการคันอุ้งเท้าลดลงมาก" },
      { petId: mochi.id, weightKg: 13.2, bcsScore: 6, recordedAt: now, note: "น้ำหนักลดต่อเนื่อง สุขภาพดี" },
      { petId: kati.id, weightKg: 4.5, bcsScore: 5, recordedAt: monthsAgo(2), note: "ตรวจสุขภาพประจำปีปกติ" },
      { petId: kati.id, weightKg: 4.4, bcsScore: 5, recordedAt: monthsAgo(1), note: "กินน้ำจากน้ำพุได้ดี" },
      { petId: kati.id, weightKg: 4.3, bcsScore: 5, recordedAt: now, note: "หุ่นสมส่วน ข้อต่อเคลื่อนไหวปกติ" },
    ],
  });

  // 7. Vaccine Records for Mochi & Kati (Mix of Completed, Due Soon, Overdue)
  const addDays = (d, days) => new Date(d.getTime() + days * 24 * 60 * 60 * 1000);
  await prisma.vaccineRecord.createMany({
    data: [
      {
        petId: mochi.id,
        vaccineTemplateId: dogVaxCombined.id,
        administeredDate: addDays(now, -345),
        nextDueDate: addDays(now, 20), // Due soon!
        clinicName: "โรงพยาบาลสัตว์ทองหล่อ",
        vetNote: "ไม่มีอาการแพ้วัคซีน นัดกระตุ้นประจำปีเดือนหน้า",
        costPaidThb: 450,
      },
      {
        petId: mochi.id,
        vaccineTemplateId: dogVaxRabies.id,
        administeredDate: addDays(now, -180),
        nextDueDate: addDays(now, 185), // Completed & valid
        clinicName: "โรงพยาบาลสัตว์ทองหล่อ",
        vetNote: "ออกเหรียญประจำตัววัคซีนพิษสุนัขบ้าเรียบร้อย",
        costPaidThb: 200,
      },
      {
        petId: mochi.id,
        vaccineTemplateId: dogParasite.id,
        administeredDate: addDays(now, -98),
        nextDueDate: addDays(now, -8), // Overdue by 8 days!
        clinicName: "ให้ยาเคี้ยวป้องกันเห็บหมัดที่บ้าน",
        vetNote: "ครบกำหนดโดสถัดไป",
        costPaidThb: 590,
      },
      {
        petId: kati.id,
        vaccineTemplateId: catVaxFvrcp.id,
        administeredDate: addDays(now, -210),
        nextDueDate: addDays(now, 155),
        clinicName: "คลินิกรักแมวเฉพาะทาง",
        vetNote: "สุขภาพแข็งแรง อุณหภูมิปกติ",
        costPaidThb: 420,
      },
      {
        petId: kati.id,
        vaccineTemplateId: catVaxRabies.id,
        administeredDate: addDays(now, -352),
        nextDueDate: addDays(now, 13), // Due soon
        clinicName: "คลินิกรักแมวเฉพาะทาง",
        vetNote: "ใช้วัคซีนชนิดไร้สารสื่อ (Purevax)",
        costPaidThb: 250,
      },
      {
        petId: kati.id,
        vaccineTemplateId: catVaxFelv.id,
        administeredDate: addDays(now, -210),
        nextDueDate: addDays(now, 155),
        clinicName: "คลินิกรักแมวเฉพาะทาง",
        vetNote: "ผลตรวจชุดเทสต์ FeLV/FIV เป็นลบก่อนฉีด",
        costPaidThb: 480,
      },
    ],
  });

  // 8. Care Reminders & Triage Cases (OurVet AI features)
  await prisma.careReminder.createMany({
    data: [
      {
        petId: mochi.id,
        category: "MEDICATION",
        title: "ให้ยาเคี้ยวป้องกันเห็บหมัดและพยาธิหนอนหัวใจ (NexGard)",
        dueDate: addDays(now, 1),
        timeLabel: "09:00",
        isCompleted: false,
      },
      {
        petId: mochi.id,
        category: "GROOMING",
        title: "เช็ดร่องแก้มและทำความสะอาดช่องหูด้วยน้ำยาสูตรอ่อนโยน",
        dueDate: now,
        timeLabel: "18:30",
        isCompleted: false,
      },
      {
        petId: kati.id,
        category: "MEDICATION",
        title: "ป้อนวิตามินบำรุงข้อต่อ (Antinol / Omega-3)",
        dueDate: now,
        timeLabel: "08:30",
        isCompleted: true,
      },
      {
        petId: kati.id,
        category: "CHECKUP",
        title: "ตรวจค่าไตและอัลตราซาวด์หัวใจประจำปี (คัดกรอง HCM/PKD)",
        dueDate: addDays(now, 14),
        timeLabel: "10:30",
        isCompleted: false,
      },
    ],
  });

  await prisma.triageCase.createMany({
    data: [
      {
        petId: mochi.id,
        userId: owner1.id,
        scanMode: "SYMPTOM",
        category: "ear",
        symptomNote: "ใบหูด้านในแดงเล็กน้อยและสะบัดหัวช่วงเย็น ไม่มีหนองไหล",
        urgencyLevel: "VET_SOON",
        aiAssessment:
          "การประเมินเบื้องต้น: พบแนวโน้มช่องหูชั้นนอกอักเสบระยะเริ่มต้น (Otitis Externa) ซึ่งพบบ่อยใน French Bulldog ที่มีภูมิแพ้ผิวหนัง\nแนวโน้มสาเหตุที่เป็นไปได้: แพ้อาหารหรือสิ่งแวดล้อม, ยีสต์ Malassezia ในช่องหู\nการดูแลเบื้องต้น: งดแคะหูด้วยคัตตอนบัด ห้ามหยอดน้ำส้มสายชูหรือแอลกอฮอล์\nสัญญาณที่ต้องพบสัตวแพทย์ทันที: หัวเอียง เดินเซ หรือมีของเหลวกลิ่นเหม็นรุนแรง",
        vetStatus: "PENDING",
      },
      {
        petId: mochi.id,
        userId: owner1.id,
        scanMode: "FOOD_LABEL",
        category: "food_label",
        symptomNote: "ขนมขัดฟันสุนัข ส่วนผสม: Wheat Starch, Glycerin, Poultry By-Product Meal, Corn Gluten",
        urgencyLevel: "UNSAFE_FOOD",
        aiAssessment:
          "สรุปผล: ห้ามให้น้องโมจิรับประทานขนมชิ้นนี้โดยเด็ดขาด\nส่วนผสมและสารก่อภูมิแพ้ที่พบ: Poultry By-Product Meal (โปรตีนสัตว์ปีกและไก่), Wheat Starch (กลูเตนข้าวสาลี), Corn Gluten (ข้าวโพด)\nคำแนะนำสำหรับน้องโมจิ: ตรงกับประวัติสารก่อภูมิแพ้ของน้องทั้ง 3 ชนิด แนะนำเปลี่ยนเป็นขนมปลาแซลมอนอบแห้ง 100% แทน",
        vetStatus: "REVIEWED",
        vetReviewNote:
          "ยืนยันตามผลการคัดกรองเบื้องต้นค่ะ คำว่า Poultry Meal มักมีโปรตีนไก่เป็นหลัก ซึ่งกระตุ้นอาการคันอุ้งเท้าและหูอักเสบของน้องโมจิได้โดยตรง ควรงดทันทีค่ะ",
        reviewedById: vetUser.id,
      },
    ],
  });

  // 9. Realistic Pet Owner Reviews (Displayed on Landing Marquee)
  await prisma.userReview.createMany({
    data: [
      {
        userId: owner1.id,
        authorName: owner1.name,
        petLabel: "เจ้าของน้องโมจิ",
        breedLabel: "French Bulldog",
        rating: 5,
        comment:
          "น้องโมจิแพ้ไก่กับกลูเตน พอใช้ระบบคัดกรองสารแพ้และตวงกรัมอาหารตามเกณฑ์ BCS น้ำหนักลงจาก 14.1 เหลือ 13.2 กก. อาการคันอุ้งเท้าและหูลดลงชัดเจนค่ะ",
      },
      {
        userId: owner2.id,
        authorName: owner2.name,
        petLabel: "เจ้าของน้องคอร์กี้",
        breedLabel: "Pembroke Welsh Corgi",
        rating: 5,
        comment:
          "คุมแคลอรีและน้ำหนักไม่ให้เกินเกณฑ์ได้ง่ายขึ้นมากครับ มีกราฟเทียบช่วงมาตรฐานสายพันธุ์ให้ดูชัดๆ ช่วยลดความเสี่ยงเรื่องกระดูกสันหลังได้เยอะ",
      },
      {
        userId: null,
        authorName: "กมลชนก วรโชติ",
        petLabel: "เจ้าของน้องชาไทย",
        breedLabel: "Pomeranian",
        rating: 5,
        comment:
          "ส่งฉลากขนมให้คัดกรองสารแพ้แล้วมีสัตวแพทย์มาช่วยตรวจยืนยันซ้ำ อุ่นใจกว่าหาข้อมูลเองเยอะเลย แถมเทียบงบค่าอาหารต่อเดือนได้ครบในหน้าเดียว",
      },
      {
        userId: null,
        authorName: "วรพล ตั้งมั่น",
        petLabel: "เจ้าของน้องถุงเงิน",
        breedLabel: "Scottish Fold",
        rating: 5,
        comment:
          "ชอบสมุดวัคซีนกับปฏิทินแจ้งเตือนมากครับ ระบบคำนวณวันฉีดเข็มกระตุ้นถัดไปให้อัตโนมัติ และเตือนป้อนวิตามินบำรุงข้อต่อไม่เคยลืมเลย",
      },
      {
        userId: null,
        authorName: "ศศิธร เจริญสุข",
        petLabel: "เจ้าของน้องบัดดี้",
        breedLabel: "Golden Retriever",
        rating: 4,
        comment:
          "ที่บ้านเลี้ยงทั้งหมาและแมว สลับดูเวชระเบียนในแถบซ้ายสะดวกมาก ตวงปริมาณอาหารเป็นกรัมต่อมื้อชัดเจน ควบคุมค่าใช้จ่ายรายเดือนได้ตรงงบจริงค่ะ",
      },
      {
        userId: null,
        authorName: "ณัฐวุฒิ พงษ์ไพศาล",
        petLabel: "เจ้าของน้องมิลค์",
        breedLabel: "British Shorthair",
        rating: 5,
        comment:
          "เข้าใช้งานผ่าน LINE ได้ทันที เก็บเลขไมโครชิป ประวัติแพ้อาหาร และชื่อคลินิกประจำไว้ในบัตรเวชระเบียน เวลาพาไปตรวจสุขภาพเปิดให้หมอดูได้เลย",
      },
    ],
  });

  console.log("Seed completed: Created Users (admin/vet/owner pass 1234), Breeds, Foods, Vaccines, Pets, Reminders, Triage Cases & Reviews.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

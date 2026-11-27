import { ActivityLevel, FoodProduct, LifeStage, Species } from "@prisma/client";
import { ALLERGEN_LABEL_MAP, BCS_DESCRIPTIONS, CONDITION_LABEL_MAP } from "./constants";
import { parseJsonArray } from "./prisma";

export interface NutritionInput {
  species: Species;
  weightKg: number;
  birthDate: Date;
  bcsScore: number;
  isNeutered: boolean;
  activityLevel: ActivityLevel;
  mealsPerDay: number;
  sizeCategory?: string;
}

export interface NutritionCalculationResult {
  ageMonths: number;
  ageText: string;
  lifeStage: LifeStage;
  lifeStageLabel: string;
  rerKcal: number;
  merKcal: number;
  baseFactor: number;
  bcsAdjustmentPct: number;
  bcsInfo: {
    title: string;
    detail: string;
    status: "UNDERWEIGHT" | "IDEAL" | "OVERWEIGHT" | "OBESE";
  };
  formulaExplanation: string;
}

export function calculateAgeMonths(birthDate: Date, referenceDate: Date = new Date()): number {
  const years = referenceDate.getFullYear() - birthDate.getFullYear();
  const months = referenceDate.getMonth() - birthDate.getMonth();
  const total = years * 12 + months;
  return Math.max(1, total);
}

export function formatAgeThai(ageMonths: number): string {
  if (ageMonths < 12) {
    return `${ageMonths} เดือน`;
  }
  const years = Math.floor(ageMonths / 12);
  const remMonths = ageMonths % 12;
  return remMonths > 0 ? `${years} ปี ${remMonths} เดือน` : `${years} ปี`;
}

export function determineLifeStage(
  species: Species,
  ageMonths: number,
  sizeCategory: string = "MEDIUM"
): LifeStage {
  if (ageMonths < 12) return "JUNIOR";
  if (species === "DOG") {
    const seniorThresholdMonths = sizeCategory === "LARGE" ? 84 : 96; // 7 yrs large, 8 yrs small/medium
    return ageMonths >= seniorThresholdMonths ? "SENIOR" : "ADULT";
  }
  // CAT
  return ageMonths >= 96 ? "SENIOR" : "ADULT";
}

export function getLifeStageLabel(stage: LifeStage, species?: Species): string {
  if (stage === "JUNIOR") {
    return species === "CAT" ? "ลูกแมว (Junior < 1 ปี)" : species === "DOG" ? "ลูกสุนัข (Junior < 1 ปี)" : "วัยเด็ก (Junior)";
  }
  if (stage === "ADULT") return "โตเต็มวัย (Adult)";
  if (stage === "SENIOR") return "สูงวัย (Senior 7-8 ปีขึ้นไป)";
  return "ทุกช่วงวัย (All Life Stages)";
}

export function calculatePetNutrition(input: NutritionInput): NutritionCalculationResult {
  const ageMonths = calculateAgeMonths(input.birthDate);
  const lifeStage = determineLifeStage(input.species, ageMonths, input.sizeCategory);

  // Veterinary Resting Energy Requirement: RER = 70 * (weightKg ^ 0.75)
  const rerRaw = 70 * Math.pow(Math.max(0.3, input.weightKg), 0.75);
  const rerKcal = Math.round(rerRaw);

  let baseFactor = 1.4;
  if (input.species === "DOG") {
    if (lifeStage === "JUNIOR") {
      baseFactor = ageMonths <= 4 ? 2.5 : 2.0;
    } else if (lifeStage === "SENIOR") {
      baseFactor = input.activityLevel === "HIGH" ? 1.5 : input.activityLevel === "MODERATE" ? 1.3 : 1.15;
    } else {
      // ADULT DOG
      if (input.isNeutered) {
        baseFactor = input.activityLevel === "HIGH" ? 1.8 : input.activityLevel === "MODERATE" ? 1.6 : 1.35;
      } else {
        baseFactor = input.activityLevel === "HIGH" ? 2.0 : input.activityLevel === "MODERATE" ? 1.8 : 1.5;
      }
    }
  } else {
    // CAT
    if (lifeStage === "JUNIOR") {
      baseFactor = 2.5;
    } else if (lifeStage === "SENIOR") {
      baseFactor = input.activityLevel === "HIGH" ? 1.3 : input.activityLevel === "MODERATE" ? 1.15 : 1.05;
    } else {
      // ADULT CAT
      if (input.isNeutered) {
        baseFactor = input.activityLevel === "HIGH" ? 1.4 : input.activityLevel === "MODERATE" ? 1.2 : 1.0;
      } else {
        baseFactor = input.activityLevel === "HIGH" ? 1.6 : input.activityLevel === "MODERATE" ? 1.4 : 1.2;
      }
    }
  }

  const clampedBcs = Math.min(9, Math.max(1, Math.round(input.bcsScore)));
  const bcsInfo = BCS_DESCRIPTIONS[clampedBcs] || BCS_DESCRIPTIONS[5];

  let bcsAdjustmentPct = 0;
  if (bcsInfo.status === "UNDERWEIGHT") bcsAdjustmentPct = 15;
  else if (bcsInfo.status === "OVERWEIGHT") bcsAdjustmentPct = -15;
  else if (bcsInfo.status === "OBESE") bcsAdjustmentPct = -25;

  const adjustedFactor = baseFactor * (1 + bcsAdjustmentPct / 100);
  const merKcal = Math.round(rerRaw * adjustedFactor);

  const adjText =
    bcsAdjustmentPct === 0
      ? "ไม่ปรับเพิ่ม/ลด (BCS สมส่วน)"
      : bcsAdjustmentPct > 0
      ? `ปรับเพิ่ม +${bcsAdjustmentPct}% เพื่อเสริมมวลกาย (BCS ${clampedBcs}/9)`
      : `ปรับลด ${bcsAdjustmentPct}% เพื่อควบคุมน้ำหนัก (BCS ${clampedBcs}/9)`;

  return {
    ageMonths,
    ageText: formatAgeThai(ageMonths),
    lifeStage,
    lifeStageLabel: getLifeStageLabel(lifeStage, input.species),
    rerKcal,
    merKcal,
    baseFactor: Number(baseFactor.toFixed(2)),
    bcsAdjustmentPct,
    bcsInfo,
    formulaExplanation: `RER (${rerKcal} kcal) × ตัวคูณพื้นฐาน ${baseFactor} (${adjText}) = ${merKcal} kcal/วัน`,
  };
}

export interface RecommendedFoodResult {
  food: FoodProduct;
  allergensList: string[];
  suitableList: string[];
  matchedConditions: string[];
  gramsPerDay: number;
  gramsPerMeal: number;
  daysPerBag: number;
  costPerDayThb: number;
  monthlyCostThb: number;
  withinBudget: boolean;
  budgetDiffThb: number;
  matchScore: number;
}

export interface ExcludedFoodResult {
  food: FoodProduct;
  reasons: string[];
}

export function evaluateFoodsForPet(params: {
  foods: FoodProduct[];
  species: Species;
  lifeStage: LifeStage;
  merKcal: number;
  mealsPerDay: number;
  petAllergies: string[];
  petConditions: string[];
  monthlyBudgetThb: number;
}): {
  recommended: RecommendedFoodResult[];
  excluded: ExcludedFoodResult[];
} {
  const recommended: RecommendedFoodResult[] = [];
  const excluded: ExcludedFoodResult[] = [];

  const speciesFoods = params.foods.filter((f) => f.species === params.species);

  for (const food of speciesFoods) {
    const foodAllergens = parseJsonArray<string>(food.allergens);
    const foodSuitable = parseJsonArray<string>(food.suitableConditions);
    const foodContra = parseJsonArray<string>(food.contraindications);

    const reasons: string[] = [];

    // 1. Check Allergens (100% Strict Safety Filter)
    const triggeredAllergens = foodAllergens.filter((a) => params.petAllergies.includes(a));
    if (triggeredAllergens.length > 0) {
      const names = triggeredAllergens.map((a) => ALLERGEN_LABEL_MAP[a] || a).join(", ");
      reasons.push(`มีส่วนผสมที่แพ้: ${names}`);
    }

    // 2. Check Medical Contraindications
    const triggeredContra = foodContra.filter((c) => params.petConditions.includes(c));
    if (triggeredContra.length > 0) {
      const names = triggeredContra.map((c) => CONDITION_LABEL_MAP[c] || c).join(", ");
      reasons.push(`ข้อควรระวังทางคลินิก (ไม่เหมาะกับภาวะ ${names})`);
    }

    // 3. Check Life Stage mismatch
    if (food.lifeStage !== "ALL_STAGES" && food.lifeStage !== params.lifeStage) {
      reasons.push(
        `สูตรสำหรับ${getLifeStageLabel(food.lifeStage)} (ไม่ตรงกับช่วงวัยปัจจุบัน: ${getLifeStageLabel(params.lifeStage)})`
      );
    }

    if (reasons.length > 0) {
      excluded.push({ food, reasons });
      continue;
    }

    const gramsPerDay = Math.max(15, Math.round((params.merKcal / food.kcalPerKg) * 1000));
    const meals = Math.max(1, params.mealsPerDay);
    const gramsPerMeal = Math.round(gramsPerDay / meals);
    const daysPerBag = Number(((food.bagSizeKg * 1000) / gramsPerDay).toFixed(1));
    const costPerDayThb = food.priceThb / daysPerBag;
    const monthlyCostThb = Math.round(costPerDayThb * 30);
    const withinBudget = monthlyCostThb <= params.monthlyBudgetThb;
    const budgetDiffThb = params.monthlyBudgetThb - monthlyCostThb;

    const matchedConditions = foodSuitable.filter((c) => params.petConditions.includes(c));

    let matchScore = 50;
    if (food.vetVerified) matchScore += 20;
    if (withinBudget) matchScore += 20;
    if (food.lifeStage === params.lifeStage) matchScore += 5;
    matchScore += matchedConditions.length * 15;

    recommended.push({
      food,
      allergensList: foodAllergens,
      suitableList: foodSuitable,
      matchedConditions,
      gramsPerDay,
      gramsPerMeal,
      daysPerBag,
      costPerDayThb: Number(costPerDayThb.toFixed(1)),
      monthlyCostThb,
      withinBudget,
      budgetDiffThb,
      matchScore,
    });
  }

  recommended.sort((a, b) => b.matchScore - a.matchScore || a.monthlyCostThb - b.monthlyCostThb);
  return { recommended, excluded };
}

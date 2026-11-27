import { GeneticRiskItem } from "@/lib/constants";
import {
  ExcludedFoodResult,
  NutritionCalculationResult,
  RecommendedFoodResult,
} from "@/lib/nutrition";

export interface PetReminderItem {
  id: number;
  category: string;
  title: string;
  dueDate: string;
  timeLabel: string;
  isCompleted: boolean;
}

export interface PetTriageCaseItem {
  id: number;
  scanMode: string;
  category: string;
  symptomNote: string;
  imageDataUrl: string | null;
  urgencyLevel: string;
  aiAssessment: string;
  vetStatus: string;
  vetReviewNote: string | null;
  reviewedByName: string | null;
  createdAt: string;
}

export interface PetVaccineTimelineItem {
  templateId: number;
  nameTh: string;
  nameEn: string;
  description: string;
  recommendedAgeWeeks: number;
  isCore: boolean;
  boosterIntervalMonths: number;
  estimatedCostThb: number;
  status: "OVERDUE" | "DUE_SOON" | "PROTECTED" | "NONE";
  daysUntilDue: number | null;
  nextDueDate: string | null;
  lastDate: string | null;
}

export interface PetVaccineRecordItem {
  id: number;
  vaccineTemplateId: number;
  vaccineNameTh: string;
  isCore: boolean;
  administeredDate: string;
  nextDueDate: string;
  clinicName: string | null;
  vetNote: string | null;
  costPaidThb: number | null;
}

export interface PetWeightPoint {
  id: number;
  weightKg: number;
  bcsScore: number;
  recordedAt: string;
}

export interface EnrichedPetProfile {
  id: number;
  name: string;
  species: "DOG" | "CAT";
  gender: string;
  birthDate: string;
  activityLevel: "LOW" | "MODERATE" | "HIGH";
  weightKg: number;
  bcsScore: number;
  isNeutered: boolean;
  mealsPerDay: number;
  monthlyBudgetThb: number;
  selectedFoodId: number | null;
  avatarEmoji: string;
  photoDataUrl: string | null;
  microchipNo: string | null;
  coatColor: string | null;
  bloodType: string | null;
  primaryClinic: string | null;
  clinicPhone: string | null;
  notes: string | null;
  allergies: string[];
  chronicConditions: string[];
  breed: {
    id: number;
    nameTh: string;
    nameEn: string;
    minWeightKg: number;
    maxWeightKg: number;
    lifespanYears: string;
    nutritionNote: string;
  };
  nutrition: NutritionCalculationResult;
  recommendedFoods: RecommendedFoodResult[];
  excludedFoods: ExcludedFoodResult[];
  vaccineTimeline: PetVaccineTimelineItem[];
  vaccineHistory: PetVaccineRecordItem[];
  geneticRisks: GeneticRiskItem[];
  careChecklist: string[];
  weightLogs: PetWeightPoint[];
  reminders: PetReminderItem[];
  triageCases: PetTriageCaseItem[];
}

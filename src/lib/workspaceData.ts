import { GeneticRiskItem } from "./constants";
import { getBangkokDateIso } from "./dateUtils";
import { calculatePetNutrition, evaluateFoodsForPet } from "./nutrition";
import { parseJsonArray, prisma } from "./prisma";
import { EnrichedPetProfile } from "@/types/petWorkspace";

export async function loadOwnerWorkspaceData(ownerId: number) {
  const [pets, allFoods, allVaccines] = await Promise.all([
    prisma.pet.findMany({
      where: { ownerId },
      include: {
        breed: true,
        vaccineRecords: {
          include: { vaccineTemplate: true },
          orderBy: { administeredDate: "desc" },
        },
        weightLogs: { orderBy: { recordedAt: "asc" } },
        careReminders: {
          orderBy: [{ isCompleted: "asc" }, { dueDate: "asc" }, { timeLabel: "asc" }],
        },
        triageCases: {
          include: { reviewedBy: { select: { name: true } } },
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: { createdAt: "asc" },
    }),
    prisma.foodProduct.findMany({ orderBy: { priceThb: "asc" } }),
    prisma.vaccineTemplate.findMany({
      orderBy: [{ isCore: "desc" }, { recommendedAgeWeeks: "asc" }],
    }),
  ]);

  const now = new Date();

  const enriched: EnrichedPetProfile[] = pets.map((pet) => {
    const allergies = parseJsonArray<string>(pet.allergies);
    const chronicConditions = parseJsonArray<string>(pet.chronicConditions);

    const nutrition = calculatePetNutrition({
      species: pet.species,
      weightKg: pet.weightKg,
      birthDate: pet.birthDate,
      bcsScore: pet.bcsScore,
      isNeutered: pet.isNeutered,
      activityLevel: pet.activityLevel,
      mealsPerDay: pet.mealsPerDay,
      sizeCategory: pet.breed.sizeCategory,
    });

    const { recommended, excluded } = evaluateFoodsForPet({
      foods: allFoods,
      species: pet.species,
      lifeStage: nutrition.lifeStage,
      merKcal: nutrition.merKcal,
      mealsPerDay: pet.mealsPerDay,
      petAllergies: allergies,
      petConditions: chronicConditions,
      monthlyBudgetThb: pet.monthlyBudgetThb,
    });

    const speciesVaccines = allVaccines.filter((v) => v.species === pet.species);
    const vaccineTimeline = speciesVaccines.map((tpl) => {
      const latest = pet.vaccineRecords.find((r) => r.vaccineTemplateId === tpl.id);
      if (!latest) {
        return {
          templateId: tpl.id,
          nameTh: tpl.nameTh,
          nameEn: tpl.nameEn,
          description: tpl.description,
          recommendedAgeWeeks: tpl.recommendedAgeWeeks,
          isCore: tpl.isCore,
          boosterIntervalMonths: tpl.boosterIntervalMonths,
          estimatedCostThb: tpl.estimatedCostThb,
          status: "NONE" as const,
          daysUntilDue: null,
          nextDueDate: null,
          lastDate: null,
        };
      }
      const daysUntilDue = Math.ceil(
        (latest.nextDueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
      );
      const status: "OVERDUE" | "DUE_SOON" | "PROTECTED" =
        daysUntilDue < 0 ? "OVERDUE" : daysUntilDue <= 30 ? "DUE_SOON" : "PROTECTED";

      return {
        templateId: tpl.id,
        nameTh: tpl.nameTh,
        nameEn: tpl.nameEn,
        description: tpl.description,
        recommendedAgeWeeks: tpl.recommendedAgeWeeks,
        isCore: tpl.isCore,
        boosterIntervalMonths: tpl.boosterIntervalMonths,
        estimatedCostThb: tpl.estimatedCostThb,
        status,
        daysUntilDue,
        nextDueDate: getBangkokDateIso(latest.nextDueDate),
        lastDate: getBangkokDateIso(latest.administeredDate),
      };
    });

    return {
      id: pet.id,
      name: pet.name,
      species: pet.species,
      gender: pet.gender,
      birthDate: getBangkokDateIso(pet.birthDate),
      activityLevel: pet.activityLevel,
      weightKg: pet.weightKg,
      bcsScore: pet.bcsScore,
      isNeutered: pet.isNeutered,
      mealsPerDay: pet.mealsPerDay,
      monthlyBudgetThb: pet.monthlyBudgetThb,
      selectedFoodId: pet.selectedFoodId,
      avatarEmoji: pet.avatarEmoji,
      photoDataUrl: pet.photoDataUrl,
      microchipNo: pet.microchipNo,
      coatColor: pet.coatColor,
      bloodType: pet.bloodType,
      primaryClinic: pet.primaryClinic,
      clinicPhone: pet.clinicPhone,
      notes: pet.notes,
      allergies,
      chronicConditions,
      breed: {
        id: pet.breed.id,
        nameTh: pet.breed.nameTh,
        nameEn: pet.breed.nameEn,
        minWeightKg: pet.breed.minWeightKg,
        maxWeightKg: pet.breed.maxWeightKg,
        lifespanYears: pet.breed.lifespanYears,
        nutritionNote: pet.breed.nutritionNote,
      },
      nutrition,
      recommendedFoods: recommended,
      excludedFoods: excluded,
      vaccineTimeline,
      vaccineHistory: pet.vaccineRecords.map((r) => ({
        id: r.id,
        vaccineTemplateId: r.vaccineTemplateId,
        vaccineNameTh: r.vaccineTemplate.nameTh,
        isCore: r.vaccineTemplate.isCore,
        administeredDate: getBangkokDateIso(r.administeredDate),
        nextDueDate: getBangkokDateIso(r.nextDueDate),
        clinicName: r.clinicName,
        vetNote: r.vetNote,
        costPaidThb: r.costPaidThb,
      })),
      geneticRisks: parseJsonArray<GeneticRiskItem>(pet.breed.geneticRisks),
      careChecklist: parseJsonArray<string>(pet.breed.careChecklist),
      weightLogs: pet.weightLogs.map((w) => ({
        id: w.id,
        weightKg: w.weightKg,
        bcsScore: w.bcsScore,
        recordedAt: getBangkokDateIso(w.recordedAt).slice(5, 10),
      })),
      reminders: pet.careReminders.map((r) => ({
        id: r.id,
        category: r.category,
        title: r.title,
        dueDate: getBangkokDateIso(r.dueDate),
        timeLabel: r.timeLabel,
        isCompleted: r.isCompleted,
      })),
      triageCases: pet.triageCases.map((c) => ({
        id: c.id,
        scanMode: c.scanMode,
        category: c.category,
        symptomNote: c.symptomNote,
        imageDataUrl: c.imageDataUrl,
        urgencyLevel: c.urgencyLevel,
        aiAssessment: c.aiAssessment,
        vetStatus: c.vetStatus,
        vetReviewNote: c.vetReviewNote,
        reviewedByName: c.reviewedBy?.name || null,
        createdAt: getBangkokDateIso(c.createdAt),
      })),
    };
  });

  return {
    pets: enriched,
  };
}

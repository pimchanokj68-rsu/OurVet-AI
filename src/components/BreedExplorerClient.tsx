"use client";

import { useState } from "react";
import Image from "next/image";
import { AlertTriangle, Cat, CheckCircle2, Dog, Search, ShieldCheck } from "lucide-react";
import { getBreedImage } from "@/lib/breedImages";
import { GeneticRiskItem } from "@/lib/constants";

export interface BreedViewItem {
  id: number;
  species: "DOG" | "CAT";
  nameTh: string;
  nameEn: string;
  sizeCategory: string;
  minWeightKg: number;
  maxWeightKg: number;
  lifespanYears: string;
  overview: string;
  nutritionNote: string;
  risks: GeneticRiskItem[];
  checklist: string[];
}

export default function BreedExplorerClient({ breeds }: { breeds: BreedViewItem[] }) {
  const [speciesFilter, setSpeciesFilter] = useState<"ALL" | "DOG" | "CAT">("ALL");
  const [query, setQuery] = useState("");

  const filtered = breeds.filter((b) => {
    const matchSpecies = speciesFilter === "ALL" || b.species === speciesFilter;
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      b.nameTh.toLowerCase().includes(q) ||
      b.nameEn.toLowerCase().includes(q) ||
      b.overview.toLowerCase().includes(q);
    return matchSpecies && matchQuery;
  });

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 rounded-[14px] border border-[#1f1b16]/10 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {[
            { key: "ALL", label: `ทั้งหมด (${breeds.length})` },
            { key: "DOG", label: `สุนัข (${breeds.filter((b) => b.species === "DOG").length})` },
            { key: "CAT", label: `แมว (${breeds.filter((b) => b.species === "CAT").length})` },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setSpeciesFilter(tab.key as "ALL" | "DOG" | "CAT")}
              className={`tabular-nums h-9 rounded-[8px] px-4 text-[13px] font-medium transition-colors ${
                speciesFilter === tab.key
                  ? "bg-[#0f766e] text-white"
                  : "bg-[#efeae1] text-[#575047] hover:text-[#1f1b16]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-80">
          <Search
            className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#787065]"
            strokeWidth={1.5}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหาสายพันธุ์"
            className="h-9 w-full rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] pr-3 pl-9 text-[13px] text-[#1f1b16] focus:border-[#0f766e] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {filtered.map((breed) => {
          const breedImg = getBreedImage(breed.nameEn);
          return (
          <div
            key={breed.id}
            className="flex flex-col justify-between rounded-[14px] border border-[#1f1b16]/10 bg-white p-6"
          >
            <div>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="relative flex h-[72px] w-24 shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-[#1f1b16]/10 bg-[#efeae1] text-[#1f1b16]">
                    {breedImg ? (
                      <Image
                        src={breedImg.src}
                        alt={`${breed.nameTh} (${breed.nameEn})`}
                        fill
                        sizes="96px"
                        style={{ objectPosition: breedImg.objectPosition }}
                        className="object-cover"
                      />
                    ) : breed.species === "DOG" ? (
                      <Dog className="h-[18px] w-[18px]" strokeWidth={1.5} />
                    ) : (
                      <Cat className="h-[18px] w-[18px]" strokeWidth={1.5} />
                    )}
                  </div>
                  <div>
                    <h2 className="text-[16px] font-semibold text-[#1f1b16]">
                      {breed.nameTh}{" "}
                      <span className="text-[13px] font-normal text-[#787065]">({breed.nameEn})</span>
                    </h2>
                    <div className="tabular-nums mt-0.5 flex flex-wrap gap-2 text-[12px] text-[#787065]">
                      <span>น้ำหนักมาตรฐาน {breed.minWeightKg} – {breed.maxWeightKg} กก.</span>
                      <span>·</span>
                      <span>อายุขัย {breed.lifespanYears}</span>
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#0f766e]/20 bg-[#0f766e]/8 px-2.5 py-1 text-[11px] font-medium text-[#0f766e]">
                  <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.5} />
                  ตรวจสอบโดยสัตวแพทย์
                </span>
              </div>

              <p className="mt-4 text-[13px] leading-relaxed text-[#575047]">{breed.overview}</p>

              <div className="mt-4 rounded-[10px] bg-[#f7f5f0] p-3.5">
                <div className="text-[12px] font-medium text-[#1f1b16]">แนวทางโภชนาการเฉพาะสายพันธุ์</div>
                <p className="mt-1 text-[12px] leading-relaxed text-[#575047]">{breed.nutritionNote}</p>
              </div>

              <div className="mt-4 space-y-2">
                <div className="text-[12px] font-medium text-[#1f1b16]">
                  โรคเสี่ยงทางพันธุกรรมที่ควรเฝ้าระวัง ({breed.risks.length} รายการ)
                </div>
                {breed.risks.map((risk, idx) => (
                  <div
                    key={idx}
                    className="rounded-[10px] border border-[#1f1b16]/10 bg-[#f7f5f0] p-3 text-[12px]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#1f1b16]">
                        <AlertTriangle className="h-3.5 w-3.5 text-[#b45309]" strokeWidth={1.5} />
                        {risk.name}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-[6px] px-2 py-0.5 text-[11px] font-medium ${
                          risk.severity === "HIGH"
                            ? "bg-[#b91c1c]/10 text-[#b91c1c]"
                            : risk.severity === "MEDIUM"
                            ? "bg-[#b45309]/10 text-[#b45309]"
                            : "bg-[#efeae1] text-[#575047]"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            risk.severity === "HIGH"
                              ? "bg-[#b91c1c]"
                              : risk.severity === "MEDIUM"
                              ? "bg-[#b45309]"
                              : "bg-[#787065]"
                          }`}
                        />
                        {risk.severity === "HIGH"
                          ? "ความเสี่ยงสูง"
                          : risk.severity === "MEDIUM"
                          ? "ความเสี่ยงปานกลาง"
                          : "เฝ้าระวังทั่วไป"}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[#575047]">
                      <span className="font-medium text-[#1f1b16]">อาการสังเกต:</span> {risk.symptoms}
                    </p>
                    <p className="mt-0.5 text-[#0f766e]">
                      <span className="font-medium">การป้องกัน:</span> {risk.prevention}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {breed.checklist.length > 0 && (
              <div className="mt-4 border-t border-[#1f1b16]/10 pt-3">
                <div className="text-[12px] font-medium text-[#1f1b16]">เช็กลิสต์การดูแลเชิงป้องกัน</div>
                <ul className="mt-1.5 space-y-1">
                  {breed.checklist.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-[12px] text-[#575047]">
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0f766e]"
                        strokeWidth={1.5}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          );
        })}
      </div>
    </div>
  );
}

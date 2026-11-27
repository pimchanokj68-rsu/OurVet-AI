import { BCS_DESCRIPTIONS } from "@/lib/constants";

export default function BcsScaleBar({
  score,
  compact = false,
  onSelect,
}: {
  score: number;
  compact?: boolean;
  onSelect?: (nextScore: number) => void;
}) {
  const clamped = Math.min(9, Math.max(1, Math.round(score)));
  const info = BCS_DESCRIPTIONS[clamped];

  return (
    <div className={compact ? "space-y-2" : "space-y-2.5"}>
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span className="text-[#575047]">ดัชนีหุ่นคลินิก (BCS)</span>
        <span className="font-medium text-[#1f1b16] tabular-nums">
          {clamped}/9 · {info.title.replace(/^\d\/9\s*/, "")}
        </span>
      </div>

      {/* Signature 9-tick clinical ruler */}
      <div className="relative pt-1 pb-1">
        <div className="grid grid-cols-9 gap-1">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((tick) => {
            const isActive = tick === clamped;
            const isIdealRange = tick === 4 || tick === 5;
            if (onSelect) {
              return (
                <button
                  key={tick}
                  type="button"
                  onClick={() => onSelect(tick)}
                  className="flex flex-col items-center gap-1.5 focus:outline-none"
                >
                  <div
                    className={`h-2 w-full rounded-[3px] transition-colors duration-150 ${
                      isActive
                        ? "bg-[#0f766e]"
                        : isIdealRange
                        ? "bg-[#0f766e]/25 hover:bg-[#0f766e]/45"
                        : "bg-[#1f1b16]/10 hover:bg-[#1f1b16]/25"
                    }`}
                  />
                  <span
                    className={`text-[11px] leading-none tabular-nums ${
                      isActive
                        ? "font-semibold text-[#0f766e]"
                        : isIdealRange
                        ? "text-[#575047]"
                        : "text-[#787065]"
                    }`}
                  >
                    {tick}
                  </span>
                </button>
              );
            }
            return (
              <div key={tick} className="flex flex-col items-center gap-1.5">
                <div
                  className={`h-2 w-full rounded-[3px] transition-colors duration-150 ${
                    isActive
                      ? "bg-[#0f766e]"
                      : isIdealRange
                      ? "bg-[#0f766e]/25"
                      : "bg-[#1f1b16]/10"
                  }`}
                />
                <span
                  className={`text-[11px] leading-none tabular-nums ${
                    isActive
                      ? "font-semibold text-[#0f766e]"
                      : isIdealRange
                      ? "text-[#575047]"
                      : "text-[#787065]"
                  }`}
                >
                  {tick}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {!compact && (
        <div className="flex items-center justify-between text-[11px] text-[#787065]">
          <span>1–3 ผอมกว่าเกณฑ์</span>
          <span className="text-[#0f766e]">4–5 เกณฑ์มาตรฐาน</span>
          <span>6–9 น้ำหนักเกิน</span>
        </div>
      )}
    </div>
  );
}

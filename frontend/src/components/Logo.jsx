import { Sparkles } from "lucide-react";

export function Logo({ light = false }) {
  return (
    <span className="flex items-center gap-2.5 font-display text-lg font-semibold tracking-tight">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#28563e] text-white shadow-lg shadow-[#28563e]/20">
        <Sparkles size={17} strokeWidth={2.5} />
      </span>
      <span className={light ? "text-white" : "text-[#25332a]"}>zeno<span className="text-[#6b9274]">.</span></span>
    </span>
  );
}

import { Moon, Sun } from "lucide-react";
import { useTheme } from "../theme/ThemeProvider";

export function ThemeToggle({ compact = false }) {
  const { theme, toggleTheme } = useTheme();
  const nextTheme = theme === "dark" ? "light" : "dark";
  const Icon = theme === "dark" ? Moon : Sun;

  return <button
    type="button"
    onClick={toggleTheme}
    aria-label={`Switch to ${nextTheme} theme`}
    title={`Switch to ${nextTheme} theme`}
    className={`inline-flex items-center justify-center gap-2 rounded-xl border border-[#dfe6dc] bg-white/75 text-[#53705b] transition hover:border-[#aabdab] hover:bg-white dark-toggle ${compact ? "h-10 w-10" : "px-3 py-2.5 text-xs font-medium"}`}
  >
    <Icon size={compact ? 17 : 15} />
    {!compact && <span>{theme === "dark" ? "Light" : "Dark"}</span>}
  </button>;
}

import { ArrowUpRight, Menu } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { Show, UserButton } from "@clerk/react";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

export function ShowcaseNav() {
  return (
    <header className="absolute inset-x-0 top-0 z-20 px-5 py-5 sm:px-8 lg:px-12">
      <nav className="mx-auto flex max-w-7xl items-center justify-between">
        <Link to="/"><Logo /></Link>
        <div className="flex items-center gap-2 md:gap-6">
          <div className="hidden items-center gap-8 text-sm text-[#748078] md:flex">
            <a href="#how-it-works" className="transition hover:text-[#294c37]">How it works</a>
            <NavLink to="/workspace" className="group flex items-center gap-2 rounded-xl bg-[#28563e] px-4 py-2.5 text-white transition hover:bg-[#1d472f]">Research a question <ArrowUpRight size={15} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></NavLink>
          </div>
          <Show when="signed-out">
            <Link to="/sign-in" className="rounded-lg px-3 py-2 text-sm text-[#536157] hover:bg-[#edf1eb]">Sign in</Link>
            <Link to="/sign-up" className="rounded-lg bg-[#28563e] px-3 py-2 text-sm text-white hover:bg-[#1d472f]">Sign up</Link>
          </Show>
          <Show when="signed-in"><UserButton /></Show>
          <ThemeToggle compact />
          <Link to="/workspace" className="rounded-lg border border-[#dfe6dc] p-2 text-[#53705b] md:hidden" aria-label="Open workspace"><Menu size={20} /></Link>
        </div>
      </nav>
    </header>
  );
}

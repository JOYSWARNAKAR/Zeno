import { ArrowDownRight, ArrowRight, ArrowUpRight, BookOpen, Check, Compass, FileSearch, Globe2, Layers3, Lightbulb, Search, ShieldCheck, Sparkles, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
import { Logo } from "../components/Logo";
import { ShowcaseNav } from "../components/ShowcaseNav";

const features = [
  { icon: Search, number: "01", title: "Ask the big question", copy: "Start with a curiosity, a half-formed idea, or a topic you need to understand." },
  { icon: Globe2, number: "02", title: "Explore the live web", copy: "Zeno searches current sources and follows useful pages to find the details behind the headlines." },
  { icon: BookOpen, number: "03", title: "Get the whole picture", copy: "Bring the findings back as a concise, readable brief—with sources ready to open." },
];

const sources = [
  { name: "Nature", detail: "Research article · 8 min read", color: "bg-emerald-100 text-emerald-700", mark: "N" },
  { name: "MIT Technology Review", detail: "Analysis · 6 min read", color: "bg-rose-100 text-rose-700", mark: "M" },
  { name: "Google Research", detail: "Research blog · 4 min read", color: "bg-blue-100 text-blue-700", mark: "G" },
];

export function ShowcasePage() {
  return <div className="min-h-screen overflow-hidden bg-[#f8f7f4] text-[#1d2522]">
    <ShowcaseNav />
    <main>
      <section className="relative isolate px-5 pb-24 pt-32 sm:px-8 sm:pt-40 lg:px-12 lg:pb-32">
        <div className="research-paper-grid absolute inset-0 -z-10" />
        <div className="absolute -right-44 top-24 -z-10 h-[560px] w-[560px] rounded-full bg-[#c7ded0]/50 blur-3xl" />
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[.92fr_1.08fr] lg:gap-12">
          <div className="max-w-xl">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#d8e3db] bg-white/75 px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[.13em] text-[#49735c]"><span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" /></span> AI-powered web research</div>
            <h1 className="font-display text-[3.35rem] font-medium leading-[1.02] tracking-[-.065em] sm:text-7xl">Curiosity, <span className="text-[#57856c]">with receipts.</span></h1>
            <p className="mt-7 max-w-lg text-base leading-7 text-[#68746e] sm:text-lg sm:leading-8">Meet your research assistant for the open web. Ask anything, follow the evidence, and get a clear answer grounded in sources you can trust.</p>
            <div className="mt-9 flex flex-wrap items-center gap-4"><Link to="/workspace" className="group inline-flex items-center gap-3 rounded-xl bg-[#214a37] px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#214a37]/15 transition hover:-translate-y-0.5 hover:bg-[#173b2a]">Start researching <ArrowRight size={16} className="transition group-hover:translate-x-1" /></Link><a href="#how-it-works" className="inline-flex items-center gap-2 px-3 py-3 text-sm font-medium text-[#69756e] hover:text-[#214a37]">See how it works <ArrowDownRight size={15} /></a></div>
            <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#dce1dc] pt-5 text-xs text-[#718078]"><span className="flex items-center gap-2"><Globe2 size={14} className="text-[#59846b]" /> Current web sources</span><span className="flex items-center gap-2"><ShieldCheck size={14} className="text-[#59846b]" /> Citations included</span><span className="flex items-center gap-2"><Sparkles size={14} className="text-[#59846b]" /> Answers that flow</span></div>
          </div>

          <div className="relative mx-auto w-full max-w-[620px] lg:ml-auto">
            <div className="absolute -left-8 top-20 -z-10 h-64 w-64 rounded-full border border-[#bfd1c5]/60" /><div className="absolute -left-2 top-24 -z-10 h-52 w-52 rounded-full border border-[#bfd1c5]/50" />
            <div className="research-window overflow-hidden rounded-[1.6rem] border border-[#e3e6df] bg-white shadow-[0_32px_100px_-45px_rgba(37,73,54,.36)]">
              <div className="flex items-center gap-2 border-b border-[#edf0ec] bg-[#fcfcfa] px-5 py-4"><span className="h-2 w-2 rounded-full bg-[#de8d78]" /><span className="h-2 w-2 rounded-full bg-[#e6c77c]" /><span className="h-2 w-2 rounded-full bg-[#8aba95]" /><span className="ml-3 text-[11px] font-medium text-[#87928b]">zeno / research desk</span><span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-[#edf5ef] px-2.5 py-1 text-[10px] font-semibold text-[#4f795e]"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Searching the web</span></div>
              <div className="px-5 py-5 sm:px-7 sm:py-7">
                <div className="rounded-xl border border-[#e4e9e4] bg-[#fbfcfa] px-4 py-3.5"><div className="flex items-center gap-3"><Search size={16} className="shrink-0 text-[#6d9278]" /><span className="text-sm text-[#47534c]">How is AI changing early cancer detection?</span><span className="ml-auto rounded-lg bg-[#28563e] p-2 text-white"><ArrowRight size={13} /></span></div><div className="mt-3 flex gap-2 pl-7"><span className="rounded-md bg-[#e9f1eb] px-2 py-1 text-[9px] font-medium text-[#64816d]">Web research</span><span className="rounded-md bg-[#f0f1ed] px-2 py-1 text-[9px] text-[#818980]">In-depth brief</span></div></div>
                <div className="mt-7 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.14em] text-[#71907b]"><span className="h-px w-5 bg-[#abc2b0]" /> Research brief <span className="ml-auto font-normal normal-case tracking-normal text-[#9aa39d]">Updated just now</span></div>
                <h2 className="mt-3 font-display text-xl font-semibold tracking-tight text-[#29352e] sm:text-2xl">A new lens on early detection</h2>
                <p className="mt-3 text-xs leading-6 text-[#68746d] sm:text-[13px]">AI is helping researchers spot subtle patterns in scans and pathology slides—sometimes years before symptoms appear. The most promising work combines machine learning with clinicians’ expertise, not instead of it.</p>
                <div className="mt-5 rounded-xl border-l-2 border-[#79a085] bg-[#f4f8f4] px-4 py-3"><div className="flex items-center gap-2 text-[10px] font-semibold text-[#4f7158]"><Lightbulb size={13} /> The takeaway</div><p className="mt-1.5 text-[11px] leading-5 text-[#66746a]">Earlier signals are emerging, but careful validation and human review remain essential.</p></div>
                <div className="mt-6 flex items-center justify-between"><div className="flex items-center gap-2 text-[10px] font-semibold text-[#58655d]"><FileSearch size={13} className="text-[#688b71]" /> Sources explored <span className="rounded-full bg-[#eef2ed] px-1.5 py-0.5 text-[9px] text-[#718078]">12</span></div><button className="flex items-center gap-1 text-[10px] font-medium text-[#66836d]">View all <ArrowUpRight size={11} /></button></div>
                <div className="mt-3 space-y-2">{sources.map((source) => <div key={source.name} className="flex items-center gap-3 rounded-xl border border-[#edf0ec] px-3 py-2.5"><span className={`grid h-7 w-7 place-items-center rounded-lg text-[10px] font-bold ${source.color}`}>{source.mark}</span><div><p className="text-[10px] font-semibold text-[#465149]">{source.name}</p><p className="mt-0.5 text-[9px] text-[#98a19a]">{source.detail}</p></div><ArrowUpRight size={13} className="ml-auto text-[#a3aea5]" /></div>)}</div>
              </div>
            </div>
            <div className="absolute -bottom-5 -left-7 hidden items-center gap-3 rounded-2xl border border-[#e0e7df] bg-white px-4 py-3 shadow-xl shadow-[#385b43]/10 sm:flex"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#edf5ef] text-[#5a8064]"><Check size={17} /></span><span><span className="block text-[11px] font-semibold text-[#445148]">Evidence, not noise</span><span className="mt-0.5 block text-[10px] text-[#929c94]">Every answer has a trail</span></span></div>
            <div className="absolute -right-4 top-28 hidden rounded-xl border border-[#e2e9e2] bg-white p-3 shadow-lg shadow-[#385b43]/10 sm:block"><TrendingUp size={17} className="text-[#6d9676]" /><span className="mt-2 block text-[9px] font-semibold text-[#65776a]">12 sources</span></div>
          </div>
        </div>
      </section>

      <section className="border-y border-[#e4e8e1] bg-white/70 px-5 py-7 sm:px-8 lg:px-12"><div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 sm:flex-row sm:items-center"><p className="text-[10px] font-semibold uppercase tracking-[.15em] text-[#97a198]">Built for questions worth following</p><div className="flex flex-wrap gap-x-7 gap-y-3 text-xs font-medium text-[#758179]"><span className="inline-flex items-center gap-2"><Compass size={14} className="text-[#6c9274]" /> Explore beyond page one</span><span className="inline-flex items-center gap-2"><Layers3 size={14} className="text-[#6c9274]" /> Connect the dots</span><span className="inline-flex items-center gap-2"><ShieldCheck size={14} className="text-[#6c9274]" /> Trace every answer</span></div></div></section>

      <section id="how-it-works" className="px-5 py-24 sm:px-8 lg:px-12 lg:py-28"><div className="mx-auto max-w-7xl"><div className="mx-auto max-w-2xl text-center"><p className="text-[10px] font-semibold uppercase tracking-[.2em] text-[#6d9278]">From question to understanding</p><h2 className="mt-4 font-display text-3xl font-medium tracking-[-.04em] text-[#26322b] sm:text-5xl">Research that goes somewhere.</h2><p className="mx-auto mt-5 max-w-lg text-sm leading-6 text-[#778179]">A thoughtful research flow that keeps the question, the evidence, and the answer connected.</p></div><div className="mt-14 grid gap-4 md:grid-cols-3">{features.map(({ icon: Icon, number, title, copy }) => <article key={number} className="research-feature rounded-2xl border border-[#e4e8e2] bg-white/70 p-6 sm:p-7"><div className="flex items-center justify-between"><span className="grid h-11 w-11 place-items-center rounded-xl bg-[#edf4ee] text-[#5c8667]"><Icon size={19} /></span><span className="font-display text-xs tracking-widest text-[#adb8ad]">{number}</span></div><h3 className="mt-7 font-display text-lg font-semibold text-[#344139]">{title}</h3><p className="mt-3 text-sm leading-6 text-[#7b857e]">{copy}</p></article>)}</div></div></section>

      <section className="px-5 pb-24 sm:px-8 lg:px-12"><div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#214a37] px-7 py-12 text-white sm:px-12 sm:py-16"><div className="absolute -right-10 -top-32 h-80 w-80 rounded-full border border-white/10" /><div className="absolute -right-2 -top-24 h-64 w-64 rounded-full border border-white/10" /><div className="relative max-w-2xl"><p className="text-[10px] font-semibold uppercase tracking-[.2em] text-[#b7d4bd]">Your next rabbit hole awaits</p><h2 className="mt-4 font-display text-3xl font-medium tracking-[-.04em] sm:text-5xl">Find the signal in the noise.</h2><p className="mt-4 max-w-xl text-sm leading-6 text-white/65">Bring a question. Zeno will help you find the sources, see the connections, and understand what matters.</p><Link to="/workspace" className="group mt-7 inline-flex items-center gap-2 rounded-xl bg-[#f3f5ed] px-5 py-3 text-sm font-semibold text-[#234b37] transition hover:bg-white">Open the research desk <ArrowRight size={15} className="transition group-hover:translate-x-1" /></Link></div><div className="absolute bottom-8 right-12 hidden rotate-[-12deg] text-white/10 lg:block"><FileSearch size={150} strokeWidth={0.7} /></div></div></section>
    </main>
    <footer className="border-t border-[#e4e8e1] bg-white/60 px-5 py-7 sm:px-8 lg:px-12"><div className="mx-auto flex max-w-7xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><Logo /><p className="text-[11px] text-[#929b93]">Zeno · Your AI-powered web research assistant</p></div></footer>
  </div>;
}

import { ArrowUp, BookOpen, Check, FileSearch, Globe2, Search, Sparkles, Square } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Logo } from "../components/Logo";
import { ThemeToggle } from "../components/ThemeToggle";
import { WorkspaceSidebar } from "../components/WorkspaceSidebar";
import { streamChat } from "../lib/chat";

const suggestions = [
  ["Understand a concept", "Break down complex topics into simple explanations.", "Explain AI agents in simple terms."],
  ["Research the web", "Find recent information and summarize key points.", "Search the web for the latest AI development news."],
  ["Review some code", "Think through problems and explore solutions.", "Help me review this code for bugs."],
  ["Plan a project", "Turn an idea into clear, actionable steps.", "Give me a plan to build a full-stack project."],
];

export function WorkspacePage() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [webSearch, setWebSearch] = useState(false);
  const [sending, setSending] = useState(false);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const requestControllerRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, sending]);

  function reset() {
    if (!sending) setMessages([]);
  }

  function stop() {
    requestControllerRef.current?.abort();
  }

  async function send(raw = input) {
    const message = raw.trim();
    if (!message || sending) return;

    setInput("");
    setSending(true);
    const controller = new AbortController();
    requestControllerRef.current = controller;
    const history = messages.map(({ role, content }) => ({ role, content }));
    setMessages((current) => [
      ...current,
      { role: "user", content: message },
      { role: "assistant", content: "", streaming: true },
    ]);

    try {
      let answer = "";
      await streamChat({
        message,
        history,
        webSearch,
        signal: controller.signal,
        onToken: (token) => {
          answer += token;
          setMessages((current) => current.map((item, index) => (
            index === current.length - 1 ? { ...item, content: answer } : item
          )));
        },
        onDone: (sources) => setMessages((current) => current.map((item, index) => (
          index === current.length - 1 ? { ...item, sources, streaming: false } : item
        ))),
      });
    } catch (error) {
      if (controller.signal.aborted || error.code === "ERR_CANCELED") {
        setMessages((current) => current.map((item, index) => (
          index === current.length - 1 ? { ...item, streaming: false, stopped: true } : item
        )));
      } else {
        setMessages((current) => current.map((item, index) => (
          index === current.length - 1
            ? { ...item, content: `Something went wrong: ${error.message}`, streaming: false, error: true }
            : item
        )));
      }
    } finally {
      if (requestControllerRef.current === controller) requestControllerRef.current = null;
      setSending(false);
      inputRef.current?.focus();
    }
  }

  return (
    <div className="flex h-screen min-h-[600px] bg-[#f8f7f4] text-[#26322b]">
      <WorkspaceSidebar onNewChat={reset} onPrompt={send} />
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[68px] shrink-0 items-center justify-between border-b border-[#e5e8e2] bg-white/75 px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <Link to="/" className="md:hidden"><Logo /></Link>
            <span className="hidden h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_10px_#34d399] md:block" />
            <div>
              <span className="block text-sm font-semibold text-[#344139]">Research desk</span>
              <span className="hidden text-[10px] text-[#98a199] sm:block">Ask, explore, and follow the sources</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle compact />
            <a href="https://github.com/JOYSWARNAKAR/" target="_blank" rel="noreferrer" className="rounded-lg p-2 text-[#9aa39b] transition hover:bg-[#f1f3ef] hover:text-[#526157]" aria-label="Open GitHub profile" title="GitHub profile"><svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.2 11.39.6.11.82-.26.82-.58v-2.23c-3.34.73-4.04-1.42-4.04-1.42-.55-1.39-1.33-1.76-1.33-1.76-1.09-.75.08-.74.08-.74 1.2.09 1.83 1.23 1.83 1.23 1.07 1.83 2.8 1.3 3.49.99.11-.77.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.23-3.22-.12-.3-.54-1.52.12-3.17 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.3-1.55 3.3-1.23 3.3-1.23.66 1.65.24 2.87.12 3.17.77.84 1.23 1.91 1.23 3.22 0 4.61-2.8 5.62-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.82.58A12.01 12.01 0 0 0 24 12C24 5.37 18.63 0 12 0z" /></svg></a>
            <span className="rounded-lg border border-[#e3e8e1] bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#748077]"><FileSearch size={12} className="mr-1 inline text-[#64856b]" /> Research assistant</span>
          </div>
        </header>

        <section ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-8 sm:px-8">
          <div className="mx-auto max-w-3xl">
            {messages.length === 0
              ? <Welcome onPrompt={send} />
              : <div className="space-y-8 pb-8">{messages.map((message, index) => <Message key={`${message.role}-${index}`} message={message} />)}</div>}
          </div>
        </section>

        <div className="shrink-0 px-4 pb-5 sm:px-8">
          <form onSubmit={(event) => { event.preventDefault(); send(); }} className="mx-auto max-w-3xl rounded-2xl border border-[#dfe5dd] bg-white shadow-[0_8px_30px_-20px_rgba(39,75,49,.3)] transition focus-within:border-[#9cbaa1] focus-within:shadow-[#dae8dc]">
            <textarea ref={inputRef} value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); send(); } }} placeholder="What would you like to research?" rows={2} className="block max-h-40 min-h-[64px] w-full resize-none bg-transparent px-4 pt-4 text-sm leading-6 outline-none placeholder:text-[#a3aca4]" />
            <div className="flex items-center justify-between gap-3 px-3 pb-3">
              <button type="button" onClick={() => setWebSearch((value) => !value)} aria-pressed={webSearch} className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs transition ${webSearch ? "bg-[#eaf3eb] font-medium text-[#45704f]" : "text-[#88958b] hover:bg-[#f5f7f3] hover:text-[#526157]"}`}><Globe2 size={14} /> Search the web <span className="text-[10px]">{webSearch ? "On" : "Off"}</span></button>
              {sending
                ? <button type="button" onClick={stop} aria-label="Stop response" title="Stop response" className="flex h-8 min-w-8 items-center justify-center gap-1.5 rounded-lg bg-rose-600 px-2 text-white transition hover:bg-rose-700"><Square size={13} fill="currentColor" /><span className="hidden text-xs sm:inline">Stop</span></button>
                : <button type="submit" disabled={!input.trim()} aria-label="Send message" className="grid h-8 w-8 place-items-center rounded-lg bg-[#28563e] text-white transition hover:bg-[#1d472f] disabled:cursor-not-allowed disabled:opacity-40"><ArrowUp size={16} /></button>}
            </div>
          </form>
          <p className="mx-auto mt-3 max-w-3xl text-center text-[10px] text-[#a0a89f]">Research summaries are AI-generated. Open the sources to verify details.</p>
        </div>
      </main>
    </div>
  );
}

function Welcome({ onPrompt }) {
  const icons = [<Sparkles size={14} />, <Search size={14} />, <BookOpen size={14} />, <Check size={14} />];
  return (
    <div className="py-[7vh]">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#e9f2e9] text-[#5d8666]"><FileSearch size={25} /></div>
      <p className="mt-6 text-center text-[10px] font-semibold uppercase tracking-[.19em] text-[#78947d]">Your research desk</p>
      <h1 className="mt-3 text-center font-display text-3xl font-medium tracking-[-.045em] text-[#29372e] sm:text-4xl">What are you curious about?</h1>
      <p className="mx-auto mt-4 max-w-md text-center text-sm leading-6 text-[#7c877f]">Ask a question and let Zeno explore the web, connect the findings, and bring back a sourced brief.</p>
      <div className="mt-8 grid gap-3 text-left sm:grid-cols-2">
        {suggestions.map(([title, copy, prompt], index) => <button key={title} onClick={() => onPrompt(prompt)} className="group rounded-2xl border border-[#e3e8e1] bg-white/80 p-4 text-left transition hover:-translate-y-0.5 hover:border-[#b5cdb9] hover:bg-white hover:shadow-lg hover:shadow-[#dfe9df]/70"><span className="flex items-center gap-2 text-sm font-semibold text-[#48564b] group-hover:text-[#386548]">{icons[index]} {title}</span><span className="mt-2 block text-xs leading-5 text-[#929b93]">{copy}</span></button>)}
      </div>
      <div className="mt-7 flex items-center justify-center gap-2 text-[10px] text-[#9ba49b]"><Globe2 size={12} /> Web search is off by default; turn it on for source-backed research</div>
    </div>
  );
}

function Message({ message }) {
  return (
    <article className="flex gap-3">
      <div className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-xs font-bold ${message.role === "assistant" ? "bg-[#eaf2eb] text-[#5d8265]" : "bg-[#e9ece7] text-[#627067]"}`}>{message.role === "assistant" ? <Sparkles size={15} /> : "JD"}</div>
      <div className="min-w-0 flex-1">
        <div className="mb-1.5 text-xs font-semibold text-[#49574d]">{message.role === "assistant" ? "Zeno research" : "You"}<span className="ml-2 font-normal text-[#a0a8a0]">{message.streaming ? "researching..." : message.stopped ? "stopped" : "just now"}</span></div>
        {message.streaming && !message.content ? <div className="flex gap-1 py-2"><i className="typing-dot" /><i className="typing-dot delay-1" /><i className="typing-dot delay-2" /></div> : <p className={`whitespace-pre-wrap text-sm leading-7 ${message.error ? "text-rose-500" : message.role === "user" ? "inline-block rounded-xl rounded-tl-sm bg-[#edf0eb] px-3.5 py-2 text-[#506055]" : "text-[#647168]"}`}>{message.content}</p>}
        {message.sources?.length > 0 && <div className="mt-3"><p className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#7b927d]"><Globe2 size={12} /> Sources explored</p><div className="flex flex-wrap gap-2">{message.sources.map((source) => <a key={source.url} href={source.url} target="_blank" rel="noreferrer" className="rounded-lg border border-[#e1e7df] bg-white px-2.5 py-1.5 text-[10px] text-[#718077] hover:border-[#a6c1aa] hover:text-[#426b4d]">↗ {source.title}</a>)}</div></div>}
      </div>
    </article>
  );
}

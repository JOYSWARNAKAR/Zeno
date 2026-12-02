import { ArrowUp, BookOpen, Check, Copy, FileSearch, Globe2, Pencil, Plus, Search, Sparkles, Square } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { UserButton, useAuth } from "@clerk/react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Logo } from "../components/Logo";
import { ThemeToggle } from "../components/ThemeToggle";
import { WorkspaceSidebar } from "../components/WorkspaceSidebar";
import { streamChat } from "../lib/chat";
import { clearChatHistory, loadChatHistory, saveChatHistory } from "../lib/chatHistory";

const suggestions = [
  ["Understand a concept", "Break down complex topics into simple explanations.", "Explain AI agents in simple terms."],
  ["Plan a project", "Explore the stages of building software.", "What are the key stages of building a software application?"],
  ["Explore AI", "Ask about machine learning and intelligent systems.", "How do machine learning models learn from data?"],
  ["Computer science basics", "Learn about algorithms and core CS concepts.", "What is the difference between a stack and a queue?"],
];

export function WorkspacePage() {
  const { getToken, isLoaded, userId } = useAuth();
  const [messages, setMessages] = useState([]);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [input, setInput] = useState("");
  const [webSearch, setWebSearch] = useState(false);
  const [sending, setSending] = useState(false);
  const [editingMessageIndex, setEditingMessageIndex] = useState(null);
  const [copiedMessageId, setCopiedMessageId] = useState(null);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const requestControllerRef = useRef(null);

  useEffect(() => {
    if (!isLoaded) return;
    setHistoryLoaded(false);
    setMessages(loadChatHistory(userId));
    setHistoryLoaded(Boolean(userId));
  }, [isLoaded, userId]);

  useEffect(() => {
    if (!historyLoaded || !userId) return undefined;
    const timeout = window.setTimeout(() => saveChatHistory(userId, messages), 300);
    return () => window.clearTimeout(timeout);
  }, [historyLoaded, messages, userId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, sending]);

  function reset() {
    if (!sending) {
      clearChatHistory(userId);
      setMessages([]);
      setEditingMessageIndex(null);
      setInput("");
    }
  }

  function stop() {
    requestControllerRef.current?.abort();
  }

  async function copyMessage(content, messageId) {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedMessageId(messageId);
      window.setTimeout(() => setCopiedMessageId((current) => current === messageId ? null : current), 1500);
    } catch {
      setCopiedMessageId(null);
    }
  }

  function editMessage(index, content) {
    if (sending) return;
    setEditingMessageIndex(index);
    setInput(content);
    inputRef.current?.focus();
  }

  function cancelEdit() {
    setEditingMessageIndex(null);
    setInput("");
  }

  async function send(raw = input) {
    const message = raw.trim();
    if (!message || sending) return;

    setInput("");
    setSending(true);
    const controller = new AbortController();
    requestControllerRef.current = controller;
    const previousMessages = editingMessageIndex === null ? messages : messages.slice(0, editingMessageIndex);
    const history = previousMessages.map(({ role, content }) => ({ role, content }));
    setEditingMessageIndex(null);
    setMessages([
      ...previousMessages,
      { role: "user", content: message },
      { role: "assistant", content: "", streaming: true },
    ]);

    try {
      let answer = "";
      await streamChat({
        message,
        history,
        webSearch,
        getToken,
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
            <div className="md:hidden"><Logo /></div>
            <span className="hidden h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_10px_#34d399] md:block" />
            <div>
              <span className="hidden text-sm font-semibold text-[#344139] sm:block">Research desk</span>
              <span className="hidden text-[10px] text-[#98a199] sm:block">Ask, explore, and follow the sources</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle compact />
            <UserButton />
            <button type="button" onClick={reset} className="flex items-center gap-1.5 rounded-lg bg-[#28563e] px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#1d472f] md:hidden"><Plus size={13} /> New research</button>
            <span className="hidden rounded-lg border border-[#e3e8e1] bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#748077] md:inline-flex md:items-center"><FileSearch size={12} className="mr-1 inline text-[#64856b]" /> Research assistant</span>
          </div>
        </header>

        <section ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-8 sm:px-8">
          <div className="mx-auto max-w-3xl">
            {messages.length === 0
              ? <Welcome onPrompt={send} />
              : <div className="space-y-8 pb-8">{messages.map((message, index) => {
                const messageId = `${message.role}-${index}`;
                return <Message key={messageId} message={message} copied={copiedMessageId === messageId} canEdit={!sending} onCopy={() => copyMessage(message.content, messageId)} onEdit={() => editMessage(index, message.content)} />;
              })}</div>}
          </div>
        </section>

        <div className="shrink-0 px-4 pb-5 sm:px-8">
          <form onSubmit={(event) => { event.preventDefault(); send(); }} className="mx-auto max-w-3xl rounded-2xl border border-[#dfe5dd] bg-white shadow-[0_8px_30px_-20px_rgba(39,75,49,.3)] transition focus-within:border-[#9cbaa1] focus-within:shadow-[#dae8dc]">
            {editingMessageIndex !== null && <div className="flex items-center justify-between px-4 pt-3 text-xs text-[#748077]"><span>Editing question</span><button type="button" onClick={cancelEdit} className="rounded px-2 py-1 hover:bg-[#f1f3ef]">Cancel</button></div>}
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

function Message({ message, copied, canEdit, onCopy, onEdit }) {
  return (
    <article className="flex gap-3">
      {message.role === "assistant" && <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#eaf2eb] text-[#5d8265]"><Sparkles size={15} /></div>}
      <div className="min-w-0 flex-1">
        <div className="mb-1.5 flex items-center justify-between gap-3 text-xs font-semibold text-[#49574d]">
          <div>{message.role === "assistant" ? "Zeno research" : "You"}<span className="ml-2 font-normal text-[#a0a8a0]">{message.streaming ? "researching..." : message.stopped ? "stopped" : "just now"}</span></div>
        </div>
        {message.streaming && !message.content ? <div className="flex gap-1 py-2"><i className="typing-dot" /><i className="typing-dot delay-1" /><i className="typing-dot delay-2" /></div> : message.role === "assistant" ? <div className={`markdown-response text-sm leading-7 ${message.error ? "text-rose-500" : "text-[#647168]"}`}><ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown></div> : <p className="inline-block whitespace-pre-wrap rounded-xl rounded-tl-sm bg-[#edf0eb] px-3.5 py-2 text-sm leading-7 text-[#506055]">{message.content}</p>}
        {message.sources?.length > 0 && <div className="mt-3"><p className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#7b927d]"><Globe2 size={12} /> Sources explored</p><div className="flex flex-wrap gap-2">{message.sources.map((source) => <a key={source.url} href={source.url} target="_blank" rel="noreferrer" className="rounded-lg border border-[#e1e7df] bg-white px-2.5 py-1.5 text-[10px] text-[#718077] hover:border-[#a6c1aa] hover:text-[#426b4d]">↗ {source.title}</a>)}</div></div>}
        {message.content && !message.streaming && <div className="mt-2 flex items-center justify-start gap-1">
          <button type="button" onClick={onCopy} aria-label={copied ? "Copied message" : "Copy message"} title={copied ? "Copied" : "Copy"} className="grid h-7 w-7 cursor-pointer place-items-center rounded-md text-[#87938a] transition hover:bg-[#edf1eb] hover:text-[#405247]">{copied ? <Check size={14} /> : <Copy size={14} />}</button>
          {message.role === "user" && <button type="button" onClick={onEdit} disabled={!canEdit} aria-label="Edit question" title="Edit question" className="grid h-7 w-7 cursor-pointer place-items-center rounded-md text-[#87938a] transition hover:bg-[#edf1eb] hover:text-[#405247] disabled:cursor-not-allowed disabled:opacity-40"><Pencil size={14} /></button>}
        </div>}
      </div>
    </article>
  );
}

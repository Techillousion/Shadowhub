import React, { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { Loader, Send, Sparkles } from 'lucide-react';

export const COUNCIL = [
  {
    id: 'shadow_guide',
    name: 'Warden',
    role: 'Guide',
    blurb: 'Knows the whole launcher and your saves.',
    accent: '#8b5cff',
    prompt: 'Where do I start?',
  },
  {
    id: 'save_linker',
    name: 'Weaver',
    role: 'Sync',
    blurb: 'Links your accounts so progress follows you.',
    accent: '#38e8ff',
    prompt: 'Help me sync my progress',
  },
  {
    id: 'game_scout',
    name: 'Scout',
    role: 'Discovery',
    blurb: 'Reads your history and picks your next game.',
    accent: '#b9ff5b',
    prompt: 'What should I play next?',
  },
  {
    id: 'strategy_coach',
    name: 'Coach',
    role: 'Strategy',
    blurb: 'Live tips to clear the next milestone.',
    accent: '#ffb648',
    prompt: 'How do I beat my best score?',
  },
];

export default function AgentChat() {
  const [active, setActive] = useState(COUNCIL[0].id);
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const scrollRef = useRef(null);
  const agent = COUNCIL.find((a) => a.id === active) || COUNCIL[0];

  useEffect(() => {
    let alive = true;
    let unsub = () => {};
    setLoading(true);
    setMessages([]);
    setConversation(null);
    setError('');

    (async () => {
      try {
        const list = await base44.agents.listConversations({ agent_name: active });
        const first = Array.isArray(list) ? list[0] : list?.items?.[0];
        const convo = first
          ? await base44.agents.getConversation(first.id)
          : await base44.agents.createConversation({
              agent_name: active,
              metadata: { name: `Shadow session — ${agent.name}`, description: 'Council conversation' },
            });
        if (!alive) return;
        setConversation(convo);
        setMessages(convo?.messages || []);
        unsub = base44.agents.subscribeToConversation(convo.id, (data) => {
          setMessages(data.messages || []);
        });
      } catch {
        if (alive) setError('The council is quiet right now. Try again in a moment.');
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
      unsub();
    };
  }, [active, agent.name]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, sending]);

  const send = async (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || !conversation) return;
    setInput('');
    setSending(true);
    try {
      await base44.agents.addMessage(conversation, { role: 'user', content: text });
    } catch {
      setError('That message did not reach the council.');
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.025]">
      <div className="flex flex-wrap items-center gap-1.5 border-b border-white/[0.07] p-3">
        {COUNCIL.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => setActive(a.id)}
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11.5px] transition ${
              a.id === active
                ? 'border-white/20 bg-white/[0.08] text-white'
                : 'border-white/[0.07] text-white/45 hover:text-white'
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: a.accent }} />
            {a.name}
          </button>
        ))}
      </div>

      <div className="flex items-start gap-3 px-4 pt-4">
        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
          style={{ background: `${agent.accent}22`, color: agent.accent }}
        >
          <Sparkles className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <div className="text-[13px] font-semibold text-white">
            {agent.name} <span className="font-normal text-white/30">· {agent.role}</span>
          </div>
          <p className="text-[11.5px] text-white/40">{agent.blurb}</p>
        </div>
      </div>

      <div ref={scrollRef} className="mt-3 h-[300px] space-y-3 overflow-y-auto px-4 pb-3">
        {loading && (
          <div className="flex items-center gap-2 py-6 text-[11px] uppercase tracking-[0.2em] text-white/30">
            <Loader className="h-3.5 w-3.5 animate-spin" /> waking {agent.name}
          </div>
        )}

        {!loading && messages.length === 0 && (
          <button
            type="button"
            onClick={() => setInput(agent.prompt)}
            className="rounded-xl border border-white/[0.08] bg-white/[0.02] px-3 py-2 text-left text-[12px] text-white/50 transition hover:text-white"
          >
            {agent.prompt}
          </button>
        )}

        {messages.map((m, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className={m.role === 'user' ? 'flex justify-end' : 'flex justify-start'}
          >
            <div
              className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-[12.5px] leading-relaxed ${
                m.role === 'user'
                  ? 'bg-white text-[#07070f]'
                  : 'border border-white/[0.08] bg-white/[0.04] text-white/80'
              }`}
            >
              {m.role === 'user' ? (
                m.content
              ) : (
                <ReactMarkdown className="prose prose-sm prose-invert max-w-none [&_p]:my-1 [&_ul]:my-1 [&_li]:my-0.5">
                  {m.content || ''}
                </ReactMarkdown>
              )}
            </div>
          </motion.div>
        ))}

        {sending && (
          <div className="flex items-center gap-2 text-[11px] text-white/30">
            <Loader className="h-3.5 w-3.5 animate-spin" /> {agent.name} is thinking
          </div>
        )}

        {error && <p className="text-[12px] text-arcade-pink">{error}</p>}
      </div>

      <form onSubmit={send} className="flex items-center gap-2 border-t border-white/[0.07] p-3">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Ask ${agent.name}…`}
          className="h-10 flex-1 rounded-full border border-white/10 bg-white/[0.04] px-4 text-[13px] text-white placeholder:text-white/25 outline-none focus:border-arcade-violet/60"
        />
        <button
          type="submit"
          disabled={sending || !conversation}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#07070f] transition hover:bg-white/90 disabled:opacity-50"
          aria-label="Send"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </section>
  );
}
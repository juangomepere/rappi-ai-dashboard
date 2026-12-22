'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PaperPlaneTilt, Robot, User, ArrowsClockwise } from '@phosphor-icons/react';
import ReactMarkdown from 'react-markdown';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  ts: number;
}

const WELCOME: Message = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Hola! Soy el asistente de Rappi Analytics. Puedo responder preguntas sobre los datos de disponibilidad de tiendas. Preguntame sobre tendencias, anomalias, o patrones especificos.',
  ts: Date.now(),
};

const WEBHOOK_URL = process.env.NEXT_PUBLIC_N8N_WEBHOOK_URL ?? '';

interface ChatWidgetProps {
  open: boolean;
}

export default function ChatWidget({ open }: ChatWidgetProps) {
  const [messages, setMessages] = useState<Message[]>([WELCOME]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 300);
  }, [open]);

  async function handleSend() {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text,
      ts: Date.now(),
    };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      if (!WEBHOOK_URL) throw new Error('no-webhook');

      const res = await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, sessionId: 'dashboard' }),
      });
      const data = await res.json();
      const reply: Message = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: data.output ?? data.message ?? JSON.stringify(data),
        ts: Date.now(),
      };
      setMessages(prev => [...prev, reply]);
    } catch {
      setMessages(prev => [
        ...prev,
        {
          id: `a-err-${Date.now()}`,
          role: 'assistant',
          content:
            WEBHOOK_URL
              ? 'Ocurrio un error al contactar el agente. Intenta de nuevo.'
              : 'El webhook de n8n no esta configurado aun. Establece NEXT_PUBLIC_N8N_WEBHOOK_URL en el archivo .env.local para activar el chat.',
          ts: Date.now(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 24 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="fixed right-0 top-14 z-30 flex h-[calc(100vh-3.5rem)] w-full sm:w-80 flex-col border-l border-border bg-surface shadow-2xl"
        >
          {/* Chat header */}
          <div className="flex items-center gap-2 border-b border-border px-4 py-3">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-rappi-dim">
              <Robot size={15} weight="fill" className="text-rappi" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-text">AI Analytics</p>
              <p className="text-[10px] text-text-dim">
                {WEBHOOK_URL ? 'Conectado a n8n' : 'Esperando webhook n8n'}
              </p>
            </div>
            <div
              className={`h-2 w-2 rounded-full ${WEBHOOK_URL ? 'bg-emerald-400' : 'bg-amber-400'}`}
            />
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`flex gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
              >
                <div
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                    msg.role === 'user' ? 'bg-rappi' : 'bg-surface-hover border border-border'
                  }`}
                >
                  {msg.role === 'user' ? (
                    <User size={12} weight="fill" className="text-white" />
                  ) : (
                    <Robot size={12} weight="fill" className="text-rappi" />
                  )}
                </div>
                <div
                  className={`rounded-xl px-3 py-2 text-xs leading-relaxed ${
                    msg.role === 'user'
                      ? 'max-w-[220px] bg-rappi text-white rounded-tr-sm'
                      : 'max-w-[260px] bg-surface-hover text-text border border-border rounded-tl-sm'
                  }`}
                >
                  {msg.role === 'user' ? msg.content : (
                    <ReactMarkdown
                      components={{
                        h3: ({ children }) => <p className="font-semibold text-text mb-1">{children}</p>,
                        h4: ({ children }) => <p className="font-medium text-text-dim mb-1">{children}</p>,
                        strong: ({ children }) => <strong className="font-semibold text-text">{children}</strong>,
                        ul: ({ children }) => <ul className="list-disc pl-4 space-y-0.5 my-1">{children}</ul>,
                        li: ({ children }) => <li>{children}</li>,
                        p: ({ children }) => <p className="mb-1 last:mb-0">{children}</p>,
                        table: ({ children }) => (
                          <div className="overflow-x-auto my-1">
                            <table className="text-[10px] border-collapse w-full">{children}</table>
                          </div>
                        ),
                        th: ({ children }) => <th className="border border-border px-1.5 py-0.5 text-left font-semibold bg-bg">{children}</th>,
                        td: ({ children }) => <td className="border border-border px-1.5 py-0.5">{children}</td>,
                      }}
                    >
                      {msg.content}
                    </ReactMarkdown>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex gap-2">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-surface-hover border border-border">
                  <ArrowsClockwise size={12} weight="bold" className="text-rappi animate-spin" />
                </div>
                <div className="rounded-xl rounded-tl-sm border border-border bg-surface-hover px-3 py-2">
                  <div className="flex gap-1">
                    {[0, 1, 2].map(i => (
                      <div
                        key={i}
                        className="h-1.5 w-1.5 rounded-full bg-muted-fg animate-bounce"
                        style={{ animationDelay: `${i * 150}ms` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="border-t border-border p-3">
            <div className="flex items-center gap-2 rounded-lg border border-border bg-bg px-3 py-2 focus-within:border-border-active">
              <input
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder="Pregunta sobre los datos..."
                className="flex-1 bg-transparent text-xs text-text placeholder:text-text-dim outline-none"
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || loading}
                className="flex h-6 w-6 items-center justify-center rounded-md bg-rappi text-white disabled:opacity-40 hover:bg-rappi/90 transition-colors shrink-0"
              >
                <PaperPlaneTilt size={12} weight="fill" />
              </button>
            </div>
            <p className="mt-1.5 text-center text-[9px] text-text-dim">
              Powered by n8n + Claude AI
            </p>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

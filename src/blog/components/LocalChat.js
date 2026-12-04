import React from 'react';
import { Laptop, Send, Square, Trash2 } from 'lucide-react';
import createChatWorker from './createChatWorker';

const INTRO = 'Ask me a question, explore an idea, or use this as a local writing companion.';

export default function LocalChat({ messages, setMessages }) {
  const [input, setInput] = React.useState('');
  const [status, setStatus] = React.useState('idle');
  const [progress, setProgress] = React.useState(null);
  const workerRef = React.useRef(null);
  const assistantIdRef = React.useRef(null);
  const endRef = React.useRef(null);
  const inputRef = React.useRef(null);
  const busy = status === 'loading' || status === 'thinking';

  React.useLayoutEffect(() => {
    const element = inputRef.current;
    if (!element) return;
    element.style.height = 'auto';
    const lineHeight = Number.parseFloat(window.getComputedStyle(element).lineHeight) || 20;
    const maximumHeight = lineHeight * 5;
    const contentHeight = element.scrollHeight;
    element.style.height = `${Math.min(contentHeight, maximumHeight)}px`;
    element.style.overflowY = contentHeight > maximumHeight ? 'auto' : 'hidden';
  }, [input]);

  React.useEffect(() => () => {
    const worker = workerRef.current;
    if (worker) {
      worker.onmessage = null;
      worker.terminate();
    }
    if (assistantIdRef.current) {
      const assistantId = assistantIdRef.current;
      setMessages((current) => current.map((message) => message.id === assistantId && !message.text
        ? { ...message, text: 'Generation stopped when this page was left.' }
        : message));
    }
  }, [setMessages]);

  React.useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: 'nearest' });
  }, [messages]);

  const terminateWorker = () => {
    const worker = workerRef.current;
    workerRef.current = null;
    if (worker) {
      worker.onmessage = null;
      worker.onerror = (event) => event.preventDefault();
      worker.terminate();
    }
  };

  const stop = () => {
    terminateWorker();
    setMessages((current) => current.map((message) => message.id === assistantIdRef.current && !message.text
      ? { ...message, text: 'Generation stopped.' }
      : message));
    assistantIdRef.current = null;
    setStatus('stopped');
  };

  const clear = () => {
    terminateWorker();
    assistantIdRef.current = null;
    setMessages([]);
    setInput('');
    setProgress(null);
    setStatus('idle');
  };

  const send = (event) => {
    event.preventDefault();
    const prompt = input.trim();
    if (!prompt || busy) return;
    const assistantId = `assistant-${Date.now()}`;
    assistantIdRef.current = assistantId;
    const nextMessages = [...messages, { id: `user-${Date.now()}`, role: 'user', text: prompt }, { id: assistantId, role: 'assistant', text: '' }];
    setMessages(nextMessages);
    setInput('');
    setProgress(null);
    setStatus('loading');

    try {
      if (!workerRef.current) workerRef.current = createChatWorker();
      const worker = workerRef.current;
      const modelMessages = [
        { role: 'system', content: 'You are a concise, useful local assistant. Answer clearly in plain language. Never claim to browse the web or verify current facts.' },
        ...nextMessages.filter((message) => message.id !== assistantId).map((message) => ({ role: message.role, content: message.text })),
      ];
      worker.onmessage = ({ data }) => {
        if (workerRef.current !== worker) return;
        if (data.type === 'loading') setStatus('loading');
        if (data.type === 'download') setProgress(data.progress);
        if (data.type === 'ready') setStatus('thinking');
        if (data.type === 'chunk') {
          setStatus('thinking');
          setMessages((current) => current.map((message) => message.id === assistantId
            ? { ...message, text: `${message.text}${data.chunk}` }
            : message));
        }
        if (data.type === 'done') {
          setMessages((current) => current.map((message) => message.id === assistantId ? { ...message, text: data.text } : message));
          assistantIdRef.current = null;
          setStatus('idle');
        }
        if (data.type === 'error') {
          setMessages((current) => current.map((message) => message.id === assistantId ? { ...message, text: `Could not finish: ${data.message}` } : message));
          assistantIdRef.current = null;
          setStatus('error');
          terminateWorker();
        }
      };
      worker.onerror = (event) => {
        event.preventDefault();
        if (workerRef.current !== worker) return;
        setMessages((current) => current.map((message) => message.id === assistantId ? { ...message, text: 'The local model could not finish this response.' } : message));
        assistantIdRef.current = null;
        setStatus('error');
        terminateWorker();
      };
      worker.postMessage({ messages: modelMessages });
    } catch (error) {
      setStatus('error');
      terminateWorker();
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl text-ink">
      <header className="mb-10 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-xs font-bold uppercase text-teal">Rafael's local AI / browser chat</p>
          <h1 className="mt-3 font-display text-5xl font-semibold leading-[0.95] text-ink sm:text-6xl">Chat with SmolLM2</h1>
        </div>
        <span className="inline-flex items-center gap-2 border border-teal/40 bg-teal/5 px-3 py-2 text-xs font-bold uppercase text-teal">
          <Laptop size={16} aria-hidden="true" />
          Runs on your device
        </span>
      </header>

      <section aria-label="Local model privacy notice" className="mb-8 flex gap-4 border-l-2 border-teal bg-elevated px-5 py-5 text-sm leading-6 text-ink">
        <Laptop className="mt-1 shrink-0 text-teal" size={22} aria-hidden="true" />
        <div>
          <h2 className="font-bold">This model runs locally in your browser, on your machine.</h2>
          <p className="text-muted">The first message downloads about 137 MB of model files from Hugging Face. Messages are processed on this device and are not sent to an inference server. This small model can be inaccurate and does not browse the web.</p>
        </div>
      </section>

      <section className="flex min-h-[420px] max-h-[560px] flex-col overflow-hidden md:max-h-[620px]">
        <div className="flex-1 overflow-y-auto px-2 py-3 sm:px-4" aria-live="polite" aria-label="Conversation">
          {!messages.length && (
            <div className="grid min-h-80 place-items-center px-6 text-center">
              <div className="max-w-md">
                <h2 className="font-display text-3xl font-medium text-ink">Start a local conversation</h2>
                <p className="mt-2 text-sm leading-7 text-muted">{INTRO}</p>
              </div>
            </div>
          )}
          <div className="space-y-4">
            {messages.map((message) => (
              <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[82%] border px-4 py-3 ${message.role === 'user' ? 'border-accent/60 bg-accent/15 text-ink' : 'border-line bg-elevated text-ink'}`}> 
                  <span className="mb-1 block text-xs font-bold opacity-70">{message.role === 'user' ? 'You' : 'SmolLM2'}</span>
                  <p className="whitespace-pre-wrap break-words text-sm leading-7">{message.text || 'Thinking on your device...'}</p>
                </div>
              </div>
            ))}
          </div>
          <div ref={endRef} />
        </div>

        {status === 'loading' && (
          <div className="px-2 pb-2 text-xs text-muted" role="status">
            <span>Loading the local model{progress !== null ? `: ${progress}%` : '...'}</span>
            <div className="mt-2 h-1 overflow-hidden bg-line">
              <div
                className={`h-full bg-teal ${progress === null ? 'w-1/3 animate-pulse' : ''}`}
                style={progress === null ? undefined : { width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        <form onSubmit={send} className="border-t border-line px-2 py-4 sm:px-0">
          <div className="flex items-end gap-2">
            <label className="min-w-0 flex-1">
              <span className="sr-only">Message</span>
              <textarea
                ref={inputRef}
                rows={1}
                maxLength={2000}
                value={input}
                disabled={busy}
                placeholder="Message"
                aria-label="Message"
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                    event.preventDefault();
                    event.currentTarget.form?.requestSubmit();
                  }
                }}
                className="block w-full resize-none border border-line bg-panel px-4 py-3 text-sm leading-5 text-ink outline-none transition-colors placeholder:text-muted focus:border-teal focus:ring-1 focus:ring-teal disabled:bg-elevated disabled:text-muted"
              />
            </label>
            <button
              type={busy ? 'button' : 'submit'}
              onClick={busy ? stop : undefined}
              disabled={!busy && !input.trim()}
              aria-label={busy ? 'Stop generation' : 'Send message'}
              title={busy ? 'Stop generation' : 'Send message'}
              className="flex h-11 w-12 shrink-0 items-center justify-center bg-accent text-[#190f0b] transition-colors hover:bg-[#ff9479] focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-paper disabled:cursor-not-allowed disabled:bg-line disabled:text-muted"
            >
              {busy ? <Square size={17} fill="currentColor" aria-hidden="true" /> : <Send size={18} aria-hidden="true" />}
            </button>
          </div>
          <div className="mt-2 flex items-center justify-between gap-3">
            <p className="text-xs leading-5 text-muted">Conversation stays in this open tab only. Closing or refreshing clears it.</p>
            <button
              type="button"
              disabled={!messages.length && !busy}
              onClick={clear}
              className="inline-flex shrink-0 items-center gap-2 px-2 py-1 text-xs font-semibold uppercase text-muted hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Trash2 size={15} aria-hidden="true" />
              Clear
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

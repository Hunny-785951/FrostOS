import { useEffect, useState } from 'react';
import { SiteIconTile } from './SiteIconTile';

interface AiAgentLink {
  id: string;
  name: string;
  tag: string;
  url: string;
}

const AI_AGENTS: AiAgentLink[] = [
  { id: 'chatgpt', name: 'ChatGPT', tag: 'OpenAI', url: 'https://chatgpt.com' },
  { id: 'claude', name: 'Claude', tag: 'Anthropic', url: 'https://claude.ai' },
  { id: 'gemini', name: 'Gemini', tag: 'Google', url: 'https://gemini.google.com' },
  { id: 'perplexity', name: 'Perplexity', tag: 'Search AI', url: 'https://www.perplexity.ai' },
  { id: 'deepseek', name: 'DeepSeek', tag: 'Reasoning', url: 'https://chat.deepseek.com' },
  { id: 'grok', name: 'Grok', tag: 'xAI', url: 'https://grok.com' },
  { id: 'copilot', name: 'Copilot', tag: 'Microsoft', url: 'https://copilot.microsoft.com' },
  { id: 'mistral', name: 'Le Chat', tag: 'Mistral', url: 'https://chat.mistral.ai' },
  { id: 'poe', name: 'Poe', tag: 'Multi-LLM', url: 'https://poe.com' },
  { id: 'huggingchat', name: 'HuggingChat', tag: 'Open Source', url: 'https://huggingface.co/chat' },
  { id: 'notebooklm', name: 'NotebookLM', tag: 'Research', url: 'https://notebooklm.google.com' },
  { id: 'v0', name: 'v0', tag: 'UI Builder', url: 'https://v0.dev' },
];

/** Bottom-right floating toggle button and 3-column grid popover of popular AI agents. */
export function AiAgentsMenu() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented) {
        e.preventDefault();
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <div className="ai-corner-wrap">
      {open && (
        <section
          className="ai-agents-panel glass-pane"
          aria-label="Popular AI Agents"
        >
          <div className="card-head">
            <h2 className="card-kicker">AI Agents</h2>
            <button
              type="button"
              className="ghost-btn"
              aria-label="Close AI Agents"
              onClick={() => setOpen(false)}
            >
              ×
            </button>
          </div>

          <div className="ai-agents-grid">
            {AI_AGENTS.map((agent) => (
              <a
                key={agent.id}
                className="ai-agent-tile"
                href={agent.url}
                title={`${agent.name} · ${agent.tag}`}
              >
                <span className="ai-agent-icon-wrap">
                  <SiteIconTile label={agent.name} url={agent.url} mode="favicon" />
                </span>
                <span className="ai-agent-name">{agent.name}</span>
                <span className="ai-agent-tag">{agent.tag}</span>
              </a>
            ))}
          </div>
        </section>
      )}

      <button
        type="button"
        className={`ai-toggle-btn glass-pane ${open ? 'active' : ''}`}
        aria-expanded={open}
        aria-label="Toggle AI Agents menu"
        onClick={() => setOpen((v) => !v)}
      >
        <svg
          className="ai-sparkle-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 3l1.9 5.2L19 10l-5.1 1.8L12 17l-1.9-5.2L5 10l5.1-1.8L12 3z" />
          <path d="M19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16z" />
        </svg>
        <span>AI Agents</span>
      </button>
    </div>
  );
}

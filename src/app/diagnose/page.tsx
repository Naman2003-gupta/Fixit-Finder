'use client';

import type { CSSProperties } from 'react';
import { Suspense, useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import ThreeDIcon from '@/components/ThreeDIcon';

interface Message {
  id: string;
  role: 'user' | 'ai';
  content: string;
  image?: string;
  timestamp: Date;
  typing?: boolean;
}

interface Project {
  id: string;
  name: string;
  messages: Message[];
  createdAt: Date;
}

const TYPING_DOTS_SVG = `
<svg width="40" height="20" viewBox="0 0 40 20" xmlns="http://www.w3.org/2000/svg">
  <circle cx="8" cy="10" r="4" fill="#6366f1" opacity="0.8">
    <animate attributeName="cy" values="10;4;10" dur="0.8s" repeatCount="indefinite" begin="0s"/>
    <animate attributeName="opacity" values="0.8;1;0.8" dur="0.8s" repeatCount="indefinite" begin="0s"/>
  </circle>
  <circle cx="20" cy="10" r="4" fill="#8b5cf6" opacity="0.8">
    <animate attributeName="cy" values="10;4;10" dur="0.8s" repeatCount="indefinite" begin="0.15s"/>
    <animate attributeName="opacity" values="0.8;1;0.8" dur="0.8s" repeatCount="indefinite" begin="0.15s"/>
  </circle>
  <circle cx="32" cy="10" r="4" fill="#06b6d4" opacity="0.8">
    <animate attributeName="cy" values="10;4;10" dur="0.8s" repeatCount="indefinite" begin="0.3s"/>
    <animate attributeName="opacity" values="0.8;1;0.8" dur="0.8s" repeatCount="indefinite" begin="0.3s"/>
  </circle>
</svg>`;

const WAVE_SVG = `
<svg width="60" height="24" viewBox="0 0 60 24" xmlns="http://www.w3.org/2000/svg">
  <rect x="2" y="8" width="4" height="8" rx="2" fill="#6366f1">
    <animate attributeName="height" values="8;20;8" dur="0.6s" repeatCount="indefinite" begin="0s"/>
    <animate attributeName="y" values="8;2;8" dur="0.6s" repeatCount="indefinite" begin="0s"/>
  </rect>
  <rect x="10" y="6" width="4" height="12" rx="2" fill="#7c3aed">
    <animate attributeName="height" values="12;4;12" dur="0.6s" repeatCount="indefinite" begin="0.1s"/>
    <animate attributeName="y" values="6;10;6" dur="0.6s" repeatCount="indefinite" begin="0.1s"/>
  </rect>
  <rect x="18" y="2" width="4" height="20" rx="2" fill="#8b5cf6">
    <animate attributeName="height" values="20;6;20" dur="0.6s" repeatCount="indefinite" begin="0.05s"/>
    <animate attributeName="y" values="2;9;2" dur="0.6s" repeatCount="indefinite" begin="0.05s"/>
  </rect>
  <rect x="26" y="4" width="4" height="16" rx="2" fill="#6366f1">
    <animate attributeName="height" values="16;8;16" dur="0.6s" repeatCount="indefinite" begin="0.2s"/>
    <animate attributeName="y" values="4;8;4" dur="0.6s" repeatCount="indefinite" begin="0.2s"/>
  </rect>
  <rect x="34" y="2" width="4" height="20" rx="2" fill="#7c3aed">
    <animate attributeName="height" values="20;5;20" dur="0.6s" repeatCount="indefinite" begin="0.15s"/>
    <animate attributeName="y" values="2;9;2" dur="0.6s" repeatCount="indefinite" begin="0.15s"/>
  </rect>
  <rect x="42" y="6" width="4" height="12" rx="2" fill="#8b5cf6">
    <animate attributeName="height" values="12;3;12" dur="0.6s" repeatCount="indefinite" begin="0.25s"/>
    <animate attributeName="y" values="6;10;6" dur="0.6s" repeatCount="indefinite" begin="0.25s"/>
  </rect>
  <rect x="50" y="8" width="4" height="8" rx="2" fill="#06b6d4">
    <animate attributeName="height" values="8;18;8" dur="0.6s" repeatCount="indefinite" begin="0.1s"/>
    <animate attributeName="y" values="8;3;8" dur="0.6s" repeatCount="indefinite" begin="0.1s"/>
  </rect>
</svg>`;

function generateId() {
  return Math.random().toString(36).slice(2);
}

function formatTime(d: Date) {
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function clearSearchParam(param: string) {
  if (typeof window === 'undefined') {
    return;
  }

  const url = new URL(window.location.href);

  if (!url.searchParams.has(param)) {
    return;
  }

  url.searchParams.delete(param);
  const nextSearch = url.searchParams.toString();
  const nextUrl = `${url.pathname}${nextSearch ? `?${nextSearch}` : ''}${url.hash}`;

  window.history.replaceState(window.history.state, '', nextUrl);
}

function DiagnosePageContent() {
  const searchParams = useSearchParams();
  const initialProblem = searchParams.get('problem') || '';

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'ai',
      content: `👋 Hi! I'm **FixIt AI**, your personal device repair assistant.\n\nDescribe your problem, upload a photo, or tap the mic — I'll diagnose it instantly and give you step-by-step fixes.\n\n**What device are you having trouble with?**`,
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState(initialProblem);
  const [loading, setLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [projects, setProjects] = useState<Project[]>([
    { id: 'p1', name: 'Laptop Keyboard Fix', messages: [], createdAt: new Date(Date.now() - 86400000 * 2) },
    { id: 'p2', name: 'iPhone Screen Issue', messages: [], createdAt: new Date(Date.now() - 86400000) },
  ]);
  const [activeProject, setActiveProject] = useState<string | null>(null);
  const [showNewProject, setShowNewProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const sendingRef = useRef(false);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    // Auto-focus input so user can type immediately
    const timer = window.setTimeout(() => textareaRef.current?.focus(), 300);

    return () => window.clearTimeout(timer);
  }, []);

  // Auto-send if problem came from URL
  useEffect(() => {
    if (!initialProblem) {
      return;
    }

    clearSearchParam('problem');

    const timer = window.setTimeout(() => {
      void sendMessage(initialProblem);
    }, 600);

    return () => window.clearTimeout(timer);
  }, [initialProblem]);

  // Auto-start mic if ?mic=1
  useEffect(() => {
    if (searchParams.get('mic') === '1') {
      clearSearchParam('mic');

      const timer = window.setTimeout(() => startRecording(), 400);

      return () => window.clearTimeout(timer);
    }
  }, [searchParams]);

  const formatAIContent = (text: string) => {
    return text.split('\n').map((line, i) => {
      if (line.startsWith('**') && line.endsWith('**')) {
        return <p key={i} style={styles.aiHeading}>{line.replace(/\*\*/g, '')}</p>;
      }
      if (line.match(/^\d+\./)) {
        return (
          <div key={i} style={styles.aiStep}>
            <span style={styles.aiStepNum}>{line.match(/^\d+/)?.[0]}</span>
            <span>{line.replace(/^\d+\.\s*/, '')}</span>
          </div>
        );
      }
      if (line.startsWith('•') || line.startsWith('-')) {
        return <div key={i} style={styles.aiBullet}>• {line.replace(/^[•\-]\s*/, '')}</div>;
      }
      const boldParts = line.split(/\*\*(.*?)\*\*/g).map((part, j) =>
        j % 2 === 1 ? <strong key={j} style={{ color: '#a5b4fc' }}>{part}</strong> : part
      );
      return line ? <p key={i} style={styles.aiPara}>{boldParts}</p> : <br key={i} />;
    });
  };

  const sendMessage = async (overrideText?: string) => {
    const userText = overrideText ?? input;
    const attachedFile = imageFile;
    const attachedPreview = imagePreview;

    if ((!userText.trim() && !attachedFile) || sendingRef.current || loading) return;

    sendingRef.current = true;

    const userMsg: Message = {
      id: generateId(),
      role: 'user',
      content: userText.trim(),
      image: attachedPreview || undefined,
      timestamp: new Date(),
    };

    const typingMsg: Message = {
      id: `typing-${generateId()}`,
      role: 'ai',
      content: '',
      timestamp: new Date(),
      typing: true,
    };

    setMessages(prev => [...prev, userMsg, typingMsg]);
    setInput('');
    setImageFile(null);
    setImagePreview(null);
    setLoading(true);

    try {
      const formData = new FormData();
      if (userText.trim()) formData.append('text', userText.trim());
      if (attachedFile) formData.append('image', attachedFile);

      const response = await fetch('/api/diagnose', { method: 'POST', body: formData });
      const data = await response.json();
      const solution = data.solution || data.error || 'Sorry, I could not diagnose that. Please try again.';

      setMessages(prev => [
        ...prev.filter(m => !m.typing),
        { id: generateId(), role: 'ai', content: solution, timestamp: new Date() }
      ]);
    } catch {
      setMessages(prev => [
        ...prev.filter(m => !m.typing),
        { id: generateId(), role: 'ai', content: '⚠️ Connection error. Please check your network and try again.', timestamp: new Date() }
      ]);
    } finally {
      setLoading(false);
      sendingRef.current = false;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const startRecording = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      alert('Speech recognition not supported in this browser. Try Chrome.');
      return;
    }
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SR();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.onstart = () => setIsRecording(true);
    recognition.onend = () => setIsRecording(false);
    recognition.onresult = (e: any) => {
      const transcript = e.results[0][0].transcript;
      setInput(prev => prev + (prev ? ' ' : '') + transcript);
      textareaRef.current?.focus();
    };
    recognition.start();
  };

  const copyMessage = (id: string, content: string) => {
    navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const clearChat = () => {
    setMessages([{
      id: 'welcome',
      role: 'ai',
      content: `👋 Chat cleared! Start a new diagnosis below.`,
      timestamp: new Date(),
    }]);
  };

  const saveAsProject = () => {
    const name = newProjectName.trim() || `Chat — ${new Date().toLocaleDateString()}`;
    const newP: Project = { id: generateId(), name, messages: [...messages], createdAt: new Date() };
    setProjects(prev => [newP, ...prev]);
    setActiveProject(newP.id);
    setShowNewProject(false);
    setNewProjectName('');
  };

  const deleteProject = (id: string) => {
    setProjects(prev => prev.filter(p => p.id !== id));
    if (activeProject === id) setActiveProject(null);
    setShowDeleteConfirm(null);
  };

  const loadProject = (p: Project) => {
    setMessages(p.messages.length ? p.messages : [{
      id: 'welcome', role: 'ai',
      content: `📂 Loaded project: **${p.name}**\n\nContinue your diagnosis below.`,
      timestamp: new Date(),
    }]);
    setActiveProject(p.id);
  };

  return (
    <div style={{ height: '100vh', width: '100vw', overflow: 'hidden', display: 'flex', flexDirection: 'column', background: 'linear-gradient(160deg,#0a0a1a 0%,#0d0d2b 50%,#0a1628 100%)', position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 9999 }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap');

        @keyframes shimmer { 0%{background-position:-200% center} 100%{background-position:200% center} }
        @keyframes fadeInUp { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
        @keyframes pulse-glow {
          0%,100%{box-shadow:0 0 15px rgba(99,102,241,0.3)}
          50%{box-shadow:0 0 35px rgba(99,102,241,0.7)}
        }
        @keyframes spin { 0%{transform:rotate(0deg)} 100%{transform:rotate(360deg)} }
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }

        * { box-sizing: border-box; }

        .chat-page { font-family: 'DM Sans', sans-serif; }

        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(99,102,241,0.3); border-radius: 4px; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(99,102,241,0.5); }

        .sidebar-logo-link:hover {
          opacity: 0.8;
          transform: scale(0.98);
        }

        .sidebar-project {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 12px;
          border-radius: 10px;
          cursor: pointer;
          transition: all 0.2s ease;
          border: 1px solid transparent;
          font-size: 13px;
          color: #64748b;
          font-family: 'DM Sans', sans-serif;
        }
        .sidebar-project:hover { background: rgba(99,102,241,0.08); color: #a5b4fc; border-color: rgba(99,102,241,0.15); }
        .sidebar-project.active { background: rgba(99,102,241,0.12); color: #a5b4fc; border-color: rgba(99,102,241,0.25); }

        .icon-btn {
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(99,102,241,0.18);
          border-radius: 9px;
          padding: 8px 10px;
          cursor: pointer;
          color: #64748b;
          font-size: 16px;
          transition: all 0.2s ease;
          display: flex; align-items: center; justify-content: center;
          font-family: 'DM Sans', sans-serif;
        }
        .icon-btn:hover { background: rgba(99,102,241,0.12); color: #a5b4fc; border-color: rgba(99,102,241,0.35); }
        .icon-btn.danger:hover { background: rgba(239,68,68,0.1); color: #f87171; border-color: rgba(239,68,68,0.25); }
        .icon-btn.active { background: linear-gradient(135deg,#6366f1,#8b5cf6); color: white; border-color: transparent; animation: pulse-glow 1.5s infinite; }

        .send-btn {
          padding: 11px 20px;
          background: linear-gradient(135deg,#6366f1,#8b5cf6);
          border: none;
          border-radius: 11px;
          color: white;
          font-size: 18px;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 6px 20px rgba(99,102,241,0.3);
          flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
        }
        .send-btn:hover:not(:disabled) { transform: scale(1.06); box-shadow: 0 10px 30px rgba(99,102,241,0.5); }
        .send-btn:disabled { opacity: 0.4; cursor: not-allowed; }

        .chat-textarea {
          flex: 1;
          background: transparent;
          border: none;
          outline: none;
          color: #f1f5f9;
          font-size: 14px;
          font-family: 'DM Sans', sans-serif;
          resize: none;
          max-height: 120px;
          line-height: 1.6;
          padding: 4px 0;
        }
        .chat-textarea::placeholder { color: #334155; }

        .msg-bubble-ai { animation: fadeInUp 0.35s ease forwards; }
        .msg-bubble-user { animation: fadeIn 0.25s ease forwards; }

        .action-chip {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 5px 12px;
          background: rgba(99,102,241,0.08);
          border: 1px solid rgba(99,102,241,0.2);
          border-radius: 50px;
          font-size: 12px;
          color: #818cf8;
          cursor: pointer;
          transition: all 0.2s ease;
          font-family: 'DM Sans', sans-serif;
        }
        .action-chip:hover { background: rgba(99,102,241,0.15); color: #a5b4fc; transform: translateY(-1px); }

        .quick-chip {
          padding: 7px 14px;
          background: rgba(99,102,241,0.07);
          border: 1px solid rgba(99,102,241,0.18);
          border-radius: 50px;
          font-size: 12px;
          color: #64748b;
          cursor: pointer;
          transition: all 0.2s ease;
          white-space: nowrap;
          font-family: 'DM Sans', sans-serif;
        }
        .quick-chip:hover { background: rgba(99,102,241,0.14); color: #a5b4fc; border-color: rgba(99,102,241,0.35); transform: translateY(-1px); }

        .orb-fixed {
          position: fixed;
          border-radius: 50%;
          pointer-events: none;
          z-index: 0;
        }

        @media (max-width: 768px) {
          .sidebar { display: none !important; }
        }
      `}</style>

      {/* BG orbs */}
      <div className="orb-fixed" style={{ width: 500, height: 500, background: 'radial-gradient(circle,rgba(99,102,241,0.14) 0%,transparent 70%)', top: -120, right: -120 }} />
      <div className="orb-fixed" style={{ width: 350, height: 350, background: 'radial-gradient(circle,rgba(139,92,246,0.1) 0%,transparent 70%)', bottom: -80, left: -80 }} />

      <div className="chat-page" style={styles.root}>

        {/* ── SIDEBAR ── */}
        <aside className="sidebar" style={{ ...styles.sidebar, transform: sidebarOpen ? 'translateX(0)' : 'translateX(-100%)' }}>
          {/* Logo — click to go home */}
          <Link href="/" style={{ ...styles.sidebarLogo, textDecoration: 'none', cursor: 'pointer' }}>
            <div style={styles.sidebarLogoIcon}>
              <ThreeDIcon name="brand" size={26} />
            </div>
            <span style={styles.sidebarLogoText}>Fix<span style={styles.logoAccent}>It</span>AI</span>
          </Link>

          <div style={styles.sidebarDivider} />

          {/* New Chat */}
          <button className="icon-btn" style={{ width: '100%', justifyContent: 'flex-start', gap: 8, padding: '10px 14px', marginBottom: 8 }} onClick={clearChat}>
            <ThreeDIcon name="chat" size={18} float={false} />
            <span style={{ fontSize: 13, fontWeight: 600 }}>New Chat</span>
          </button>

          {/* Save as Project */}
          {!showNewProject ? (
            <button className="icon-btn" style={{ width: '100%', justifyContent: 'flex-start', gap: 8, padding: '10px 14px', marginBottom: 16 }} onClick={() => setShowNewProject(true)}>
              <ThreeDIcon name="package" size={18} float={false} />
              <span style={{ fontSize: 13, fontWeight: 600 }}>Save as Project</span>
            </button>
          ) : (
            <div style={styles.newProjectForm}>
              <input
                autoFocus
                value={newProjectName}
                onChange={e => setNewProjectName(e.target.value)}
                placeholder="Project name..."
                onKeyDown={e => e.key === 'Enter' && saveAsProject()}
                style={styles.newProjectInput}
              />
              <div style={{ display: 'flex', gap: 6 }}>
                <button className="icon-btn" style={{ flex: 1, fontSize: 12 }} onClick={saveAsProject}>Save</button>
                <button className="icon-btn danger" style={{ flex: 1, fontSize: 12 }} onClick={() => setShowNewProject(false)}>Cancel</button>
              </div>
            </div>
          )}

          {/* Projects list */}
          <p style={styles.sidebarSectionLabel}>PROJECTS</p>
          <div style={styles.projectsList}>
            {projects.map(p => (
              <div key={p.id} style={{ position: 'relative' }}>
                <div
                  className={`sidebar-project ${activeProject === p.id ? 'active' : ''}`}
                  onClick={() => loadProject(p)}
                >
                  <span>📂</span>
                  <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</span>
                  {showDeleteConfirm === p.id ? (
                    <span
                      style={{ color: '#f87171', fontSize: 11, fontWeight: 700 }}
                      onClick={e => { e.stopPropagation(); deleteProject(p.id); }}
                    >✕ Delete</span>
                  ) : (
                    <span
                      style={{ color: '#334155', fontSize: 16, lineHeight: 1 }}
                      onClick={e => { e.stopPropagation(); setShowDeleteConfirm(p.id); }}
                    >⋯</span>
                  )}
                </div>
              </div>
            ))}
            {projects.length === 0 && (
              <p style={{ fontSize: 12, color: '#334155', padding: '8px 12px' }}>No saved projects yet</p>
            )}
          </div>

          <div style={{ flex: 1 }} />
          <div style={styles.sidebarDivider} />

          {/* Bottom nav */}
          <Link href="/" style={styles.sidebarNavLink}>
            <ThreeDIcon name="home" size={18} float={false} />
            Home
          </Link>
          <Link href="/shops" style={styles.sidebarNavLink}>
            <ThreeDIcon name="shop" size={18} float={false} />
            Find Shops
          </Link>
          <Link href="/dashboard" style={styles.sidebarNavLink}>
            <ThreeDIcon name="dashboard" size={18} float={false} />
            Dashboard
          </Link>
        </aside>

        {/* ── MAIN CHAT AREA ── */}
        <main style={styles.main}>

          {/* Top bar */}
          <div style={styles.topBar}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button className="icon-btn" onClick={() => setSidebarOpen(v => !v)} title="Toggle sidebar">
                {sidebarOpen ? '◀' : '▶'}
              </button>
              <div style={styles.topBarTitle}>
                <div style={styles.aiStatusDot} />
                <span style={styles.topBarName}>FixIt AI</span>
                <span style={styles.topBarSub}>Online · Repair Expert</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="icon-btn" title="Save project" onClick={() => setShowNewProject(true)}>
                <ThreeDIcon name="save" size={18} float={false} />
              </button>
              <button className="icon-btn danger" title="Clear chat" onClick={clearChat}>
                <ThreeDIcon name="trash" size={18} float={false} />
              </button>
              <Link href="/" style={{ textDecoration: 'none' }}>
                <button className="icon-btn" title="Home">
                  <ThreeDIcon name="home" size={18} float={false} />
                </button>
              </Link>
            </div>
          </div>

          {/* Messages */}
          <div style={styles.messagesArea}>

            {/* Quick prompts (only show if just welcome) */}
            {messages.length === 1 && (
              <div style={styles.quickPrompts}>
                <p style={styles.quickPromptsLabel}>💡 Try asking about:</p>
                <div style={styles.quickChips}>
                  {[
                    '💻 Laptop keyboard not working',
                    '📱 iPhone screen cracked',
                    '🔋 Battery draining fast',
                    '📡 WiFi keeps disconnecting',
                    '🖥️ PC won\'t turn on',
                    '🎧 Headphones no sound',
                  ].map((q, i) => (
                    <button key={i} className="quick-chip" onClick={() => { setInput(q.replace(/^.\s/, '')); textareaRef.current?.focus(); }}>
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg, idx) => (
              <div key={msg.id} style={msg.role === 'user' ? styles.msgRowUser : styles.msgRowAi}
                className={msg.role === 'ai' ? 'msg-bubble-ai' : 'msg-bubble-user'}
              >
                {/* AI avatar */}
                {msg.role === 'ai' && (
                  <div style={styles.aiAvatar}>
                    <ThreeDIcon name="neural" size={24} />
                  </div>
                )}

                <div style={{ maxWidth: '72%', display: 'flex', flexDirection: 'column', gap: 4, alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                  {/* Image if attached */}
                  {msg.image && (
                    <img src={msg.image} alt="uploaded" style={styles.msgImage} />
                  )}

                  {/* Typing animation */}
                  {msg.typing ? (
                    <div style={styles.typingBubble}>
                      <div dangerouslySetInnerHTML={{ __html: TYPING_DOTS_SVG }} />
                    </div>
                  ) : (
                    <div style={msg.role === 'user' ? styles.userBubble : styles.aiBubble}>
                      {msg.role === 'ai' ? formatAIContent(msg.content) : <p style={{ margin: 0 }}>{msg.content}</p>}
                    </div>
                  )}

                  {/* Timestamp + actions */}
                  {!msg.typing && (
                    <div style={styles.msgMeta}>
                      <span style={styles.msgTime}>{formatTime(msg.timestamp)}</span>
                      {msg.role === 'ai' && !msg.typing && (
                        <div style={{ display: 'flex', gap: 4 }}>
                          <button className="action-chip" onClick={() => copyMessage(msg.id, msg.content)}>
                            {copiedId === msg.id ? '✅ Copied' : '📋 Copy'}
                          </button>
                          <Link href="/shops" style={{ textDecoration: 'none' }}>
                            <button className="action-chip">
                              <ThreeDIcon name="shop" size={14} float={false} />
                              Find Shop
                            </button>
                          </Link>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* User avatar */}
                {msg.role === 'user' && (
                  <div style={styles.userAvatar}>
                    <ThreeDIcon name="user" size={24} />
                  </div>
                )}
              </div>
            ))}

            <div ref={messagesEndRef} />
          </div>

          {/* Image preview */}
          {imagePreview && (
            <div style={styles.imagePreviewBar}>
              <img src={imagePreview} alt="preview" style={styles.imageThumb} />
              <span style={{ fontSize: 12, color: '#64748b', flex: 1 }}>{imageFile?.name}</span>
              <button className="icon-btn danger" onClick={() => { setImagePreview(null); setImageFile(null); }}>✕</button>
            </div>
          )}

          {/* Input bar */}
          <div style={styles.inputArea}>
            <div style={styles.inputBox}>
              {/* Left icons */}
              <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                <input ref={imageInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageChange} />
                <button className="icon-btn" title="Upload image" onClick={() => imageInputRef.current?.click()}>
                  <ThreeDIcon name="camera" size={18} float={false} />
                </button>
              </div>

              {/* Textarea */}
              <textarea
                ref={textareaRef}
                className="chat-textarea"
                placeholder={isRecording ? 'Listening...' : 'Describe your device problem... (Enter to send)'}
                value={isRecording ? '🎤 Recording...' : input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={1}
                disabled={isRecording || loading}
              />

              {/* Right icons */}
              <div style={{ display: 'flex', gap: 6, flexShrink: 0, alignItems: 'center' }}>
                {/* Voice wave GIF replacement using SVG */}
                {isRecording && (
                  <div dangerouslySetInnerHTML={{ __html: WAVE_SVG }} />
                )}
                <button
                  className={`icon-btn ${isRecording ? 'active' : ''}`}
                  title={isRecording ? 'Stop recording' : 'Voice input'}
                  onClick={startRecording}
                >
                  <ThreeDIcon name="microphone" size={18} float={false} />
                </button>
                <button className="send-btn" disabled={(!input.trim() && !imageFile) || loading} onClick={() => sendMessage()}>
                  {loading ? (
                    <span style={{ display: 'inline-block', width: 18, height: 18, border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid white', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                  ) : <ThreeDIcon name="search" size={18} float={false} />}
                </button>
              </div>
            </div>

            <p style={styles.inputHint}>
              Press <kbd style={styles.kbd}>Enter</kbd> to send · <kbd style={styles.kbd}>Shift+Enter</kbd> for new line · 🎤 for voice
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}

export default function DiagnosePage() {
  return (
    <Suspense fallback={null}>
      <DiagnosePageContent />
    </Suspense>
  );
}

const glassPanelStrong: CSSProperties = {
  background:
    'linear-gradient(150deg, rgba(255, 255, 255, 0.16), transparent 48%), rgba(8, 15, 29, 0.58)',
  border: '1px solid rgba(148, 163, 184, 0.14)',
  boxShadow: '0 26px 72px rgba(2, 6, 23, 0.28)',
  backdropFilter: 'blur(24px) saturate(170%)',
  WebkitBackdropFilter: 'blur(24px) saturate(170%)',
};

const glassPanelSoft: CSSProperties = {
  background:
    'linear-gradient(150deg, rgba(255, 255, 255, 0.12), transparent 48%), rgba(8, 15, 29, 0.42)',
  border: '1px solid rgba(148, 163, 184, 0.12)',
  boxShadow: '0 18px 40px rgba(2, 6, 23, 0.22)',
  backdropFilter: 'blur(20px) saturate(160%)',
  WebkitBackdropFilter: 'blur(20px) saturate(160%)',
};

const styles: Record<string, CSSProperties> = {
  root: {
    display: 'flex',
    height: '100%',
    width: '100%',
    background: 'transparent',
    overflow: 'hidden',
    position: 'relative',
    zIndex: 1,
    flex: 1,
  },

  // ── SIDEBAR ──
  sidebar: {
    ...glassPanelStrong,
    width: 260,
    flexShrink: 0,
    borderRight: '1px solid rgba(99,102,241,0.12)',
    display: 'flex',
    flexDirection: 'column',
    padding: '20px 12px 16px',
    gap: 4,
    transition: 'transform 0.3s ease',
    overflowY: 'auto',
    position: 'relative',
    zIndex: 2,
  },
  sidebarLogo: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '4px 8px 12px',
    transition: 'opacity 0.2s ease, transform 0.2s ease',
  },
  sidebarLogoIcon: {
    width: 32,
    height: 32,
    borderRadius: 9,
    background: 'linear-gradient(135deg,rgba(99,102,241,0.3),rgba(139,92,246,0.2))',
    border: '1px solid rgba(99,102,241,0.3)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 16,
  },
  sidebarLogoText: {
    fontFamily: "'Syne', sans-serif",
    fontSize: 18,
    fontWeight: 800,
    color: '#f1f5f9',
  },
  logoAccent: {
    background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  sidebarDivider: {
    height: 1,
    background: 'rgba(99,102,241,0.1)',
    margin: '8px 0',
  },
  sidebarSectionLabel: {
    fontSize: 10,
    fontWeight: 700,
    letterSpacing: '1.5px',
    color: '#334155',
    padding: '4px 12px 6px',
  },
  projectsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
    overflowY: 'auto',
    maxHeight: 280,
  },
  newProjectForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    padding: '4px 0 12px',
  },
  newProjectInput: {
    padding: '8px 12px',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(99,102,241,0.25)',
    borderRadius: 9,
    color: '#f1f5f9',
    fontSize: 13,
    fontFamily: "'DM Sans', sans-serif",
    outline: 'none',
  },
  sidebarNavLink: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '9px 12px',
    borderRadius: 10,
    textDecoration: 'none',
    color: '#475569',
    fontSize: 13,
    transition: 'all 0.2s ease',
    fontFamily: "'DM Sans', sans-serif",
  },

  // ── MAIN ──
  main: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    position: 'relative',
  },

  // Top bar
  topBar: {
    ...glassPanelStrong,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '14px 20px',
    borderBottom: '1px solid rgba(99,102,241,0.12)',
    flexShrink: 0,
    zIndex: 2,
    margin: '16px 16px 0',
    borderRadius: 24,
  },
  topBarTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  aiStatusDot: {
    width: 8,
    height: 8,
    borderRadius: '50%',
    background: '#10b981',
    boxShadow: '0 0 8px #10b981',
    animation: 'blink 2s infinite',
  },
  topBarName: {
    fontFamily: "'Syne', sans-serif",
    fontSize: 16,
    fontWeight: 700,
    color: '#f1f5f9',
  },
  topBarSub: {
    fontSize: 11,
    color: '#475569',
    marginLeft: 2,
  },

  // Messages area
  messagesArea: {
    flex: 1,
    overflowY: 'auto',
    padding: '24px 20px',
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
  },

  // Quick prompts
  quickPrompts: {
    ...glassPanelSoft,
    textAlign: 'center',
    padding: '18px 18px 14px',
    borderRadius: 28,
    maxWidth: 860,
    width: '100%',
    alignSelf: 'center',
  },
  quickPromptsLabel: {
    fontSize: 13,
    color: '#475569',
    marginBottom: 12,
  },
  quickChips: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },

  // Message rows
  msgRowAi: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 12,
  },
  msgRowUser: {
    display: 'flex',
    alignItems: 'flex-end',
    gap: 12,
    justifyContent: 'flex-end',
    flexDirection: 'row-reverse',
  },

  // Avatars
  aiAvatar: {
    width: 36,
    height: 36,
    borderRadius: 10,
    background: 'linear-gradient(135deg,rgba(99,102,241,0.25),rgba(139,92,246,0.15))',
    border: '1px solid rgba(99,102,241,0.3)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    marginTop: 4,
  },
  userAvatar: {
    width: 36,
    height: 36,
    borderRadius: 10,
    background: 'rgba(99,102,241,0.15)',
    border: '1px solid rgba(99,102,241,0.2)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 18,
    flexShrink: 0,
  },

  // Bubbles
  aiBubble: {
    ...glassPanelSoft,
    borderRadius: '4px 18px 18px 18px',
    padding: '14px 18px',
    color: '#cbd5e1',
    fontSize: 14,
    lineHeight: 1.7,
  },
  userBubble: {
    background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
    borderRadius: '18px 4px 18px 18px',
    padding: '12px 18px',
    color: 'white',
    fontSize: 14,
    lineHeight: 1.6,
    boxShadow: '0 8px 24px rgba(99,102,241,0.3)',
  },
  typingBubble: {
    ...glassPanelSoft,
    borderRadius: '4px 18px 18px 18px',
    padding: '10px 16px',
    display: 'inline-flex',
    alignItems: 'center',
  },
  msgImage: {
    maxWidth: 240,
    borderRadius: 12,
    border: '1px solid rgba(99,102,241,0.2)',
  },
  msgMeta: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  msgTime: {
    fontSize: 11,
    color: '#334155',
  },

  // AI content formatting
  aiHeading: {
    fontFamily: "'Syne', sans-serif",
    fontSize: 15,
    fontWeight: 700,
    color: '#a5b4fc',
    margin: '10px 0 4px',
  },
  aiStep: {
    display: 'flex',
    gap: 10,
    alignItems: 'flex-start',
    margin: '6px 0',
    color: '#cbd5e1',
    fontSize: 14,
  },
  aiStepNum: {
    minWidth: 22,
    height: 22,
    borderRadius: '50%',
    background: 'rgba(99,102,241,0.2)',
    border: '1px solid rgba(99,102,241,0.3)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 11,
    fontWeight: 700,
    color: '#818cf8',
    flexShrink: 0,
    marginTop: 1,
  },
  aiBullet: {
    margin: '4px 0 4px 8px',
    color: '#94a3b8',
    fontSize: 14,
  },
  aiPara: {
    margin: '3px 0',
    color: '#94a3b8',
    fontSize: 14,
  },

  // Image preview bar above input
  imagePreviewBar: {
    ...glassPanelSoft,
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '8px 20px',
    borderTop: '1px solid rgba(99,102,241,0.1)',
    margin: '0 16px',
    borderRadius: 18,
  },
  imageThumb: {
    width: 40,
    height: 40,
    objectFit: 'cover',
    borderRadius: 8,
    border: '1px solid rgba(99,102,241,0.2)',
  },

  // Input area
  inputArea: {
    ...glassPanelStrong,
    padding: '12px 20px 16px',
    borderTop: '1px solid rgba(99,102,241,0.12)',
    flexShrink: 0,
    margin: '0 16px 16px',
    borderRadius: 24,
  },
  inputBox: {
    ...glassPanelSoft,
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    borderRadius: 14,
    padding: '10px 12px',
    boxShadow: '0 0 0 0 rgba(99,102,241,0)',
    transition: 'box-shadow 0.3s ease',
  },
  inputHint: {
    fontSize: 11,
    color: '#1e293b',
    textAlign: 'center',
    marginTop: 8,
    letterSpacing: '0.2px',
  },
  kbd: {
    background: 'rgba(99,102,241,0.1)',
    border: '1px solid rgba(99,102,241,0.2)',
    borderRadius: 4,
    padding: '1px 5px',
    fontSize: 10,
    color: '#6366f1',
    fontFamily: 'monospace',
  },
};

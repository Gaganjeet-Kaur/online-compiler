import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Keyboard, Info, Settings, X, Command, Sparkles,
  History as HistoryIcon, Clock, Zap, HardDrive,
  ChevronDown, ChevronUp, Code2, Cpu, Globe, GitBranch,
  ToggleLeft, ToggleRight, Github, ExternalLink
} from 'lucide-react';

const PANEL_ANIM = {
  initial: { opacity: 0, x: 16, scale: 0.97 },
  animate: { opacity: 1, x: 0, scale: 1 },
  exit:    { opacity: 0, x: 16, scale: 0.97 },
  transition: { duration: 0.15 },
};

// ── Reusable toggle row ──────────────────────────────────────────────────────
const ToggleRow = ({ label, value, onChange }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
    <span style={{ fontFamily: 'var(--font-display)', fontSize: '13px', color: 'var(--color-body)' }}>
      {label}
    </span>
    <button
      onClick={() => onChange(!value)}
      style={{ background: 'none', border: 'none', cursor: 'pointer', color: value ? 'var(--color-primary)' : 'var(--color-muted)', display: 'flex' }}
    >
      {value ? <ToggleRight size={22} /> : <ToggleLeft size={22} />}
    </button>
  </div>
);

// ── Reusable select row ──────────────────────────────────────────────────────
const SelectRow = ({ label, value, options, onChange }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
    <span style={{ fontFamily: 'var(--font-display)', fontSize: '13px', color: 'var(--color-body)', flexShrink: 0 }}>
      {label}
    </span>
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      style={{
        background: 'var(--color-canvas-soft)',
        border: '1px solid var(--color-hairline)',
        borderRadius: 'var(--radius-xs)',
        color: 'var(--color-ink)',
        fontFamily: 'var(--font-code)',
        fontSize: '11px',
        padding: '3px 6px',
        cursor: 'pointer',
        outline: 'none',
        maxWidth: '110px',
      }}
    >
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  </div>
);

// ── Reusable stepper row ─────────────────────────────────────────────────────
const StepRow = ({ label, value, min, max, onChange }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
    <span style={{ fontFamily: 'var(--font-display)', fontSize: '13px', color: 'var(--color-body)' }}>
      {label}
    </span>
    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
      <button
        onClick={() => onChange(Math.max(min, value - 1))}
        className="btn-ghost"
        style={{ padding: '2px 7px', fontFamily: 'var(--font-code)', fontSize: '14px' }}
      >−</button>
      <span style={{ fontFamily: 'var(--font-code)', fontSize: '12px', color: 'var(--color-ink)', minWidth: '18px', textAlign: 'center' }}>
        {value}
      </span>
      <button
        onClick={() => onChange(Math.min(max, value + 1))}
        className="btn-ghost"
        style={{ padding: '2px 7px', fontFamily: 'var(--font-code)', fontSize: '14px' }}
      >+</button>
    </div>
  </div>
);

// ── Info stack row ───────────────────────────────────────────────────────────
const InfoRow = ({ icon: Icon, label, value }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 0', borderBottom: '1px solid var(--color-hairline-soft)' }}>
    <Icon size={13} color="var(--color-primary)" strokeWidth={2} />
    <span style={{ fontFamily: 'var(--font-display)', fontSize: '12px', color: 'var(--color-muted)', flex: 1 }}>{label}</span>
    <span style={{ fontFamily: 'var(--font-code)', fontSize: '11px', color: 'var(--color-ink)', fontWeight: 600 }}>{value}</span>
  </div>
);

// ── Panel header ─────────────────────────────────────────────────────────────
const PanelHeader = ({ icon: Icon, title, onClose }) => (
  <div className="panel-header" style={{ justifyContent: 'space-between', padding: '0 16px' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <Icon size={13} color="var(--color-muted)" />
      <span className="label-micro">{title}</span>
    </div>
    <button onClick={onClose} className="btn-ghost" style={{ padding: '4px' }}>
      <X size={13} />
    </button>
  </div>
);

// ── Section divider ──────────────────────────────────────────────────────────
const SectionLabel = ({ children }) => (
  <div style={{
    fontFamily: 'var(--font-display)', fontSize: '9px', fontWeight: 700,
    letterSpacing: '1px', textTransform: 'uppercase', color: 'var(--color-muted-soft)',
    paddingTop: '4px', paddingBottom: '2px'
  }}>
    {children}
  </div>
);

// ────────────────────────────────────────────────────────────────────────────

const RightSidebar = ({ onOpenAI, history, editorSettings = {}, onSettingsChange, language, isWeb }) => {
  const [activePanel, setActivePanel] = useState(null);
  const [expandedRun, setExpandedRun] = useState(null);

  const shortcuts = [
    { keys: ['Ctrl', '↵'], action: 'Execute Code' },
    { keys: ['Ctrl', 'S'],  action: 'Execute Code' },
    { keys: ['Ctrl', 'L'],  action: 'Clear Terminal' },
    { keys: ['Alt', 'P'],   action: 'Toggle Preview' },
    { keys: ['Esc'],        action: 'Reset Status' },
    { keys: ['Ctrl', '+'],  action: 'Zoom In' },
    { keys: ['Ctrl', '-'],  action: 'Zoom Out' },
    { keys: ['Ctrl', '0'],  action: 'Reset Zoom' },
  ];

  const toggle = (id) => setActivePanel(activePanel === id ? null : id);
  const close   = ()  => setActivePanel(null);

  const set = (key, val) => onSettingsChange?.(key, val);

  const LANGUAGES_INFO = [
    'Python 3.11', 'C++ (G++ 12)', 'Java 17', 'JavaScript (Node 20)', 'HTML5', 'Pure CSS',
  ];

  return (
    <div style={{ display: 'flex', position: 'relative' }}>

      {/* ── Utility Bar ── */}
      <aside className="utility-bar">

        {/* AI */}
        <button className="utility-btn" onClick={onOpenAI} title="Ask AI Assistant" style={{ color: 'var(--color-primary)' }}>
          <Sparkles size={18} />
        </button>

        <div style={{ width: '24px', height: '1px', background: 'var(--color-hairline)', margin: '2px 0' }} />

        {/* History */}
        <button className={`utility-btn ${activePanel === 'history' ? 'active' : ''}`} onClick={() => toggle('history')} title="Execution History">
          <HistoryIcon size={18} />
        </button>

        {/* Shortcuts */}
        <button className={`utility-btn ${activePanel === 'shortcuts' ? 'active' : ''}`} onClick={() => toggle('shortcuts')} title="Keyboard Shortcuts">
          <Keyboard size={18} />
        </button>

        {/* Settings */}
        <button className={`utility-btn ${activePanel === 'settings' ? 'active' : ''}`} onClick={() => toggle('settings')} title="Editor Settings">
          <Settings size={18} />
        </button>

        {/* Info */}
        <button className={`utility-btn ${activePanel === 'info' ? 'active' : ''}`} onClick={() => toggle('info')} title="Project Info">
          <Info size={18} />
        </button>
      </aside>

      {/* ── Slide-out Panels ── */}
      <AnimatePresence>

        {/* ── Shortcuts ── */}
        {activePanel === 'shortcuts' && (
          <motion.div key="shortcuts" {...PANEL_ANIM} className="shortcuts-panel">
            <PanelHeader icon={Command} title="Shortcuts" onClose={close} />
            <div className="shortcuts-list">
              {shortcuts.map((s, idx) => (
                <div key={idx} className="shortcut-item">
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: '13px', color: 'var(--color-body)' }}>
                    {s.action}
                  </span>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    {s.keys.map((k, ki) => <kbd key={ki} className="kbd-tag">{k}</kbd>)}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* ── History ── */}
        {activePanel === 'history' && (
          <motion.div key="history" {...PANEL_ANIM} className="shortcuts-panel" style={{ width: '340px' }}>
            <PanelHeader icon={HistoryIcon} title="Run History" onClose={close} />
            <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px', overflowY: 'auto', maxHeight: 'calc(100vh - 120px)' }} className="no-scrollbar">
              {history?.length > 0 ? (
                [...history].reverse().map((run, idx) => (
                  <div
                    key={run.id}
                    style={{ padding: '12px', background: 'var(--color-surface-card)', borderRadius: 'var(--radius-md)', border: `1px solid ${expandedRun === run.id ? 'var(--color-primary)' : 'var(--color-hairline)'}`, cursor: 'pointer', transition: 'border-color 0.15s' }}
                    onClick={() => setExpandedRun(expandedRun === run.id ? null : run.id)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: expandedRun === run.id ? '10px' : 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontFamily: 'var(--font-code)', fontSize: '11px', fontWeight: 600, color: 'var(--color-muted)' }}>Run #{history.length - idx}</span>
                        <span className="badge-pill" style={{ fontSize: '9px', padding: '2px 7px', letterSpacing: '0.5px' }}>{run.language}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontFamily: 'var(--font-code)', fontSize: '10px', color: 'var(--color-muted)' }}>
                          {new Date(run.id).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        {expandedRun === run.id ? <ChevronUp size={11} color="var(--color-muted)" /> : <ChevronDown size={11} color="var(--color-muted)" />}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <Zap size={10} color="var(--color-primary)" />
                        <span style={{ fontFamily: 'var(--font-code)', fontSize: '11px', color: 'var(--color-ink)', fontWeight: 600 }}>{run.time}ms</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <HardDrive size={10} color="var(--color-primary)" />
                        <span style={{ fontFamily: 'var(--font-code)', fontSize: '11px', color: 'var(--color-ink)', fontWeight: 600 }}>{run.memory}MB</span>
                      </div>
                    </div>
                    <AnimatePresence>
                      {expandedRun === run.id && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.15 }} style={{ overflow: 'hidden', marginTop: '10px' }}>
                          <div style={{ background: 'var(--color-canvas-soft)', border: '1px solid var(--color-hairline)', padding: '10px 12px', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-code)', fontSize: '11px', maxHeight: '140px', overflowY: 'auto' }}>
                            {run.stdout && <div style={{ color: 'var(--color-ink)', whiteSpace: 'pre-wrap' }}>{run.stdout}</div>}
                            {run.stderr && <div style={{ color: 'var(--color-error)', whiteSpace: 'pre-wrap', marginTop: run.stdout ? '8px' : 0 }}>{run.stderr}</div>}
                            {!run.stdout && !run.stderr && <div style={{ color: 'var(--color-muted)', fontStyle: 'italic' }}>No output</div>}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))
              ) : (
                <div style={{ textAlign: 'center', padding: '40px 0', opacity: 0.35 }}>
                  <HistoryIcon size={28} strokeWidth={1.5} color="var(--color-muted)" style={{ marginBottom: '10px' }} />
                  <p style={{ fontFamily: 'var(--font-display)', fontSize: '12px', color: 'var(--color-muted)' }}>No history yet</p>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* ── Settings ── */}
        {activePanel === 'settings' && (
          <motion.div key="settings" {...PANEL_ANIM} className="shortcuts-panel" style={{ width: '300px' }}>
            <PanelHeader icon={Settings} title="Editor Settings" onClose={close} />
            <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px', overflowY: 'auto', maxHeight: 'calc(100vh - 120px)' }} className="no-scrollbar">

              <SectionLabel>Indentation</SectionLabel>
              <StepRow
                label="Tab Size"
                value={editorSettings.tabSize ?? 2}
                min={1} max={8}
                onChange={v => set('tabSize', v)}
              />
              <SelectRow
                label="Insert Spaces"
                value={editorSettings.insertSpaces ?? 'true'}
                options={[{ value: 'true', label: 'Spaces' }, { value: 'false', label: 'Tabs' }]}
                onChange={v => set('insertSpaces', v)}
              />

              <div style={{ height: '1px', background: 'var(--color-hairline)' }} />
              <SectionLabel>Display</SectionLabel>
              <ToggleRow label="Minimap" value={editorSettings.minimap ?? false} onChange={v => set('minimap', v)} />
              <SelectRow
                label="Line Numbers"
                value={editorSettings.lineNumbers ?? 'on'}
                options={[{ value: 'on', label: 'On' }, { value: 'off', label: 'Off' }, { value: 'relative', label: 'Relative' }]}
                onChange={v => set('lineNumbers', v)}
              />
              <SelectRow
                label="Word Wrap"
                value={editorSettings.wordWrap ?? 'off'}
                options={[{ value: 'off', label: 'Off' }, { value: 'on', label: 'On' }, { value: 'wordWrapColumn', label: 'Column' }]}
                onChange={v => set('wordWrap', v)}
              />
              <SelectRow
                label="Whitespace"
                value={editorSettings.renderWhitespace ?? 'none'}
                options={[{ value: 'none', label: 'None' }, { value: 'boundary', label: 'Boundary' }, { value: 'all', label: 'All' }]}
                onChange={v => set('renderWhitespace', v)}
              />

              <div style={{ height: '1px', background: 'var(--color-hairline)' }} />
              <SectionLabel>Cursor</SectionLabel>
              <SelectRow
                label="Cursor Style"
                value={editorSettings.cursorStyle ?? 'line'}
                options={[
                  { value: 'line', label: 'Line' },
                  { value: 'block', label: 'Block' },
                  { value: 'underline', label: 'Underline' },
                  { value: 'line-thin', label: 'Thin Line' },
                ]}
                onChange={v => set('cursorStyle', v)}
              />

              <div style={{ height: '1px', background: 'var(--color-hairline)' }} />
              {/* Reset button */}
              <button
                onClick={() => {
                  const defaults = { tabSize: 2, wordWrap: 'off', minimap: false, lineNumbers: 'on', renderWhitespace: 'none', cursorStyle: 'line', insertSpaces: 'true' };
                  Object.entries(defaults).forEach(([k, v]) => set(k, v));
                }}
                className="btn-secondary"
                style={{ width: '100%', justifyContent: 'center', fontSize: '12px', height: '34px' }}
              >
                Reset to Defaults
              </button>
            </div>
          </motion.div>
        )}

        {/* ── Info ── */}
        {activePanel === 'info' && (
          <motion.div key="info" {...PANEL_ANIM} className="shortcuts-panel" style={{ width: '300px' }}>
            <PanelHeader icon={Info} title="Project Info" onClose={close} />
            <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '4px', overflowY: 'auto', maxHeight: 'calc(100vh - 120px)' }} className="no-scrollbar">

              {/* Wordmark */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingBottom: '14px', borderBottom: '1px solid var(--color-hairline)' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: 'var(--radius-sm)', background: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Code2 size={16} color="#fff" />
                </div>
                <div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '14px', fontWeight: 600, color: 'var(--color-ink)' }}>ProCompiler</div>
                  <div style={{ fontFamily: 'var(--font-code)', fontSize: '10px', color: 'var(--color-muted)' }}>v2.5.0 — Cursor Edition</div>
                </div>
              </div>

              <div style={{ paddingTop: '10px' }}>
                <SectionLabel>Stack</SectionLabel>
                <InfoRow icon={Cpu}       label="Backend"   value="FastAPI + Uvicorn" />
                <InfoRow icon={Code2}     label="Frontend"  value="React 19 + Vite" />
                <InfoRow icon={Globe}     label="Editor"    value="Monaco 0.43" />
                <InfoRow icon={Sparkles}  label="AI"        value="OpenRouter API" />
                <InfoRow icon={GitBranch} label="Profiler"  value="psutil + Recharts" />
              </div>

              <div style={{ paddingTop: '10px' }}>
                <SectionLabel>Supported Languages</SectionLabel>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', paddingTop: '8px' }}>
                  {LANGUAGES_INFO.map(l => (
                    <span key={l} style={{ background: 'var(--color-canvas-soft)', border: '1px solid var(--color-hairline)', borderRadius: 'var(--radius-xs)', padding: '3px 8px', fontFamily: 'var(--font-code)', fontSize: '10px', color: 'var(--color-body)' }}>
                      {l}
                    </span>
                  ))}
                </div>
              </div>

              <div style={{ paddingTop: '14px', borderTop: '1px solid var(--color-hairline)', marginTop: '10px' }}>
                <SectionLabel>Author</SectionLabel>
                <div style={{ paddingTop: '8px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '13px', fontWeight: 600, color: 'var(--color-ink)' }}>Gaganjeet Kaur</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '12px', color: 'var(--color-muted)' }}>B.Tech CSE — Project Report 2025</div>
                </div>
              </div>

              <div style={{ paddingTop: '12px', display: 'flex', gap: '8px' }}>
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', padding: '8px', background: 'var(--color-canvas-soft)', border: '1px solid var(--color-hairline)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-display)', fontSize: '12px', color: 'var(--color-body)', textDecoration: 'none', transition: 'background 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-strong)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'var(--color-canvas-soft)'}
                >
                  <Github size={13} /> Source
                </a>
                <a
                  href="http://127.0.0.1:8000/docs"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', padding: '8px', background: 'var(--color-canvas-soft)', border: '1px solid var(--color-hairline)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-display)', fontSize: '12px', color: 'var(--color-body)', textDecoration: 'none', transition: 'background 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-strong)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'var(--color-canvas-soft)'}
                >
                  <ExternalLink size={13} /> API Docs
                </a>
              </div>

              {/* MIT badge */}
              <div style={{ marginTop: '12px', textAlign: 'center', fontFamily: 'var(--font-code)', fontSize: '10px', color: 'var(--color-muted-soft)' }}>
                MIT License © 2025 Gaganjeet Kaur
              </div>
            </div>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
};

export default RightSidebar;

'use client';

import { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import axios from 'axios';

const countries = [
  "United States", "United Kingdom", "Germany", "Canada",
  "Australia", "India", "Pakistan", "France", "Japan", "Singapore"
];

const STAGES = ['Planning', 'Searching', 'Analyzing', 'Compiling'];

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const [company, setCompany] = useState('');
  const [niche, setNiche] = useState('');
  const [country, setCountry] = useState('United States');
  const [report, setReport] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [stageIdx, setStageIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const stageTimer = useRef<NodeJS.Timeout | null>(null);
  const reportRef = useRef<HTMLDivElement>(null);


  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (loading) {
      setStageIdx(0);
      stageTimer.current = setInterval(() => {
        setStageIdx(prev => (prev < STAGES.length - 1 ? prev + 1 : prev));
      }, 4000);
    } else {
      if (stageTimer.current) clearInterval(stageTimer.current);
    }
    return () => { if (stageTimer.current) clearInterval(stageTimer.current); };
  }, [loading]);

  useEffect(() => {
    if (report && reportRef.current) {
      reportRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [report]);

  if (!mounted) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!company || !niche) return;
    setLoading(true);
    setError('');
    setReport('');
    try {
      const res = await axios.post('/api/analyze', {
        company_name: company,
        niche,
        country,
      });
      setReport(res.data.final_report);
    } catch {
      setError('Connection failed. Check your backend URL and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(report);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="ci-root">
      {/* Animated grid background */}
      <div className="ci-bg" aria-hidden>
        <div className="ci-grid" />
        <div className="ci-orb ci-orb-1" />
        <div className="ci-orb ci-orb-2" />
        <div className="ci-orb ci-orb-3" />
      </div>

      <div className="ci-wrap">

        {/* ── HEADER ── */}
        <header className="ci-header">
          <div className="ci-badge">MULTI-AGENT SYSTEM</div>
          <h1 className="ci-title">
            <span className="ci-title-line">Competitor</span>
            <span className="ci-title-line ci-title-accent">Intelligence</span>
          </h1>
          <p className="ci-subtitle">
            Production-grade AI system for deep market reconnaissance
          </p>

          {/* Pipeline indicator */}
          <div className="ci-pipeline">
            {STAGES.map((s, i) => (
              <div key={s} className="ci-pipeline-item">
                <div className={`ci-pip-dot ${loading && i <= stageIdx ? 'active' : ''} ${loading && i === stageIdx ? 'pulse' : ''}`} />
                <span className={`ci-pip-label ${loading && i === stageIdx ? 'active-label' : ''}`}>{s}</span>
                {i < STAGES.length - 1 && <div className={`ci-pip-line ${loading && i < stageIdx ? 'filled' : ''}`} />}
              </div>
            ))}
          </div>
        </header>

        {/* ── MAIN GRID ── */}
        <main className="ci-main">

          {/* FORM PANEL */}
          <section className="ci-panel ci-panel-form">
            <div className="ci-panel-header">
              <div className="ci-panel-icon">⬡</div>
              <div>
                <h2 className="ci-panel-title">Market Analysis Input</h2>
                <p className="ci-panel-desc">Define the target for intelligence gathering</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="ci-form">

              <div className="ci-field">
                <label className="ci-label">
                  <span className="ci-label-tag">01</span>
                  Company Name
                </label>
                <div className="ci-input-wrap">
                  <input
                    value={company}
                    onChange={e => setCompany(e.target.value)}
                    placeholder="e.g. Nike"
                    className="ci-input"
                    required
                  />
                  <div className="ci-input-line" />
                </div>
              </div>

              <div className="ci-field">
                <label className="ci-label">
                  <span className="ci-label-tag">02</span>
                  Industry / Niche
                </label>
                <div className="ci-input-wrap">
                  <input
                    value={niche}
                    onChange={e => setNiche(e.target.value)}
                    placeholder="e.g. Sportswear"
                    className="ci-input"
                    required
                  />
                  <div className="ci-input-line" />
                </div>
              </div>

              <div className="ci-field">
                <label className="ci-label">
                  <span className="ci-label-tag">03</span>
                  Target Market
                </label>
                <div className="ci-input-wrap ci-select-wrap">
                  <select
                    value={country}
                    onChange={e => setCountry(e.target.value)}
                    className="ci-input ci-select"
                  >
                    {countries.map(c => <option key={c}>{c}</option>)}
                  </select>
                  <span className="ci-select-arrow">▾</span>
                  <div className="ci-input-line" />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`ci-btn ${loading ? 'ci-btn-loading' : ''}`}
              >
                {loading ? (
                  <span className="ci-btn-inner">
                    <span className="ci-spinner" />
                    <span>{STAGES[stageIdx]}…</span>
                  </span>
                ) : (
                  <span className="ci-btn-inner">
                    <span className="ci-btn-icon">◈</span>
                    <span>Generate Intelligence Report</span>
                  </span>
                )}
              </button>

              {error && (
                <div className="ci-error">
                  <span>⚠</span> {error}
                </div>
              )}
            </form>

            {/* Agent cards */}
            <div className="ci-agents">
              {[
                { icon: '◉', name: 'Planner', desc: 'Decomposes query' },
                { icon: '◎', name: 'Searcher', desc: 'Web recon' },
                { icon: '◈', name: 'Analyst', desc: 'Synthesizes data' },
                { icon: '◆', name: 'Reporter', desc: 'Formats output' },
              ].map(a => (
                <div key={a.name} className="ci-agent-card">
                  <span className="ci-agent-icon">{a.icon}</span>
                  <span className="ci-agent-name">{a.name}</span>
                  <span className="ci-agent-desc">{a.desc}</span>
                </div>
              ))}
            </div>
          </section>

          {/* RESULT PANEL */}
          <section className="ci-panel ci-panel-result" ref={reportRef}>
            <div className="ci-panel-header">
              <div className="ci-panel-icon">◆</div>
              <div>
                <h2 className="ci-panel-title">Intelligence Report</h2>
                <p className="ci-panel-desc">AI-generated competitive analysis</p>
              </div>
              {report && (
                <button className="ci-copy-btn" onClick={handleCopy}>
                  {copied ? '✓ Copied' : '⎘ Copy'}
                </button>
              )}
            </div>

            <div className="ci-result-body">
              {!report && !loading && (
                <div className="ci-empty">
                  <div className="ci-empty-icon">◎</div>
                  <p className="ci-empty-title">Awaiting input</p>
                  <p className="ci-empty-sub">Fill the form and launch the agent pipeline</p>
                </div>
              )}

              {loading && (
                <div className="ci-loading">
                  <div className="ci-radar">
                    <div className="ci-radar-ring r1" />
                    <div className="ci-radar-ring r2" />
                    <div className="ci-radar-ring r3" />
                    <div className="ci-radar-sweep" />
                    <div className="ci-radar-dot" />
                  </div>
                  <p className="ci-loading-stage">{STAGES[stageIdx]}</p>
                  <p className="ci-loading-sub">Running multi-agent pipeline…</p>
                </div>
              )}

              {report && (
                <div className="ci-report prose">
                  <ReactMarkdown>{report}</ReactMarkdown>
                </div>
              )}
            </div>
          </section>

        </main>

        {/* ── FOOTER ── */}
        <footer className="ci-footer">
          <span className="ci-footer-dot" />
          Built by <strong>Muneeb Ahmed</strong> · Full Stack AI Developer
        </footer>

      </div>

      <style>{}</style>
    </div>
  );
}
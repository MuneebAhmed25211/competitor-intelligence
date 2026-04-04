'use client';

import { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import axios from 'axios';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const countries = [
  "United States", "United Kingdom", "Germany", "Canada",
  "Australia", "India", "Pakistan", "France", "Japan", "Singapore"
];

const competitorLevels = [
  "All sizes",
  "Enterprise (Market leaders)",
  "Mid-market (Established brands)",
  "Small business (Startups & emerging)",
];

const STAGES = ['Planning', 'Searching', 'Analyzing', 'Compiling'];

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const [company, setCompany] = useState('');
  const [niche, setNiche] = useState('');
  const [country, setCountry] = useState('United States');
  const [competitorLevel, setCompetitorLevel] = useState('All sizes');
  const [report, setReport] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [stageIdx, setStageIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const stageTimer = useRef<NodeJS.Timeout | null>(null);
  const reportRef = useRef<HTMLDivElement>(null);
  const reportContentRef = useRef<HTMLDivElement>(null);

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
        competitor_level: competitorLevel,
      });
      setReport(res.data.final_report);
    } catch (err: unknown) {
        if (axios.isAxiosError(err)) {
          const status = err.response?.status;
          const detail = err.response?.data?.detail;

        if (status === 429 || detail === "daily_limit_reached") {
          setError(
            "This demo has reached today's limit. Want full access or a custom AI system built for your business? Email muneebahmad25211@gmail.com"
          );
        } else if (status === 503 || detail === "search_limit_reached") {
            setError(
              "Search capacity temporarily reached. Want this built for your business with unlimited searches? Email muneebahmad25211@gmail.com"
            );
          } else {
              setError(
                "Something went wrong running the analysis. Want a custom version built for your business? Email muneebahmad25211@gmail.com"
              );
            }
          } else {
              setError(
                "Unable to connect. Want a custom AI intelligence system built for your business? Email muneebahmad25211@gmail.com"
              );
            }
          }finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(report);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPDF = async () => {
    if (!reportContentRef.current) return;
    setDownloading(true);
    try {
      const element = reportContentRef.current;
      const originalMaxHeight = element.style.maxHeight;
      const originalOverflow = element.style.overflow;
      element.style.maxHeight = 'none';
      element.style.overflow = 'visible';
      await new Promise(resolve => setTimeout(resolve, 100));

      const canvas = await html2canvas(element, {
        scale: 2,
        backgroundColor: '#0a0f1a',
        useCORS: true,
        logging: false,
        windowHeight: element.scrollHeight,
        height: element.scrollHeight,
      });

      element.style.maxHeight = originalMaxHeight;
      element.style.overflow = originalOverflow;

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = pdfWidth;
      const imgHeight = (canvas.height * pdfWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pdfHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pdfHeight;
      }

      pdf.save(`${company}-competitor-intelligence-report.pdf`);
    } catch (err) {
      console.error('PDF generation failed:', err);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="ci-root">
      <div className="ci-bg" aria-hidden>
        <div className="ci-grid" />
        <div className="ci-orb ci-orb-1" />
        <div className="ci-orb ci-orb-2" />
        <div className="ci-orb ci-orb-3" />
      </div>

      <div className="ci-wrap">
        <header className="ci-header">
          <div className="ci-badge">MULTI-AGENT SYSTEM</div>
          <h1 className="ci-title">
            <span className="ci-title-line">Competitor</span>
            <span className="ci-title-line ci-title-accent">Intelligence</span>
          </h1>
          <p className="ci-subtitle">
            Production-grade AI system for deep market reconnaissance
          </p>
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

        <main className="ci-main">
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

              {/* NEW — Competitor Level Field */}
              <div className="ci-field">
                <label className="ci-label">
                  <span className="ci-label-tag">04</span>
                  Competitor Level
                </label>
                <div className="ci-input-wrap ci-select-wrap">
                  <select
                    value={competitorLevel}
                    onChange={e => setCompetitorLevel(e.target.value)}
                    className="ci-input ci-select"
                  >
                    {competitorLevels.map(l => <option key={l}>{l}</option>)}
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

          <section className="ci-panel ci-panel-result" ref={reportRef}>
            <div className="ci-panel-header">
              <div className="ci-panel-icon">◆</div>
              <div>
                <h2 className="ci-panel-title">Intelligence Report</h2>
                <p className="ci-panel-desc">AI-generated competitive analysis</p>
              </div>
              {report && (
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button className="ci-copy-btn" onClick={handleCopy}>
                    {copied ? '✓ Copied' : '⎘ Copy'}
                  </button>
                  <button
                    className="ci-copy-btn"
                    onClick={handleDownloadPDF}
                    disabled={downloading}
                  >
                    {downloading ? '⏳ Generating...' : '⬇ PDF'}
                  </button>
                </div>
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
                <div className="ci-report prose" ref={reportContentRef}>
                  <ReactMarkdown>{report}</ReactMarkdown>
                </div>
              )}
            </div>
          </section>
        </main>

        <footer className="ci-footer">
          <span className="ci-footer-dot" />
          Built by <strong>Muneeb Ahmed</strong> · Full Stack AI Developer
        </footer>
      </div>

      <style>{}</style>
    </div>
  );
}
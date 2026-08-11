import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import aiService from '@/services/aiService';
import Button from '@/components/common/Button';
import useAuthStore from '@/stores/authStore';

// Minimal inline Markdown renderer for bold, headers, lists
function MarkdownRenderer({ content }) {
  if (!content) return null;

  const lines = content.split('\n');
  return (
    <div style={{ lineHeight: 1.7, fontSize: '0.88rem', color: 'var(--color-text-mid)' }}>
      {lines.map((line, i) => {
        if (line.startsWith('## ')) {
          return <h3 key={i} style={{ color: 'var(--color-text-hi)', fontSize: '0.95rem', fontWeight: 700, margin: '1rem 0 0.4rem' }}>{line.slice(3)}</h3>;
        }
        if (line.startsWith('### ')) {
          return <h4 key={i} style={{ color: 'var(--color-cyan)', fontSize: '0.88rem', fontWeight: 600, margin: '0.75rem 0 0.3rem' }}>{line.slice(4)}</h4>;
        }
        if (line.startsWith('- ') || line.startsWith('* ')) {
          return <li key={i} style={{ marginLeft: '1.2rem', marginBottom: '0.2rem' }}>{line.slice(2)}</li>;
        }
        if (line.trim() === '') return <br key={i} />;
        return <p key={i} style={{ margin: '0.2rem 0' }}>{line}</p>;
      })}
    </div>
  );
}

export default function AISummaryPanel({ slug, projectTitle }) {
  const [summary, setSummary] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);
  const [isLoadingAnalysis, setIsLoadingAnalysis] = useState(false);
  const [activeTab, setActiveTab] = useState('summary');
  const { isAuthenticated } = useAuthStore();

  const handleGenerateSummary = async () => {
    if (!isAuthenticated) return;
    setIsLoadingSummary(true);
    try {
      const res = await aiService.generateSummary(slug);
      setSummary(res.data.summary);
    } catch (err) {
      setSummary('⚠️ Failed to generate summary. Please try again.');
    } finally {
      setIsLoadingSummary(false);
    }
  };

  const handleAnalyzeArchitecture = async () => {
    if (!isAuthenticated) return;
    setIsLoadingAnalysis(true);
    try {
      const res = await aiService.analyzeArchitecture(slug);
      setAnalysis(res.data.analysis);
    } catch (err) {
      setAnalysis('⚠️ Failed to analyze architecture. Please try again.');
    } finally {
      setIsLoadingAnalysis(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        background: 'linear-gradient(135deg, rgba(34, 211, 238, 0.06) 0%, var(--color-ink-900) 100%)',
        border: '1px solid rgba(34, 211, 238, 0.3)',
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
        marginTop: '2rem',
      }}
    >
      {/* Header */}
      <div style={{
        padding: '1rem 1.5rem',
        borderBottom: '1px solid rgba(34, 211, 238, 0.15)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '0.75rem',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <span style={{ fontSize: '1.1rem' }}>✦</span>
          <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--color-text-hi)' }}>
            AI Intelligence
          </span>
          <span style={{
            padding: '0.1rem 0.5rem',
            borderRadius: 'var(--radius-full)',
            background: 'rgba(34, 211, 238, 0.15)',
            color: 'var(--color-cyan)',
            fontSize: '0.7rem',
            fontWeight: 600,
          }}>
            Gemini
          </span>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '0.25rem' }}>
          {['summary', 'analysis'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '0.35rem 0.85rem',
                borderRadius: 'var(--radius-md)',
                border: activeTab === tab ? '1px solid var(--color-cyan)' : '1px solid transparent',
                background: activeTab === tab ? 'rgba(34, 211, 238, 0.15)' : 'none',
                color: activeTab === tab ? 'var(--color-cyan)' : 'var(--color-text-low)',
                fontSize: '0.8rem',
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'all 0.2s',
                textTransform: 'capitalize',
              }}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Body */}
      <div style={{ padding: '1.25rem 1.5rem', minHeight: '120px' }}>
        <AnimatePresence mode="wait">
          {activeTab === 'summary' && (
            <motion.div
              key="summary"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {!summary ? (
                <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
                  <p style={{ color: 'var(--color-text-low)', fontSize: '0.88rem', marginBottom: '1rem' }}>
                    Generate a compelling AI narrative for <strong style={{ color: 'var(--color-text-mid)' }}>{projectTitle}</strong>
                  </p>
                  <Button
                    variant="primary"
                    size="sm"
                    isLoading={isLoadingSummary}
                    onClick={handleGenerateSummary}
                    disabled={!isAuthenticated}
                  >
                    {isAuthenticated ? '✦ Generate Summary' : 'Login to Generate'}
                  </Button>
                </div>
              ) : (
                <div>
                  <MarkdownRenderer content={summary} />
                  <button
                    onClick={() => { setSummary(null); }}
                    style={{ marginTop: '1rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-low)', fontSize: '0.75rem' }}
                  >
                    ↺ Regenerate
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'analysis' && (
            <motion.div
              key="analysis"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {!analysis ? (
                <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
                  <p style={{ color: 'var(--color-text-low)', fontSize: '0.88rem', marginBottom: '1rem' }}>
                    Get an AI architecture review and improvement suggestions
                  </p>
                  <Button
                    variant="secondary"
                    size="sm"
                    isLoading={isLoadingAnalysis}
                    onClick={handleAnalyzeArchitecture}
                    disabled={!isAuthenticated}
                  >
                    {isAuthenticated ? '🔍 Analyze Architecture' : 'Login to Analyze'}
                  </Button>
                </div>
              ) : (
                <div>
                  <MarkdownRenderer content={analysis} />
                  <button
                    onClick={() => { setAnalysis(null); }}
                    style={{ marginTop: '1rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-low)', fontSize: '0.75rem' }}
                  >
                    ↺ Re-analyze
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

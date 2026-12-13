import React, { useEffect, useRef, useState } from 'react';
import {
  Avatar,
  Badge,
  Bar,
  Button,
  Count,
  Icon,
  Roll,
  Row,
  Segmented,
  Stage,
  States,
  Text,
  Window,
} from './kit';
import { useDocumentTheme } from './useDocumentTheme';
import './look-quote.css';
import './workflow-stage.css';

export interface WorkflowTabDef {
  id: string;
  label: string;
  windowLabel: string;
}

interface WorkflowStepCardProps {
  stepNumber: number;
  tablistLabel: string;
  tabs: WorkflowTabDef[];
}

const STEP1_DATA: Record<
  string,
  { heading: string; code: string; badge: string; tone: 'accent' | 'success' | 'neutral'; total: number }
> = {
  quote: { heading: 'QUOTATION', code: 'QUO-2026-01', badge: 'Valid 30 days', tone: 'accent', total: 2450 },
  invoice: { heading: 'INVOICE', code: 'INV-2026-08', badge: 'Balance Due', tone: 'neutral', total: 5775 },
  estimate: { heading: 'ESTIMATE', code: 'EST-2026-04', badge: '$1.8k – $2.4k', tone: 'neutral', total: 2100 },
  receipt: { heading: 'RECEIPT', code: 'REC-2026-12', badge: 'PAID', tone: 'success', total: 840 },
};

const SWATCH_COLORS = ['#181614', '#B84A27', '#0070f3', '#384C37', '#7928ca'];

export const WorkflowStepCard: React.FC<WorkflowStepCardProps> = ({
  stepNumber,
  tablistLabel,
  tabs,
}) => {
  const theme = useDocumentTheme();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activeTab = tabs[activeIndex] ?? tabs[0];

  useEffect(() => {
    const el = cardRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => setInView(entries.some((e) => e.isIntersecting)),
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (isPaused || !inView || tabs.length < 2) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % tabs.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [isPaused, inView, tabs.length]);

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    const isRtl = typeof document !== 'undefined' && document.documentElement.dir === 'rtl';
    const nextKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
    const prevKey = isRtl ? 'ArrowRight' : 'ArrowLeft';

    let nextIdx: number | null = null;
    if (e.key === nextKey) nextIdx = (idx + 1) % tabs.length;
    else if (e.key === prevKey) nextIdx = (idx - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = tabs.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      setActiveIndex(nextIdx);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <div
      ref={cardRef}
      data-hiw-card
      onPointerEnter={() => setIsPaused(true)}
      onPointerLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          setIsPaused(false);
        }
      }}
      className="hiw-card group relative rounded-2xl sm:rounded-3xl border border-(--color-hairline-warm) dark:border-(--color-hairline-dark) bg-(--color-surface-card)/70 dark:bg-(--color-surface-card-dark) p-3.5 sm:p-5 min-w-0 shadow-whisper"
    >
      {/* Pill Tabs */}
      <div
        role="tablist"
        aria-label={tablistLabel}
        className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-3 sm:mb-4"
      >
        {tabs.map((tab, idx) => {
          const isSelected = idx === activeIndex;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              id={`hiw-tab-${stepNumber}-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`hiw-panel-${stepNumber}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setActiveIndex(idx)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
              className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap select-none cursor-pointer transition-[background-color,color,border-color,transform] duration-150 ease-[var(--ease-ui)] active:scale-[0.97] ${
                isSelected
                  ? 'bg-(--color-ink-warm) dark:bg-(--color-ink-dark) border-(--color-ink-warm) dark:border-(--color-ink-dark) text-(--color-sheet) dark:text-(--color-ink-warm) shadow-whisper'
                  : 'bg-(--color-sheet)/85 dark:bg-(--color-sheet-dark)/85 border-(--color-hairline-warm-strong) dark:border-(--color-hairline-dark-strong) text-(--color-body-warm) dark:text-(--color-body-dark) hover:text-(--color-ink-warm) dark:hover:text-(--color-ink-dark)'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Stage Frame */}
      <div
        id={`hiw-panel-${stepNumber}`}
        role="tabpanel"
        aria-labelledby={`hiw-tab-${stepNumber}-${activeTab.id}`}
        className="look-qgf qgf-wf-stage rounded-xl sm:rounded-2xl overflow-hidden border border-(--color-hairline-warm) dark:border-(--color-hairline-dark) bg-(--color-sheet) dark:bg-(--color-sheet-dark) shadow-whisper"
      >
        {/* Top Metadata Strip */}
        <div className="h-7 sm:h-8 px-3 border-b border-(--color-hairline-warm)/80 dark:border-(--color-hairline-dark) bg-(--color-surface-card)/55 dark:bg-(--color-surface-card-dark) flex items-center justify-between gap-2">
          <span className="text-[10px] font-mono text-(--color-body-warm) dark:text-(--color-body-dark) truncate">
            {activeTab.windowLabel}
          </span>
          <span className="text-[10px] font-mono text-(--color-body-warm)/80 dark:text-(--color-body-dark)/80 tabular-nums shrink-0">
            Step 0{stepNumber}
          </span>
        </div>

        {/* 16:9 StageShow Scene */}
        <div aria-hidden="true" className="relative w-full aspect-video overflow-hidden">
          <Stage width={520} height={292} fill theme={theme}>
            {() => {
              if (stepNumber === 1) {
                const doc = STEP1_DATA[activeTab.id] ?? STEP1_DATA.quote;
                return (
                  <Window url="quotegeneratorfree.com" className="qgf-wf-win">
                    <div className="qgf-wf-body">
                      <div className="qgf-wf-row">
                        <Segmented
                          items={['Quote', 'Invoice', 'Estimate', 'Receipt']}
                          value={activeIndex}
                        />
                        <div className="qgf-wf-swatches" aria-hidden="true">
                          {SWATCH_COLORS.slice(0, 4).map((hex) => (
                            <span
                              key={hex}
                              className="qgf-wf-dot"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                      </div>

                      <div className="qgf-wf-paper">
                        <div>
                          <div className="qgf-wf-dochead">
                            <div>
                              <span className="qgf-wf-title">
                                <Roll>{doc.heading}</Roll>
                              </span>
                              <div className="qgf-wf-sub">{doc.code}</div>
                            </div>
                            <Badge tone={doc.tone}>{doc.badge}</Badge>
                          </div>

                          <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                            <Row
                              pad={0}
                              lead={<Avatar name="Northwind" tone="accent" size={20} />}
                              title={<Text className="qgf-wf-item-name">Northwind Studio</Text>}
                              subtitle={<Bar w={92} h={5} tone={2} />}
                            />
                          </div>
                        </div>

                        <div className="qgf-wf-row" style={{ paddingTop: 10, borderTop: '1px solid var(--ss-line)' }}>
                          <Text className="qgf-wf-sub">Estimated total</Text>
                          <span className="qgf-wf-amount">
                            <Count
                              value={doc.total}
                              format={(n) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                              duration={450}
                            />
                          </span>
                        </div>
                      </div>
                    </div>
                  </Window>
                );
              }

              if (stepNumber === 2) {
                const isBranding = activeTab.id === 'branding';
                const isTotals = activeTab.id === 'totals';
                return (
                  <Window url="quotegeneratorfree.com" className="qgf-wf-win">
                    <div className="qgf-wf-body--split">
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <div className="qgf-wf-row">
                          <Badge tone="accent">
                            {isBranding ? 'Nordic Clean' : isTotals ? 'DE · 19% VAT' : '3 Line Items'}
                          </Badge>
                          <div className="qgf-wf-swatches">
                            {SWATCH_COLORS.slice(0, 3).map((hex, i) => (
                              <span
                                key={hex}
                                className="qgf-wf-dot"
                                style={{
                                  backgroundColor: hex,
                                  transform: isBranding && i === 1 ? 'scale(1.18)' : undefined,
                                }}
                              />
                            ))}
                          </div>
                        </div>

                        <Row
                          pad={0}
                          className="qgf-wf-list-item"
                          data-selected={!isTotals && !isBranding}
                          title={<Text className="qgf-wf-item-name">Brand Identity</Text>}
                        >
                          <Text className="qgf-wf-item-val">$1,850</Text>
                        </Row>
                        <Row
                          pad={0}
                          className="qgf-wf-list-item"
                          data-selected={isTotals}
                          title={<Text className="qgf-wf-item-name">{isTotals ? 'VAT (19%)' : 'Web Build'}</Text>}
                        >
                          <Text className="qgf-wf-item-val">{isTotals ? '$997.50' : '$3,400'}</Text>
                        </Row>
                        <Row pad={0} className="qgf-wf-list-item" title={<Bar w={82} h={6} tone={2} />}>
                          <Bar w={40} h={6} tone={2} />
                        </Row>
                      </div>

                      <div className="qgf-wf-paper">
                        <div>
                          <div className="qgf-wf-dochead">
                            <span className="qgf-wf-title">INVOICE</span>
                            {isBranding && <Badge tone="accent">Logo 120px</Badge>}
                          </div>
                          <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 7 }}>
                            <Bar w={84} h={6} tone={4} />
                            <Bar w={116} h={5} tone={2} />
                            <Bar w={98} h={5} tone={2} />
                          </div>
                        </div>

                        <div className="qgf-wf-row" style={{ paddingTop: 10, borderTop: '1px solid var(--ss-line)' }}>
                          <Text className="qgf-wf-sub">{isTotals ? 'Balance due' : 'Subtotal'}</Text>
                          <span className="qgf-wf-amount">
                            <Count
                              value={isTotals ? 6247.5 : 5250}
                              format={(n) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                              duration={450}
                            />
                          </span>
                        </div>
                      </div>
                    </div>
                  </Window>
                );
              }

              // Step 3: Download, Full Viewer, Saved documents
              if (activeTab.id === 'viewer') {
                return (
                  <Window title="Full Viewer · 100%" className="qgf-wf-win qgf-wf-win--dark">
                    <div className="qgf-wf-body--dark">
                      <div className="qgf-wf-paper--viewer">
                        <div>
                          <div className="qgf-wf-dochead" style={{ borderColor: '#ebebeb' }}>
                            <span className="qgf-wf-title qgf-wf-title--paper">INVOICE</span>
                            <span style={{ fontSize: 10, fontFamily: 'var(--ss-mono)', color: '#534d46' }}>
                              INV-2026-01
                            </span>
                          </div>
                          <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 7 }}>
                            <Bar w={92} h={6} tone={4} />
                            <Bar w={138} h={5} tone={2} />
                            <Bar w={112} h={5} tone={2} />
                          </div>
                        </div>
                        <div className="qgf-wf-row" style={{ paddingTop: 10, borderTop: '1px solid #ebebeb' }}>
                          <span style={{ fontSize: 11, color: '#534d46' }}>Total due</span>
                          <span style={{ fontFamily: 'var(--ss-mono)', fontSize: 13, fontWeight: 700, color: '#171717' }}>
                            $6,247.50
                          </span>
                        </div>
                      </div>
                    </div>
                  </Window>
                );
              }

              if (activeTab.id === 'saved') {
                return (
                  <Window url="quotegeneratorfree.com" className="qgf-wf-win">
                    <div className="qgf-wf-body">
                      <div className="qgf-wf-row">
                        <Text className="qgf-wf-title">SAVED DRAFTS</Text>
                        <Badge tone="success" dot>
                          In browser
                        </Badge>
                      </div>
                      <div>
                        <Row
                          pad={0}
                          className="qgf-wf-list-item"
                          data-selected="true"
                          lead={<Avatar name="Harborline" tone="accent" size={20} />}
                          title={<Text className="qgf-wf-item-name">INV-2026-01 · Harborline</Text>}
                        >
                          <Text className="qgf-wf-item-val">$6,247.50</Text>
                        </Row>
                        <Row
                          pad={0}
                          className="qgf-wf-list-item"
                          lead={<Avatar name="Lumen" tone="person" size={20} />}
                          title={<Text className="qgf-wf-item-name">QUO-2026-09 · Lumen Co</Text>}
                        >
                          <Text className="qgf-wf-item-val">$1,850.00</Text>
                        </Row>
                        <Row
                          pad={0}
                          className="qgf-wf-list-item"
                          lead={<Bar w={20} h={20} r={10} tone={2} />}
                          title={<Bar w={110} h={6} tone={2} />}
                        >
                          <Bar w={46} h={6} tone={2} />
                        </Row>
                      </div>
                    </div>
                  </Window>
                );
              }

              // Default Step 3 tab: download
              return (
                <Window url="quotegeneratorfree.com" className="qgf-wf-win">
                  <div className="qgf-wf-body">
                    <div className="qgf-wf-confirm">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Badge tone="success" icon={<Icon name="check" size={11} />}>
                          PDF Downloaded
                        </Badge>
                        <Text className="qgf-wf-sub">INV-2026-01.pdf</Text>
                      </div>
                      <Button role="presentation" variant="primary" size="small">
                        <States value="done" states={{ done: 'Ready' }} />
                      </Button>
                    </div>

                    <div className="qgf-wf-paper">
                      <div className="qgf-wf-dochead">
                        <span className="qgf-wf-title">Next step</span>
                        <Badge tone="neutral">Client &amp; items kept</Badge>
                      </div>
                      <div className="qgf-wf-row" style={{ paddingTop: 10 }}>
                        <Button role="presentation" variant="secondary" size="small">
                          Switch to Quote
                        </Button>
                        <Button role="presentation" variant="secondary" size="small">
                          Download Again
                        </Button>
                      </div>
                    </div>
                  </div>
                </Window>
              );
            }}
          </Stage>
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Badge,
  Bar,
  Connector,
  Count,
  Icon,
  Row,
  Stage,
  States,
  Text,
  Window,
  useReducedMotion,
} from './kit';
import type { Act, Rect } from './kit';
import { useDocumentTheme } from './useDocumentTheme';
import './look-quote.css';
import './feature-bento.css';

interface BeatState {
  on: boolean;
}

const BEFORE: BeatState = { on: false };
const AFTER: BeatState = { on: true };

const playAfter = (delayMs: number) => async (a: Act<BeatState>) => {
  await a.wait(delayMs);
  await a.set({ on: true });
};

function usePictureWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(320);

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const measure = () => setWidth(Math.max(1, node.getBoundingClientRect().width));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(node);
    return () => ro.disconnect();
  }, []);

  return [ref, width] as const;
}

function useInViewOnce<T extends Element>(delayMs: number) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setSeen(true);
      return;
    }
    let timer = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        timer = window.setTimeout(() => setSeen(true), delayMs);
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, [delayMs]);

  return [ref, seen] as const;
}

function HeroPreviewTile() {
  const theme = useDocumentTheme();
  const [picRef, width] = usePictureWidth();
  const compact = width < 540;

  return (
    <section className="qgf-tile qgf-tile--hero" data-crop>
      <p className="qgf-copy">
        <b>Live A4 &amp; Letter preview.</b> Edit line items, discounts, and logos while the print-ready page updates beside you.
      </p>
      <div ref={picRef} aria-hidden="true" className="qgf-pic" style={{ height: compact ? 255 : 268 }}>
        <Stage<BeatState>
          width={width}
          height={compact ? 255 : 268}
          initial={BEFORE}
          poster={AFTER}
          play="once"
          script={playAfter(320)}
          theme={theme}
          className="qgf-stage"
        >
          {(s) => (
            <Window
              url="quotegeneratorfree.com"
              className={compact ? 'qgf-bento-win qgf-bento-win--compact' : 'qgf-bento-win'}
            >
              <div className="qgf-bw-list">
                <Row
                  pad={0}
                  className="qgf-bw-row"
                  data-real="true"
                  title={<Text className="qgf-bw-name">Design System Audit</Text>}
                >
                  <Text className="qgf-bw-amt">$2,400</Text>
                </Row>
                <Row
                  pad={0}
                  className="qgf-bw-row"
                  title={<Text className="qgf-bw-name">Frontend Delivery</Text>}
                >
                  <Text className="qgf-bw-amt">$3,600</Text>
                </Row>
                <Row pad={0} className="qgf-bw-row" title={<Bar w={92} h={6} tone={2} />}>
                  <Bar w={42} h={6} tone={2} />
                </Row>
                <Row pad={0} className="qgf-bw-row" title={<Bar w={70} h={6} tone={1} />}>
                  <Bar w={36} h={6} tone={1} />
                </Row>
              </div>

              <div className="qgf-bw-sheet-pane">
                <div className="qgf-bw-paper">
                  <div>
                    <div className="qgf-bw-paper-top">
                      <span className="qgf-bw-paper-title">QUOTATION</span>
                      <Badge tone={s.on ? 'success' : 'neutral'}>
                        {s.on ? 'Synced' : 'Draft'}
                      </Badge>
                    </div>
                    <div className="qgf-bw-paper-lines">
                      <Bar w={84} h={6} tone={4} />
                      <Bar w={120} h={5} tone={2} />
                      <Bar w={100} h={5} tone={2} />
                    </div>
                  </div>
                  <div className="qgf-bw-paper-total">
                    <span className="qgf-bw-total-label">Total</span>
                    <span className="qgf-bw-total-val">
                      <Count
                        value={s.on ? 6000 : 2400}
                        format={(n) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                        duration={700}
                      />
                    </span>
                  </div>
                </div>
              </div>
            </Window>
          )}
        </Stage>
      </div>
    </section>
  );
}

function PrivacyStatTile() {
  const reduced = useReducedMotion();
  const [ref, seen] = useInViewOnce<HTMLDivElement>(250);

  return (
    <section className="qgf-tile qgf-tile--stat">
      <div ref={ref} className="qgf-stat-inner">
        <span className="qgf-stat-lead">100% browser-only privacy</span>
        <div className="qgf-stat-shield" aria-hidden="true">
          <div className="qgf-stat-chip">
            <span className="qgf-stat-dot" />
            <span className="qgf-stat-mono">localStorage</span>
            <Bar w={46} h={5} tone={2} />
          </div>
          <div className="qgf-stat-chip">
            <Icon name="lock" size={11} />
            <span className="qgf-stat-mono">0B uploaded</span>
            <Bar w={32} h={5} tone={2} />
          </div>
        </div>
        <div className="qgf-stat-figure">
          <Count value={seen || reduced ? 0 : 128} duration={800} />
          <span className="qgf-stat-unit">KB sent</span>
        </div>
        <p className="qgf-stat-caption">
          Client details, rates, and PDFs never leave your device.
        </p>
      </div>
    </section>
  );
}

function TaxRulesTile() {
  const theme = useDocumentTheme();
  const [picRef, width] = usePictureWidth();

  return (
    <section className="qgf-tile qgf-tile--tax" data-crop>
      <p className="qgf-copy">
        <b>250 countries &amp; tax rules.</b> Regional VAT, GST, CGST/SGST, and reverse charge presets with manual override.
      </p>
      <div ref={picRef} aria-hidden="true" className="qgf-pic" style={{ height: 186 }}>
        <Stage<BeatState>
          width={width}
          height={186}
          initial={BEFORE}
          poster={AFTER}
          play="once"
          script={playAfter(550)}
          theme={theme}
          className="qgf-stage"
        >
          {(s) => (
            <div className="qgf-tax-card">
              <div className="qgf-tax-head">
                <span className="qgf-tax-region">
                  <States
                    value={s.on ? 'in' : 'de'}
                    states={{
                      de: 'Germany (DE)',
                      in: 'India (IN)',
                    }}
                  />
                </span>
                <Badge tone="success" icon={<Icon name="check" size={11} />}>
                  Verified rules
                </Badge>
              </div>
              <div className="qgf-tax-rows">
                <div className="qgf-tax-row">
                  <span>{s.on ? 'Intra-state GST' : 'Standard VAT'}</span>
                  <span className="qgf-tax-rate">
                    <States
                      value={s.on ? 'in' : 'de'}
                      states={{
                        de: '19%',
                        in: '9% + 9%',
                      }}
                    />
                  </span>
                </div>
                <div className="qgf-tax-row">
                  <span>Paper &amp; ID</span>
                  <span className="qgf-tax-rate">{s.on ? 'A4 · GSTIN' : 'A4 · USt-IdNr'}</span>
                </div>
              </div>
            </div>
          )}
        </Stage>
      </div>
    </section>
  );
}

function ConvertDiagramTile() {
  const theme = useDocumentTheme();
  const [picRef, width] = usePictureWidth();

  return (
    <section className="qgf-tile qgf-tile--diagram" data-crop>
      <p className="qgf-copy">
        <b>One-click quote to invoice.</b> Convert accepted quotes while keeping every client and item intact.
      </p>
      <div ref={picRef} aria-hidden="true" className="qgf-pic" style={{ height: 186 }}>
        <Stage<BeatState>
          width={width}
          height={186}
          initial={BEFORE}
          poster={AFTER}
          play="once"
          script={playAfter(680)}
          theme={theme}
          className="qgf-stage"
        >
          {(s, rect) => {
            const fromRect = rect('quote-node');
            const toRect = rect('invoice-node');
            const anchorFrom = (r: Rect) => ({ x: r.x + r.width / 2, y: r.y + r.height });
            const anchorTo = (r: Rect) => ({ x: r.x, y: r.y + r.height / 2 });

            return (
              <>
                <div className="qgf-diag-node qgf-diag-node--from" data-target="quote-node">
                  <span className="qgf-diag-kicker">QUO-2026-04</span>
                  <span className="qgf-diag-title">Quote</span>
                </div>

                <div
                  className="qgf-diag-node qgf-diag-node--to"
                  data-target="invoice-node"
                  data-on={s.on}
                >
                  <span className="qgf-diag-kicker">INV-2026-04</span>
                  <span className="qgf-diag-title">Invoice</span>
                </div>

                {fromRect.width > 0 && toRect.width > 0 && (
                  <Connector
                    from={anchorFrom(fromRect)}
                    to={anchorTo(toRect)}
                    route="step"
                    arrow
                    show={s.on}
                  />
                )}
              </>
            );
          }}
        </Stage>
      </div>
    </section>
  );
}

const GLOBAL_CHIPS = [
  { label: 'USD $', active: true },
  { label: 'EUR €' },
  { label: 'GBP £' },
  { label: 'AR ع (RTL)' },
  { label: 'INR ₹' },
  { label: 'JPY ¥' },
  { label: 'CAD $' },
  { label: 'DE Deutsch' },
  { label: 'FR Français' },
];

function GlobalCollectionTile() {
  const theme = useDocumentTheme();
  const [picRef, width] = usePictureWidth();

  return (
    <section className="qgf-tile qgf-tile--global" data-crop>
      <p className="qgf-copy">
        <b>12 languages &amp; 150+ currencies.</b> Full Arabic RTL interface while keeping quote content untouched.
      </p>
      <div ref={picRef} aria-hidden="true" className="qgf-pic" style={{ height: 186 }}>
        <Stage
          width={width}
          height={186}
          theme={theme}
          className="qgf-stage"
        >
          {() => (
            <div className="qgf-global-grid">
              {GLOBAL_CHIPS.map((chip) => (
                <span
                  key={chip.label}
                  className="qgf-lang-chip"
                  data-active={chip.active || undefined}
                >
                  <Text>{chip.label}</Text>
                </span>
              ))}
            </div>
          )}
        </Stage>
      </div>
    </section>
  );
}

export const FeatureBentoShowcase: React.FC = () => {
  return (
    <div className="look-qgf qgf-bento">
      <div className="qgf-bento-grid">
        <HeroPreviewTile />
        <PrivacyStatTile />
        <TaxRulesTile />
        <ConvertDiagramTile />
        <GlobalCollectionTile />
      </div>
    </div>
  );
};

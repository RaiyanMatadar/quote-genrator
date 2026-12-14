import { CheckCircle2, Download, Plus, User } from 'lucide-react';
import { DEMO_SAMPLE } from '../../data/demoSample.mjs';
import './kit/stageshow.css';
import './hero-stage.css';

import {
  Button,
  Collapse,
  Count,
  Field,
  Roll,
  Stage,
  Window,
} from './kit';
import type { Script } from './kit';
import { useDocumentTheme } from './useDocumentTheme';

type State = {
  clientName: string;
  clientFocused: boolean;
  itemAdded: boolean;
  downloaded: boolean;
  fadingOut: boolean;
};

const INITIAL: State = {
  clientName: '',
  clientFocused: false,
  itemAdded: false,
  downloaded: false,
  fadingOut: false,
};

// Settled payoff frame for reduced motion and initial poster:
// Client filled, second line item added, total updated to $2,050.00, PDF Downloaded.
const POSTER: State = {
  clientName: DEMO_SAMPLE.to.name,
  clientFocused: false,
  itemAdded: true,
  downloaded: true,
  fadingOut: false,
};

const REST = {
  wide: { x: 678, y: 84 },
  compact: { x: 326, y: 44 },
};

const ITEM_1 = DEMO_SAMPLE.items[0];
const ITEM_2 = DEMO_SAMPLE.items[1];

function formatUsd(value: number): string {
  return `$${value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

const script: Script<State> = async (act) => {
  act.mark('initial');
  await act.wait(500);

  // Beat 1: Click Bill To (Client) input and type client name
  await act.move({ at: 'client-input', x: 0.72, y: 0.55 });
  await act.click();
  await act.set({ clientFocused: true });
  await act.type('clientName', DEMO_SAMPLE.to.name, { interval: 45 });
  act.mark('client');
  await act.wait(280);
  await act.set({ clientFocused: false });

  // Beat 2: Click "+ Add Item" -> second line item enters and total updates
  await act.move({ at: 'add-item', x: 0.84, y: 0.56 });
  await act.click();
  await act.set({ itemAdded: true });
  act.mark('item');
  await act.wait(850);

  // Beat 3: Click "Download PDF" -> button confirms "PDF Downloaded!"
  await act.move({ at: 'download', x: 0.84, y: 0.55 });
  await act.click();
  await act.set({ downloaded: true });
  await act.move(REST, { duration: 420 });
  act.mark('downloaded');

  // Payoff hold
  await act.wait(2000);

  // Clean fade-reset so data never rewinds in view
  await act.set({ fadingOut: true });
  await act.wait(240);
  await act.snap(INITIAL);
  await act.wait(180);
};

export function HeroStageDemo() {
  const theme = useDocumentTheme();

  return (
    <div className="qgf-hero-look w-full" aria-hidden="true">
      <Stage<State>
        width={720}
        height={340}
        compact={{ below: 560, width: 358, height: 340 }}
        initial={INITIAL}
        poster={POSTER}
        script={script}
        cursor={{ at: REST, style: 'arrow', ripple: true }}
        accent={theme === 'dark' ? '#10B981' : '#047857'}
        theme={theme}
        className="qgf-hero-stage"
      >
        {(s, _rect, layout) => {
          const compact = layout === 'compact';
          const subtotal = s.itemAdded ? ITEM_1.amount + ITEM_2.amount : ITEM_1.amount;
          const total = subtotal;

          return (
            <Window
              className="qgf-hw-main"
              lights="grey"
              url="quotegeneratorfree.com/quote-generator/"
              urlShape="pill"
            >
              <div
                className="qgf-workspace"
                data-fading={s.fadingOut || undefined}
              >
                {/* Left Column: Real Editor Cards (Bill To + Line Items) */}
                <div className="qgf-editor-col">
                  {!compact && (
                    <div className="qgf-editor-meta">
                      <span className="qgf-editor-heading">INVOICE FORM EDITOR</span>
                      <span className="qgf-saved-badge">
                        <CheckCircle2 size={11} strokeWidth={2.2} aria-hidden="true" />
                        <span>Saved in browser</span>
                      </span>
                    </div>
                  )}

                  {/* PartyDetailsCard: Bill To (Client) */}
                  <div className="qgf-card">
                    <div className="qgf-card-head">
                      <div className="qgf-card-title-group">
                        <span className="qgf-accent-bar" aria-hidden="true" />
                        {!compact && (
                          <span className="qgf-icon-chip" aria-hidden="true">
                            <User size={12} strokeWidth={2} />
                          </span>
                        )}
                        <span className="qgf-card-title">Bill To (Client)</span>
                      </div>
                    </div>

                    <Field
                      className="qgf-client-field"
                      value={s.clientName}
                      placeholder="Client or Company Name"
                      focused={s.clientFocused}
                      box={{ 'data-target': 'client-input' }}
                    />
                  </div>

                  {/* LineItemsEditor */}
                  <div className="qgf-card qgf-items-card">
                    <div className="qgf-card-head">
                      <div className="qgf-card-title-group">
                        <span className="qgf-accent-bar" aria-hidden="true" />
                        <span className="qgf-card-title">Line Items</span>
                        <span className="qgf-count-badge">
                          <Roll>{s.itemAdded ? '2' : '1'}</Roll>
                        </span>
                      </div>

                      <Button
                        variant="secondary"
                        size="small"
                        className="qgf-add-item-btn"
                        data-target="add-item"
                        icon={<Plus size={12} strokeWidth={2.4} />}
                      >
                        Add Item
                      </Button>
                    </div>

                    <div className="qgf-items-list">
                      <div className="qgf-item-row">
                        <span className="qgf-item-index">01</span>
                        <div className="qgf-item-main">
                          <span className="qgf-item-desc">{ITEM_1.description}</span>
                          {!compact && (
                            <span className="qgf-item-qty">
                              {ITEM_1.quantity} {ITEM_1.unit} × {formatUsd(ITEM_1.rate)}
                            </span>
                          )}
                        </div>
                        <span className="qgf-item-amount">{formatUsd(ITEM_1.amount)}</span>
                      </div>

                      <Collapse open={s.itemAdded} reveal="drop">
                        <div className="qgf-item-row qgf-item-row--added">
                          <span className="qgf-item-index">02</span>
                          <div className="qgf-item-main">
                            <span className="qgf-item-desc">{ITEM_2.description}</span>
                            {!compact && (
                              <span className="qgf-item-qty">
                                {ITEM_2.quantity} {ITEM_2.unit} × {formatUsd(ITEM_2.rate)}
                              </span>
                            )}
                          </div>
                          <span className="qgf-item-amount">{formatUsd(ITEM_2.amount)}</span>
                        </div>
                      </Collapse>
                    </div>
                  </div>
                </div>

                {/* Right Column (Desktop) / Bottom Action (Compact): Live Preview + Download PDF */}
                {!compact ? (
                  <div className="qgf-preview-col">
                    <div className="qgf-preview-head">
                      <div className="qgf-preview-head-left">
                        <span className="qgf-preview-label">LIVE PREVIEW</span>
                        <span className="qgf-preview-chip">85%</span>
                        <span className="qgf-preview-chip">Letter</span>
                      </div>
                    </div>

                    <div className="qgf-preview-canvas">
                      <div className="qgf-paper-sheet">
                        <div className="qgf-paper-top">
                          <span className="qgf-paper-title">INVOICE</span>
                          <span className="qgf-paper-num">{DEMO_SAMPLE.numbers.invoice}</span>
                        </div>

                        <div className="qgf-paper-parties">
                          <div>
                            <span className="qgf-paper-kicker">FROM</span>
                            <span className="qgf-paper-party">{DEMO_SAMPLE.from.name}</span>
                          </div>
                          <div className="qgf-paper-billto">
                            <span className="qgf-paper-kicker">BILL TO</span>
                            <span
                              className="qgf-paper-party"
                              data-empty={!s.clientName || undefined}
                            >
                              {s.clientName || 'Client Name'}
                            </span>
                          </div>
                        </div>

                        <div className="qgf-paper-table">
                          <div className="qgf-paper-th">
                            <span>DESCRIPTION</span>
                            <span>AMOUNT</span>
                          </div>
                          <div className="qgf-paper-tr">
                            <span>{ITEM_1.description}</span>
                            <span className="qgf-paper-mono">{formatUsd(ITEM_1.amount)}</span>
                          </div>
                          <Collapse open={s.itemAdded} reveal="drop">
                            <div className="qgf-paper-tr">
                              <span>{ITEM_2.description}</span>
                              <span className="qgf-paper-mono">{formatUsd(ITEM_2.amount)}</span>
                            </div>
                          </Collapse>
                        </div>

                        <div className="qgf-paper-totals">
                          <div className="qgf-paper-sum-row">
                            <span>Subtotal</span>
                            <span className="qgf-paper-mono">
                              <Count value={subtotal} format={formatUsd} duration={260} />
                            </span>
                          </div>
                          <div
                            className="qgf-paper-total-row"
                            data-updated={s.itemAdded || undefined}
                          >
                            <span>Total</span>
                            <span className="qgf-paper-total-val">
                              <Count value={total} format={formatUsd} duration={280} />
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="qgf-preview-footer">
                      <Button
                        variant="primary"
                        size="medium"
                        className="qgf-dl-btn"
                        data-target="download"
                        icon={
                          s.downloaded ? (
                            <CheckCircle2 size={13} strokeWidth={2.2} />
                          ) : (
                            <Download size={13} strokeWidth={2.2} />
                          )
                        }
                      >
                        {s.downloaded ? 'PDF Downloaded!' : 'Download PDF'}
                      </Button>
                      <span className="qgf-footer-hint">
                        <Roll variant="fade">
                          {s.downloaded
                            ? `${DEMO_SAMPLE.numbers.invoice}.pdf`
                            : 'Instant download · No sign-up required'}
                        </Roll>
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="qgf-compact-footer">
                    <div className="qgf-compact-total" data-updated={s.itemAdded || undefined}>
                      <span>Total:</span>
                      <span className="qgf-compact-total-val">
                        <Count value={total} format={formatUsd} duration={280} />
                      </span>
                    </div>
                    <Button
                      variant="primary"
                      size="medium"
                      className="qgf-dl-btn"
                      data-target="download"
                      icon={
                        s.downloaded ? (
                          <CheckCircle2 size={13} strokeWidth={2.2} />
                        ) : (
                          <Download size={13} strokeWidth={2.2} />
                        )
                      }
                    >
                      {s.downloaded ? 'PDF Downloaded!' : 'Download PDF'}
                    </Button>
                  </div>
                )}
              </div>
            </Window>
          );
        }}
      </Stage>
    </div>
  );
}

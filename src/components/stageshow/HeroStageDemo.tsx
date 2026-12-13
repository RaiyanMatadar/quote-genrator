import React from 'react';
import {
  Avatar,
  Badge,
  Bar,
  Button,
  Collapse,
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
import type { Act } from './kit';
import { useDocumentTheme } from './useDocumentTheme';
import './look-quote.css';
import './hero-stage.css';

interface HeroSceneState {
  isInvoice: boolean;
  addedItem: boolean;
  saved: boolean;
}

const INITIAL: HeroSceneState = {
  isInvoice: false,
  addedItem: false,
  saved: false,
};

const POSTER: HeroSceneState = {
  isInvoice: true,
  addedItem: true,
  saved: true,
};

const REST = {
  wide: { x: 446, y: 274 },
  compact: { x: 296, y: 214 },
};

async function script(a: Act<HeroSceneState>) {
  await a.wait(650);

  // Beat 1: Switch Quote -> Invoice
  await a.move('seg-invoice');
  await a.wait(220);
  await a.click();
  await a.set({ isInvoice: true });
  await a.wait(550);

  // Beat 2: Add a second line item
  await a.move('add-item');
  await a.wait(200);
  await a.click();
  await a.set({ addedItem: true });
  await a.wait(850);

  // Beat 3: Download A4 PDF
  await a.move('download');
  await a.wait(220);
  await a.click();
  await a.set({ saved: true });
  await a.move('rest');
  await a.wait(2200);

  // Caused reset back to Quote opening state
  await a.move('seg-quote');
  await a.wait(180);
  await a.click();
  await a.set(INITIAL);
  await a.move('rest');
  await a.wait(450);
}

export const HeroStageDemo: React.FC = () => {
  const theme = useDocumentTheme();

  return (
    <div className="look-qgf qgf-hero-stage w-full" aria-hidden="true">
      <Stage<HeroSceneState>
        width={560}
        height={380}
        compact={{ below: 500, width: 358, height: 320 }}
        initial={INITIAL}
        poster={POSTER}
        script={script}
        theme={theme}
        cursor={{ at: REST, style: 'arrow', ripple: true }}
      >
        {(s, _rect, layout) => {
          const subtotal = s.addedItem ? 5250 : 1850;
          const tax = subtotal * 0.19;
          const total = subtotal + tax;

          return (
            <>
              <Window url="quotegeneratorfree.com" className="qgf-hero-win">
                <aside className="qgf-hero-side">
                  <div className="qgf-hero-brand">
                    <span className="qgf-hero-brand-mark" aria-hidden="true">
                      <Icon name="file" size={11} />
                    </span>
                    <Bar w={54} h={7} tone={5} />
                  </div>
                  {[true, false, false, false].map((active, idx) => (
                    <div key={idx} className="qgf-hero-nav" data-active={active}>
                      <Bar w={11} h={11} r={3} tone={active ? 4 : 2} />
                      <Bar w={idx === 0 ? 52 : 44} h={6} tone={active ? 4 : 2} />
                    </div>
                  ))}
                </aside>

                <div className="qgf-hero-main">
                  <div className="qgf-hero-topbar">
                    <Segmented
                      items={['Quote', 'Invoice']}
                      value={s.isInvoice ? 1 : 0}
                      targets={['seg-quote', 'seg-invoice']}
                    />
                    <Badge tone="neutral" dot>
                      DE · 19% VAT
                    </Badge>
                  </div>

                  <div className="qgf-hero-dochead">
                    <span className="qgf-hero-docno">
                      <Roll>{s.isInvoice ? 'INV-2026-01' : 'QUO-2026-01'}</Roll>
                    </span>
                    <Bar w={64} h={6} tone={2} />
                  </div>

                  <div className="qgf-hero-client">
                    <Row
                      pad={0}
                      lead={<Avatar name="Harborline" tone="accent" size={22} />}
                      title={<Text className="qgf-hero-client-name">Harborline Logistics</Text>}
                      subtitle={<Bar w={92} h={5} tone={2} />}
                    />
                  </div>

                  <div className="qgf-hero-items">
                    <Row
                      pad={0}
                      className="qgf-hero-row"
                      title={<Text className="qgf-hero-item-name">Brand Identity</Text>}
                    >
                      <Text className="qgf-hero-item-amount">$1,850</Text>
                    </Row>

                    <Collapse open={s.addedItem} reveal="drop">
                      <Row
                        pad={0}
                        className="qgf-hero-row"
                        title={<Text className="qgf-hero-item-name">Web App Build</Text>}
                      >
                        <Text className="qgf-hero-item-amount">$3,400</Text>
                      </Row>
                    </Collapse>

                    <Row pad={0} className="qgf-hero-row" title={<Bar w={84} h={6} tone={2} />}>
                      <Bar w={40} h={6} tone={2} />
                    </Row>
                    {layout === 'wide' && (
                      <Row pad={0} className="qgf-hero-row" title={<Bar w={66} h={6} tone={1} />}>
                        <Bar w={36} h={6} tone={1} />
                      </Row>
                    )}
                  </div>

                  <div className="qgf-hero-actions">
                    <Button
                      role="presentation"
                      data-target="add-item"
                      size="small"
                      variant="secondary"
                      icon={<Icon name="plus" size={11} />}
                      className="qgf-hero-add"
                    >
                      Add item
                    </Button>

                    <Button
                      role="presentation"
                      data-target="download"
                      size="medium"
                      variant="primary"
                      data-done={s.saved}
                      className="qgf-hero-dl"
                    >
                      <States
                        value={s.saved ? 'saved' : 'idle'}
                        states={{
                          idle: 'Download PDF',
                          saved: (
                            <>
                              <Icon name="check" size={12} /> Saved PDF
                            </>
                          ),
                        }}
                      />
                    </Button>
                  </div>
                </div>
              </Window>

              {/* Satellite PDF Sheet straddling lower-left margin */}
              <div className="qgf-hero-sat">
                <div className="qgf-hero-sat-head">
                  <span className="qgf-hero-sat-type">
                    <Roll>{s.isInvoice ? 'INVOICE' : 'QUOTE'}</Roll>
                  </span>
                  <Badge tone={s.saved ? 'success' : 'accent'}>
                    <States
                      value={s.saved ? 'ready' : 'live'}
                      states={{
                        live: 'Live A4',
                        ready: 'PDF Ready',
                      }}
                    />
                  </Badge>
                </div>

                <div className="qgf-hero-sat-meta">
                  <div className="qgf-hero-sat-row">
                    <span className="qgf-hero-sat-label">Subtotal</span>
                    <span className="qgf-hero-sat-val">
                      <Count
                        value={subtotal}
                        format={(n) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                        duration={500}
                      />
                    </span>
                  </div>
                  <div className="qgf-hero-sat-row">
                    <span className="qgf-hero-sat-label">VAT (19%)</span>
                    <span className="qgf-hero-sat-val">
                      <Count
                        value={tax}
                        format={(n) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                        duration={500}
                      />
                    </span>
                  </div>
                </div>

                <div className="qgf-hero-sat-total-row">
                  <span className="qgf-hero-sat-label">Total</span>
                  <span className="qgf-hero-sat-total">
                    <Count
                      value={total}
                      format={(n) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                      duration={600}
                    />
                  </span>
                </div>
              </div>

              <span
                data-target="rest"
                style={{
                  position: 'absolute',
                  left: REST[layout].x,
                  top: REST[layout].y,
                  width: 1,
                  height: 1,
                }}
              />
            </>
          );
        }}
      </Stage>
    </div>
  );
};

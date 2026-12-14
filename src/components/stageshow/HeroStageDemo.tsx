import './kit/stageshow.css';
import './hero-stage.css';

import {
  Bar,
  Button,
  Collapse,
  Count,
  Divider,
  Icon,
  Menu,
  Popover,
  Roll,
  Segmented,
  Stage,
  Window,
} from './kit';
import type { Script } from './kit';
import { useDocumentTheme } from './useDocumentTheme';

type CountryKey = 'us' | 'uk' | 'au';

interface CountrySpec {
  label: string;
  compactLabel: string;
  symbol: string;
  taxLabel: string;
  rate: number;
  menuIdx: number;
}

const COUNTRIES: Record<CountryKey, CountrySpec> = {
  us: {
    label: 'United States',
    compactLabel: 'US · $',
    symbol: '$',
    taxLabel: 'Sales Tax (0%)',
    rate: 0,
    menuIdx: 0,
  },
  uk: {
    label: 'United Kingdom',
    compactLabel: 'UK · £',
    symbol: '£',
    taxLabel: 'VAT (20%)',
    rate: 0.2,
    menuIdx: 1,
  },
  au: {
    label: 'Australia',
    compactLabel: 'AU · A$',
    symbol: 'A$',
    taxLabel: 'GST (10%)',
    rate: 0.1,
    menuIdx: 2,
  },
};

type State = {
  docIdx: 0 | 1;
  country: CountryKey;
  countryMenu: boolean;
  itemAdded: boolean;
  pdfOpen: boolean;
};

const INITIAL: State = {
  docIdx: 0,
  country: 'us',
  countryMenu: false,
  itemAdded: false,
  pdfOpen: false,
};

// Complete settled payoff frame: Quote selected, United Kingdom (GBP / VAT 20%),
// 2 line items (GBP 1,600 subtotal + GBP 320 VAT = GBP 1,920.00), PDF sheet in frame.
const POSTER: State = {
  docIdx: 1,
  country: 'uk',
  countryMenu: false,
  itemAdded: true,
  pdfOpen: true,
};

// Safe resting park in stage coordinates inside clean margin without obscuring controls or PDF sheet.
const REST = {
  wide: { x: 688, y: 80 },
  compact: { x: 326, y: 40 },
};

function formatAmount(value: number): string {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

const script: Script<State> = async (act) => {
  act.mark('initial');
  await act.wait(450);

  // Beat 1: Pick "Quote" (click trailing edge so cursor never covers text)
  await act.move({ at: 'seg-quote', x: 0.88, y: 0.6 });
  await act.click();
  await act.set({ docIdx: 1 });
  act.mark('quote');
  await act.wait(500);

  // Beat 2: Select United Kingdom (currency & tax update from GB profile rules)
  await act.move({ at: 'country', x: 0.88, y: 0.6 });
  await act.click();
  await act.set({ countryMenu: true });
  await act.wait(380);
  await act.move({ at: 'opt-uk', x: 0.86, y: 0.55 });
  await act.click();
  await act.set({ country: 'uk', countryMenu: false });
  act.mark('country');
  await act.wait(820);

  // Beat 3: Add a second line item -> tax & total recalculate smoothly
  await act.move({ at: 'add-item', x: 0.88, y: 0.58 });
  await act.click();
  await act.set({ itemAdded: true });
  act.mark('item');
  await act.wait(820);

  // Beat 4: Click Download PDF -> finished quote PDF slides into view
  await act.move({ at: 'download', x: 0.86, y: 0.6 });
  await act.click();
  await act.set({ pdfOpen: true });
  await act.move(REST, { duration: 420 });
  act.mark('pdf');

  // Payoff hold (matches POSTER for still & reduced-motion frame)
  await act.wait(2000);

  // Beat 5: Caused reset back to initial state so the loop wraps cleanly
  await act.move({ at: 'close-pdf', x: 0.5, y: 0.5 });
  await act.click();
  await act.set({ pdfOpen: false });
  await act.wait(360);
  await act.set(INITIAL);
  await act.move(REST, { duration: 420 });
  await act.wait(820);
};

const MENU_ITEMS = [
  <span className="qgf-menu-row" key="us">
    <span>United States</span>
    <span className="qgf-menu-meta">USD · $</span>
  </span>,
  <span className="qgf-menu-row" key="uk">
    <span>United Kingdom</span>
    <span className="qgf-menu-meta">VAT 20% · £</span>
  </span>,
  <span className="qgf-menu-row" key="au">
    <span>Australia</span>
    <span className="qgf-menu-meta">GST 10% · A$</span>
  </span>,
];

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
        tokens={{ '--ss-row': '32px' }}
        className="qgf-hero-stage"
      >
        {(s, rect, layout) => {
          const compact = layout === 'compact';
          const spec = COUNTRIES[s.country];
          const subtotal = s.itemAdded ? 1600 : 1200;
          const taxAmount = Math.round(subtotal * spec.rate * 100) / 100;
          const total = subtotal + taxAmount;
          const isQuote = s.docIdx === 1;

          const anchor = rect('country');
          const stageWidth = compact ? 358 : 720;
          const gutter = compact ? 16 : 24;
          const menuWidth = compact ? 210 : 204;
          const hasAnchor = anchor.width > 0;
          const popLeft = hasAnchor
            ? Math.max(gutter, Math.min(anchor.x, stageWidth - gutter - menuWidth))
            : gutter;
          const popTop = hasAnchor ? anchor.y + anchor.height + 6 : gutter + 36;

          return (
            <>
              <Window
                className="qgf-hw-main"
                lights="grey"
                receded={s.pdfOpen}
                lead={
                  <div className="qgf-toolbar-left">
                    <Segmented
                      items={['Invoice', 'Quote']}
                      value={s.docIdx}
                      targets={['seg-invoice', 'seg-quote']}
                      cursor="pointer"
                    />
                    <Button
                      variant="secondary"
                      size="small"
                      data-target="country"
                      icon={<Icon name="globe" size={12} />}
                      trailingIcon={<Icon name="chevron-down" size={12} />}
                    >
                      <span className="qgf-country-label">
                        <Roll align="start">
                          {compact ? spec.compactLabel : spec.label}
                        </Roll>
                      </span>
                    </Button>
                  </div>
                }
                toolbar={
                  !compact ? (
                    <div className="qgf-toolbar-right">
                      <Button
                        variant="primary"
                        size="small"
                        className="qgf-dl-btn"
                        data-target="download"
                        icon={<Icon name={s.pdfOpen ? 'check' : 'file'} size={12} />}
                      >
                        Download PDF
                      </Button>
                    </div>
                  ) : undefined
                }
              >
                <div className="qgf-editor-body">
                  <div className="qgf-editor-left">
                    <div className="qgf-doc-strip">
                      <span className="qgf-doc-pill" data-quote={isQuote || undefined}>
                        <Roll variant="fade">{isQuote ? 'QUOTE' : 'INVOICE'}</Roll>
                      </span>
                      <Button
                        variant="tertiary"
                        size="small"
                        data-target="add-item"
                        icon={<Icon name={s.itemAdded ? 'check' : 'plus'} size={12} />}
                      >
                        Add item
                      </Button>
                    </div>

                    <div className="qgf-lines-stack">
                      <div className="qgf-line-item">
                        <span className="qgf-line-name">Web &amp; UX design</span>
                        <span className="qgf-money">
                          <Roll>{`${spec.symbol}1,200.00`}</Roll>
                        </span>
                      </div>

                      <Collapse open={s.itemAdded} reveal="drop">
                        <div className="qgf-line-item">
                          <span className="qgf-line-name">Brand guidelines</span>
                          <span className="qgf-money">
                            <Roll>{`${spec.symbol}400.00`}</Roll>
                          </span>
                        </div>
                      </Collapse>
                    </div>

                    {!compact && (
                      <div className="qgf-faux-notes">
                        <Bar w={220} h={8} tone={1} />
                        <Bar w={164} h={8} tone={1} />
                        <Bar w={196} h={8} tone={1} />
                      </div>
                    )}
                  </div>

                  <div className="qgf-summary-card">
                    <div className="qgf-sum-row">
                      <span>Subtotal</span>
                      <span className="qgf-money">
                        <Count
                          value={subtotal}
                          format={(n) => `${spec.symbol}${formatAmount(n)}`}
                          duration={260}
                        />
                      </span>
                    </div>
                    <div className="qgf-sum-row">
                      <Roll align="start">{spec.taxLabel}</Roll>
                      <span className="qgf-money">
                        <Count
                          value={taxAmount}
                          format={(n) => `${spec.symbol}${formatAmount(n)}`}
                          duration={260}
                        />
                      </span>
                    </div>
                    <Divider />
                    <div className="qgf-sum-total">
                      <span>Total</span>
                      <span className="qgf-total-value">
                        <Count
                          value={total}
                          format={(n) => `${spec.symbol}${formatAmount(n)}`}
                          duration={280}
                        />
                      </span>
                    </div>
                  </div>

                  {compact && (
                    <div className="qgf-actions-bar">
                      <Button
                        variant="primary"
                        size="small"
                        className="qgf-dl-btn"
                        data-target="download"
                        icon={<Icon name={s.pdfOpen ? 'check' : 'file'} size={12} />}
                      >
                        Download PDF
                      </Button>
                    </div>
                  )}
                </div>
              </Window>

              <Popover
                show={s.countryMenu}
                origin="top left"
                style={{
                  top: popTop,
                  left: popLeft,
                  width: menuWidth,
                }}
              >
                <Menu
                  items={MENU_ITEMS}
                  value={spec.menuIdx}
                  targets={['opt-us', 'opt-uk', 'opt-au']}
                />
              </Popover>

              <div className="qgf-pdf-sheet" data-open={s.pdfOpen || undefined}>
                <div className="qgf-pdf-top">
                  <div className="qgf-pdf-head">
                    <div className="qgf-pdf-title-group">
                      <span className="qgf-pdf-badge">QUOTE</span>
                      <span className="qgf-pdf-file">quote-uk.pdf</span>
                    </div>
                    <button
                      type="button"
                      className="qgf-pdf-close"
                      data-target="close-pdf"
                      tabIndex={-1}
                      aria-hidden="true"
                    >
                      <Icon name="close" size={11} />
                    </button>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
                    <Bar w={132} h={7} tone={2} />
                    <Bar w={92} h={7} tone={1} />
                  </div>
                </div>

                <div className="qgf-pdf-body">
                  <div className="qgf-pdf-rows">
                    <div className="qgf-pdf-row">
                      <span>Web &amp; UX design</span>
                      <strong>{spec.symbol}1,200.00</strong>
                    </div>
                    <div className="qgf-pdf-row">
                      <span>Brand guidelines</span>
                      <strong>{spec.symbol}400.00</strong>
                    </div>
                    <div className="qgf-pdf-row">
                      <span>{spec.taxLabel}</span>
                      <strong>{spec.symbol}{formatAmount(taxAmount)}</strong>
                    </div>
                  </div>

                  <div className="qgf-pdf-footer">
                    <span>Total</span>
                    <span className="qgf-pdf-total">
                      {spec.symbol}{formatAmount(total)}
                    </span>
                  </div>
                </div>
              </div>
            </>
          );
        }}
      </Stage>
    </div>
  );
}

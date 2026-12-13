import React from 'react';
import { Badge, Bar, Count, Row, Segmented, Stage, Text, Window } from './kit';
import { useDocumentTheme } from './useDocumentTheme';
import './look-quote.css';
import './walkthrough-stage.css';

export const WalkthroughStage: React.FC = () => {
  const theme = useDocumentTheme();

  return (
    <div className="look-qgf qgf-walkthrough-stage w-full h-full" aria-hidden="true">
      <Stage
        width={560}
        height={315}
        fill
        theme={theme}
      >
        {() => (
          <Window url="quotegeneratorfree.com" className="qgf-wt-window">
            <div className="qgf-wt-editor">
              <div className="qgf-wt-head">
                <Segmented items={['Quotation', 'Invoice']} value={1} />
                <Badge tone="accent">A4 PDF</Badge>
              </div>
              <Row
                pad={0}
                className="qgf-wt-row"
                title={<Text className="qgf-wt-label">Harborline Logistics</Text>}
              >
                <Bar w={42} h={6} tone={2} />
              </Row>
              <Row
                pad={0}
                className="qgf-wt-row"
                title={<Text className="qgf-wt-label">Brand Identity System</Text>}
              >
                <Text className="qgf-wt-val">$1,850</Text>
              </Row>
              <Row
                pad={0}
                className="qgf-wt-row"
                title={<Text className="qgf-wt-label">Web App Implementation</Text>}
              >
                <Text className="qgf-wt-val">$3,400</Text>
              </Row>
              <Row pad={0} className="qgf-wt-row" title={<Bar w={90} h={6} tone={2} />}>
                <Bar w={44} h={6} tone={2} />
              </Row>
            </div>

            <div className="qgf-wt-preview">
              <div className="qgf-wt-sheet">
                <div>
                  <div className="qgf-wt-sheet-top">
                    <span className="qgf-wt-sheet-title">INVOICE</span>
                    <span className="qgf-wt-sheet-no">INV-2026-01</span>
                  </div>
                  <div className="qgf-wt-sheet-lines">
                    <Bar w={96} h={6} tone={4} />
                    <Bar w={132} h={5} tone={2} />
                    <Bar w={110} h={5} tone={2} />
                    <Bar w={78} h={5} tone={2} />
                  </div>
                </div>
                <div className="qgf-wt-sheet-foot">
                  <Text className="qgf-wt-label">Total due</Text>
                  <span className="qgf-wt-sheet-total">
                    <Count
                      value={5775}
                      format={(n) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                    />
                  </span>
                </div>
              </div>
            </div>
          </Window>
        )}
      </Stage>
    </div>
  );
};

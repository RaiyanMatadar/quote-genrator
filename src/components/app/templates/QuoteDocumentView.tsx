import React from 'react';
import type { Branding, QuoteData } from '../../../types/quote';
import { MinimalistTemplate } from './MinimalistTemplate';
import { CorporateTemplate } from './CorporateTemplate';
import { CreativeTemplate } from './CreativeTemplate';
import { NordicTemplate } from './NordicTemplate';
import { CompactTemplate } from './CompactTemplate';

export interface TemplateComponentProps {
  quote: QuoteData;
}

const TEMPLATE_REGISTRY: Record<Branding['templateId'], React.FC<TemplateComponentProps>> = {
  minimalist: MinimalistTemplate,
  corporate: CorporateTemplate,
  creative: CreativeTemplate,
  nordic: NordicTemplate,
  compact: CompactTemplate,
};

interface QuoteDocumentViewProps {
  quote: QuoteData;
}

export const QuoteDocumentView: React.FC<QuoteDocumentViewProps> = React.memo(({ quote }) => {
  const TemplateComponent = TEMPLATE_REGISTRY[quote.branding.templateId] ?? MinimalistTemplate;
  return <TemplateComponent quote={quote} />;
});

QuoteDocumentView.displayName = 'QuoteDocumentView';

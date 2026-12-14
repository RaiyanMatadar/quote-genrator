import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const DOCUMENT_TYPE_VALUES = [
  'invoice',
  'quotation',
  'quote',
  'estimate',
  'tax-invoice',
  'proforma-invoice',
  'commercial-invoice',
  'receipt',
  'purchase-order',
  'credit-note',
  'payment-reminder',
] as const;

const documents = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/generators' }),
  schema: z.object({
    docType: z.enum(DOCUMENT_TYPE_VALUES),
    order: z.number().int().min(1).max(20),
    name: z.string(),
    breadcrumbLabel: z.string(),
    categoryLabel: z.string(),
    summary: z.string(),
    seo: z.object({
      title: z.string().max(60),
      description: z.string().max(155),
      keywords: z.string(),
    }),
    hero: z.object({
      eyebrow: z.string(),
      h1: z.string(),
      subtitle: z.string(),
      ctaLabel: z.string(),
    }),
    whatIs: z.object({
      heading: z.string(),
      paragraphs: z.array(z.string()).min(2),
      whenToUse: z.array(z.string()).min(3),
    }),
    fieldsToInclude: z.object({
      heading: z.string(),
      intro: z.string(),
      fields: z
        .array(
          z.object({
            name: z.string(),
            description: z.string(),
            required: z.boolean(),
          })
        )
        .min(5),
    }),
    differences: z.object({
      heading: z.string(),
      intro: z.string(),
      comparisons: z
        .array(
          z.object({
            otherSlug: z.string(),
            otherName: z.string(),
            keyDifference: z.string(),
            whenToChooseOther: z.string(),
          })
        )
        .min(2),
    }),
    howToCreate: z.object({
      heading: z.string(),
      intro: z.string(),
      steps: z
        .array(
          z.object({
            title: z.string(),
            detail: z.string(),
          })
        )
        .min(4),
    }),
    sample: z.object({
      caption: z.string(),
      docTitle: z.string(),
      docNumber: z.string(),
      stamp: z.string(),
      fromName: z.string(),
      fromMeta: z.string(),
      toLabel: z.string(),
      toName: z.string(),
      toMeta: z.string(),
      dates: z
        .array(
          z.object({
            label: z.string(),
            value: z.string(),
          })
        )
        .min(2),
      extraTags: z
        .array(
          z.object({
            label: z.string(),
            value: z.string(),
          })
        )
        .optional(),
      items: z
        .array(
          z.object({
            description: z.string(),
            qty: z.string(),
            rate: z.string(),
            amount: z.string(),
          })
        )
        .min(2),
      subtotal: z.string(),
      taxLabel: z.string(),
      taxAmount: z.string(),
      extraTotalLine: z
        .object({
          label: z.string(),
          value: z.string(),
        })
        .optional(),
      totalLabel: z.string(),
      totalAmount: z.string(),
      footerNote: z.string(),
    }),
    faqs: z
      .array(
        z.object({
          question: z.string(),
          answer: z.string(),
        })
      )
      .min(4)
      .max(6),
    relatedSlugs: z.array(z.string()).min(3),
    softwareFeatures: z.array(z.string()).min(3),
  }),
});

export const collections = { documents };

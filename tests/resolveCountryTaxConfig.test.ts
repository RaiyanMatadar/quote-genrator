import { describe, expect, it } from 'vitest';
import { COUNTRY_SUMMARIES, loadCountryProfile } from '../src/data/countries/index';
import { EU_MEMBER_CODES } from '../src/data/countries/iso3166';
import { applyCountryProfileToQuote } from '../src/hooks/useQuoteDocument';
import { createDefaultQuote } from '../src/utils/storage';
import {
  getCountryTaxConfig,
  resolveTaxLocationUiState,
} from '../src/utils/resolveCountryTaxConfig';

describe('Universal Global Tax Resolver (resolveCountryTaxConfig)', () => {
  it('classifies ALL 251 countries & territories cleanly into the 4 engines without errors', async () => {
    const engineCounts = {
      'split-subnational': 0,
      'eu-vat-bloc': 0,
      'standard-national': 0,
      'universal-fallback': 0,
    };

    for (const summary of COUNTRY_SUMMARIES) {
      const profile = await loadCountryProfile(summary.code);
      const cfg = getCountryTaxConfig(summary.code, profile);
      engineCounts[cfg.engine]++;

      expect(cfg.taxSystemName.length).toBeGreaterThan(0);
      expect(cfg.taxIdLabel.length).toBeGreaterThan(0);
      expect(cfg.behaviorPill.length).toBeGreaterThan(0);

      const base = applyCountryProfileToQuote(createDefaultQuote(profile.defaultCurrency), profile, {
        updateCurrency: true,
      });
      const uiState = resolveTaxLocationUiState(cfg, base);
      expect(uiState.badge.text.length).toBeGreaterThan(0);
    }

    expect(engineCounts['split-subnational']).toBe(4); // IN, US, CA, BR
    expect(engineCounts['eu-vat-bloc']).toBe(27);
    expect(engineCounts['standard-national']).toBeGreaterThanOrEqual(60);
    expect(engineCounts['universal-fallback']).toBeGreaterThanOrEqual(130);
    expect(
      engineCounts['split-subnational'] +
        engineCounts['eu-vat-bloc'] +
        engineCounts['standard-national'] +
        engineCounts['universal-fallback']
    ).toBe(COUNTRY_SUMMARIES.length);
  });

  it('models Split / Sub-National rules & badges accurately for IN, US, CA, and BR', async () => {
    const india = await loadCountryProfile('IN');
    const inCfg = getCountryTaxConfig('IN', india);
    expect(inCfg.taxIdLabel).toBe('GSTIN');
    expect(inCfg.subRegions).toHaveLength(37);

    const baseIn = applyCountryProfileToQuote(createDefaultQuote('INR'), india, {
      subRegionCode: 'IN-27',
      updateCurrency: true,
    });
    expect(resolveTaxLocationUiState(inCfg, baseIn).badge).toEqual({
      text: 'CGST + SGST applies',
      tone: 'positive',
    });

    const interIn = applyCountryProfileToQuote(baseIn, india, {
      placeOfSupplyCode: 'IN-29',
      updateCurrency: false,
    });
    expect(resolveTaxLocationUiState(inCfg, interIn).badge).toEqual({
      text: 'IGST applies',
      tone: 'info',
    });
    expect(interIn.financials.taxes.map((t) => t.name)).toEqual(['IGST']);

    const us = await loadCountryProfile('US');
    const usCfg = getCountryTaxConfig('US', us);
    expect(usCfg.taxIdLabel).toBe('EIN / Tax ID');
    const inStateUs = applyCountryProfileToQuote(createDefaultQuote('USD'), us, {
      subRegionCode: 'US-CA',
      updateCurrency: true,
    });
    expect(resolveTaxLocationUiState(usCfg, inStateUs).badge).toEqual({
      text: 'In-state Sales Tax applies',
      tone: 'positive',
    });
    const outStateUs = applyCountryProfileToQuote(inStateUs, us, {
      placeOfSupplyCode: 'US-NY',
      updateCurrency: false,
    });
    expect(resolveTaxLocationUiState(usCfg, outStateUs).badge.text).toContain('Out-of-state');
    expect(outStateUs.financials.taxTotal).toBe(0);

    const ca = await loadCountryProfile('CA');
    const caCfg = getCountryTaxConfig('CA', ca);
    expect(caCfg.taxIdLabel).toBe('BN / GST/HST #');
    const caQcClient = applyCountryProfileToQuote(createDefaultQuote('CAD'), ca, {
      placeOfSupplyCode: 'CA-QC',
      updateCurrency: true,
    });
    expect(caQcClient.financials.taxes).toHaveLength(2);
    expect(resolveTaxLocationUiState(caCfg, caQcClient).badge.text).toContain('9.975%');

    const br = await loadCountryProfile('BR');
    const brCfg = getCountryTaxConfig('BR', br);
    expect(brCfg.engine).toBe('split-subnational');
    expect(brCfg.taxIdLabel).toBe('CNPJ');
    expect(brCfg.subRegions).toHaveLength(27);
  });

  it('models EU Regional Bloc 3-way routing (Domestic VAT, EU Reverse Charge, Outside EU Export)', async () => {
    for (const euCode of EU_MEMBER_CODES) {
      const profile = await loadCountryProfile(euCode);
      const cfg = getCountryTaxConfig(euCode, profile);
      expect(cfg.engine).toBe('eu-vat-bloc');
      expect(cfg.taxIdLabel).toBe('VAT Number');
    }

    const de = await loadCountryProfile('DE');
    const deCfg = getCountryTaxConfig('DE', de);
    const euB2b = applyCountryProfileToQuote(createDefaultQuote('EUR'), de, {
      clientCountryCode: 'EU_B2B',
      taxTreatment: 'intra-eu-reverse-charge',
      updateCurrency: true,
    });
    const uiState = resolveTaxLocationUiState(deCfg, euB2b);
    expect(uiState.isEuReverseCharge).toBe(true);
    expect(uiState.badge).toEqual({ text: '0% EU Reverse Charge', tone: 'info' });
    expect(euB2b.financials.reverseCharge).toBe(true);
    expect(euB2b.financials.taxTotal).toBe(0);
  });

  it('maps Standard National VAT/GST Tax ID labels and Universal Fallback cleanly', async () => {
    const au = await loadCountryProfile('AU');
    const ae = await loadCountryProfile('AE');
    const sg = await loadCountryProfile('SG');
    const gb = await loadCountryProfile('GB');

    expect(getCountryTaxConfig('AU', au).taxIdLabel).toBe('ABN');
    expect(getCountryTaxConfig('AE', ae).taxIdLabel).toBe('TRN');
    expect(getCountryTaxConfig('SG', sg).taxIdLabel).toBe('GST Reg. No.');
    expect(getCountryTaxConfig('GB', gb).taxIdLabel).toBe('VAT Number');

    const aq = await loadCountryProfile('AQ');
    const aqCfg = getCountryTaxConfig('AQ', aq);
    expect(aqCfg.engine).toBe('universal-fallback');
    expect(aqCfg.taxIdLabel).toBe('Tax ID / Registration No.');
  });
});

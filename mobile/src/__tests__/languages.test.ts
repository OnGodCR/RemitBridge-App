import { languagesNeedingReview, offeredLanguages } from '@/i18n/languages';
import app from '../../app.json';

const codes = (list: { code: string }[]) => list.map((l) => l.code);

describe('which languages a build offers (D69, D151)', () => {
  it('releases every language, the unreviewed ones as drafts', () => {
    expect(codes(offeredLanguages(false))).toEqual(['en', 'hi', 'es', 'tl', 'vi']);
  });

  it('asks for volunteers for each released draft', () => {
    // Hindi was reviewed on 2026-10-12, so only the other three still ask for volunteers.
    expect(codes(languagesNeedingReview(false))).toEqual(['es', 'tl', 'vi']);
  });

  it('shows every draft in development builds', () => {
    expect(codes(offeredLanguages(true))).toEqual(['en', 'hi', 'es', 'tl', 'vi']);
  });

  it('tells both stores about every released language (D213)', () => {
    const plugin = app.expo.plugins.find((p) => Array.isArray(p) && p[0] === 'expo-localization');
    const { supportedLocales } = (plugin as [string, { supportedLocales: string[] }])[1];
    // The stores and phones call Tagalog "fil" (Filipino).
    expect(supportedLocales).toEqual(codes(offeredLanguages(false)).map((c) => (c === 'tl' ? 'fil' : c)));
  });
});

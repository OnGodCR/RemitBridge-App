import { Image, StyleSheet, View, type ImageSourcePropType } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

/**
 * Country flags as small bundled images, not emoji: emoji flags don't render on Android or
 * Windows and look different on every system (DECISIONS.md D55). The PNGs are flat flags
 * from flagcdn.com (public domain), at 1x, 2x and 3x, so they stay sharp at every screen
 * density and need no network.
 *
 * Each flag keeps its real proportions (the US flag is wider than India's), drawn at a
 * fixed height with a hairline edge so white stripes don't melt into white cards.
 */
const FLAGS: Record<string, ImageSourcePropType> = {
  US: require('../../assets/flags/us.png'),
  CA: require('../../assets/flags/ca.png'),
  GB: require('../../assets/flags/gb.png'),
  AE: require('../../assets/flags/ae.png'),
  SA: require('../../assets/flags/sa.png'),
  AU: require('../../assets/flags/au.png'),
  IN: require('../../assets/flags/in.png'),
  MX: require('../../assets/flags/mx.png'),
  PH: require('../../assets/flags/ph.png'),
  VN: require('../../assets/flags/vn.png'),
  CN: require('../../assets/flags/cn.png'),
  GT: require('../../assets/flags/gt.png'),
  SV: require('../../assets/flags/sv.png'),
  HN: require('../../assets/flags/hn.png'),
  DO: require('../../assets/flags/do.png'),
  ET: require('../../assets/flags/et.png'),
  KE: require('../../assets/flags/ke.png'),
  NG: require('../../assets/flags/ng.png'),
  PK: require('../../assets/flags/pk.png'),
  BD: require('../../assets/flags/bd.png'),
  EU: require('../../assets/flags/eu.png'),
  NP: require('../../assets/flags/np.png'),
  GH: require('../../assets/flags/gh.png'),
  HT: require('../../assets/flags/ht.png'),
  CO: require('../../assets/flags/co.png'),
  JM: require('../../assets/flags/jm.png'),
  EG: require('../../assets/flags/eg.png'),
  LK: require('../../assets/flags/lk.png'),
  ID: require('../../assets/flags/id.png'),
  BR: require('../../assets/flags/br.png'),
  PE: require('../../assets/flags/pe.png'),
  KR: require('../../assets/flags/kr.png'),
  UA: require('../../assets/flags/ua.png'),
  EC: require('../../assets/flags/ec.png'),
  NI: require('../../assets/flags/ni.png'),
  UG: require('../../assets/flags/ug.png'),
  SO: require('../../assets/flags/so.png'),
  ER: require('../../assets/flags/er.png'),
  CU: require('../../assets/flags/cu.png'),
  AF: require('../../assets/flags/af.png'),
  VE: require('../../assets/flags/ve.png'),
  DE: require('../../assets/flags/de.png'),
  ES: require('../../assets/flags/es.png'),
  IT: require('../../assets/flags/it.png'),
  FR: require('../../assets/flags/fr.png'),
  SG: require('../../assets/flags/sg.png'),
  NZ: require('../../assets/flags/nz.png'),
  HK: require('../../assets/flags/hk.png'),
  PT: require('../../assets/flags/pt.png'),
  IE: require('../../assets/flags/ie.png'),
  NL: require('../../assets/flags/nl.png'),
  GR: require('../../assets/flags/gr.png'),
  PL: require('../../assets/flags/pl.png'),
  RO: require('../../assets/flags/ro.png'),
  CZ: require('../../assets/flags/cz.png'),
  HU: require('../../assets/flags/hu.png'),
  RS: require('../../assets/flags/rs.png'),
  AL: require('../../assets/flags/al.png'),
  CH: require('../../assets/flags/ch.png'),
  SE: require('../../assets/flags/se.png'),
  NO: require('../../assets/flags/no.png'),
  DK: require('../../assets/flags/dk.png'),
  TR: require('../../assets/flags/tr.png'),
  GE: require('../../assets/flags/ge.png'),
  IL: require('../../assets/flags/il.png'),
  JP: require('../../assets/flags/jp.png'),
  MY: require('../../assets/flags/my.png'),
  TH: require('../../assets/flags/th.png'),
  FJ: require('../../assets/flags/fj.png'),
  MA: require('../../assets/flags/ma.png'),
  TN: require('../../assets/flags/tn.png'),
  ZA: require('../../assets/flags/za.png'),
  TZ: require('../../assets/flags/tz.png'),
  RW: require('../../assets/flags/rw.png'),
  ZM: require('../../assets/flags/zm.png'),
  CR: require('../../assets/flags/cr.png'),
  AR: require('../../assets/flags/ar.png'),
  CL: require('../../assets/flags/cl.png'),
  UY: require('../../assets/flags/uy.png'),
  PY: require('../../assets/flags/py.png'),
  BO: require('../../assets/flags/bo.png'),
  AM: require('../../assets/flags/am.png'),
  AO: require('../../assets/flags/ao.png'),
  AZ: require('../../assets/flags/az.png'),
  BB: require('../../assets/flags/bb.png'),
  BH: require('../../assets/flags/bh.png'),
  BN: require('../../assets/flags/bn.png'),
  BS: require('../../assets/flags/bs.png'),
  CV: require('../../assets/flags/cv.png'),
  DZ: require('../../assets/flags/dz.png'),
  GM: require('../../assets/flags/gm.png'),
  GN: require('../../assets/flags/gn.png'),
  GY: require('../../assets/flags/gy.png'),
  IS: require('../../assets/flags/is.png'),
  KG: require('../../assets/flags/kg.png'),
  KH: require('../../assets/flags/kh.png'),
  KW: require('../../assets/flags/kw.png'),
  LA: require('../../assets/flags/la.png'),
  MN: require('../../assets/flags/mn.png'),
  MU: require('../../assets/flags/mu.png'),
  MV: require('../../assets/flags/mv.png'),
  MW: require('../../assets/flags/mw.png'),
  MZ: require('../../assets/flags/mz.png'),
  NA: require('../../assets/flags/na.png'),
  OM: require('../../assets/flags/om.png'),
  PG: require('../../assets/flags/pg.png'),
  QA: require('../../assets/flags/qa.png'),
  SB: require('../../assets/flags/sb.png'),
  SC: require('../../assets/flags/sc.png'),
  SR: require('../../assets/flags/sr.png'),
  TO: require('../../assets/flags/to.png'),
  TT: require('../../assets/flags/tt.png'),
  VU: require('../../assets/flags/vu.png'),
  WS: require('../../assets/flags/ws.png'),
  AT: require('../../assets/flags/at.png'),
  BE: require('../../assets/flags/be.png'),
  BG: require('../../assets/flags/bg.png'),
  CY: require('../../assets/flags/cy.png'),
  EE: require('../../assets/flags/ee.png'),
  FI: require('../../assets/flags/fi.png'),
  HR: require('../../assets/flags/hr.png'),
  LT: require('../../assets/flags/lt.png'),
  LU: require('../../assets/flags/lu.png'),
  LV: require('../../assets/flags/lv.png'),
  MT: require('../../assets/flags/mt.png'),
  SI: require('../../assets/flags/si.png'),
  SK: require('../../assets/flags/sk.png'),
};

export function Flag({ code, height = 18, dim }: { code: string; height?: number; dim?: boolean }) {
  const t = useTheme();
  const source = FLAGS[code.toUpperCase()];
  // A country added to lib/countries.ts before its flag: a plain 3:2 tile in the flag's
  // place, so the row keeps its shape. The name beside it says which country it is.
  if (!source) {
    return (
      <View
        style={[styles.flag, { width: height * 1.5, height, borderColor: t.border, backgroundColor: t.muted }]}
      />
    );
  }
  const { width: w, height: h } = Image.resolveAssetSource(source);
  return (
    <Image
      source={source}
      accessibilityIgnoresInvertColors
      accessible={false}
      style={[
        styles.flag,
        { height, width: Math.round((height * w) / h), borderColor: t.border, opacity: dim ? 0.55 : 1 },
      ]}
    />
  );
}

/** Width of the column flags sit in, so names line up whatever each flag's proportions. */
export const FLAG_SLOT = 36;

/** A flag in a fixed-width column, for lists. */
export function FlagSlot({ code, dim }: { code: string; dim?: boolean }) {
  return (
    <View style={styles.slot}>
      <Flag code={code} dim={dim} />
    </View>
  );
}

const styles = StyleSheet.create({
  slot: { width: FLAG_SLOT, alignItems: 'flex-start' },
  flag: { borderRadius: 3, borderWidth: StyleSheet.hairlineWidth },
});

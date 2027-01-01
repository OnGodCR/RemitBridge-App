import { Hind_500Medium, Hind_600SemiBold, Hind_700Bold } from '@expo-google-fonts/hind';
import {
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from '@expo-google-fonts/plus-jakarta-sans';
import {
  BlurStyle,
  ImageFormat,
  loadData,
  PaintStyle,
  Skia,
  StrokeCap,
  StrokeJoin,
  TextAlign,
  TileMode,
  type SkCanvas,
  type SkTypefaceFontProvider,
} from '@shopify/react-native-skia';

import { Colors } from '@/constants/theme';

/**
 * The picture Share makes from a Compare result (DECISIONS.md D343), drawn off screen with
 * Skia, which the receipt scanner already uses. It's the same picture on every phone: always
 * the light colours, and never the phone's text size, so nobody sends a cut-off one.
 *
 * Only what's in PictureWords gets drawn, so nothing about the person can end up in it.
 */

/** Instagram's tallest post, and what WhatsApp and Messages show without cropping. */
export const PICTURE = { width: 1080, height: 1350 };

export interface PictureWords {
  /** "$500 to India" */
  heading: string;
  /** "Your family could get" */
  lead: string;
  /** The top company's amount, as it's written in the list. */
  amount: string;
  /** Up to three companies, the most received first. */
  rows: { name: string; amount: string }[];
  /** Small lines under the list: how it arrives, when it was checked, what's an estimate. */
  notes: string[];
  /** "Prices change, check before you send" */
  warning: string;
  /** app.remitbridgelabs.org */
  address: string;
  /** Hindi: Hind leads, and Plus Jakarta Sans fills in the currency signs Hind lacks. */
  devanagari?: boolean;
}

type Weight = 500 | 600 | 700;
const c = Colors.light;
const MARGIN = 72;
const INNER = PICTURE.width - MARGIN * 2;

let fonts: Promise<SkTypefaceFontProvider> | null = null;

function loadFonts(): Promise<SkTypefaceFontProvider> {
  fonts ??= (async () => {
    const provider = Skia.TypefaceFontProvider.Make();
    const files = {
      Jakarta500: PlusJakartaSans_500Medium,
      Jakarta600: PlusJakartaSans_600SemiBold,
      Jakarta700: PlusJakartaSans_700Bold,
      Hind500: Hind_500Medium,
      Hind600: Hind_600SemiBold,
      Hind700: Hind_700Bold,
    };
    for (const [name, file] of Object.entries(files)) {
      const face = await loadData(file, (d) => Skia.Typeface.MakeFreeTypeFaceFromData(d));
      if (!face) throw new Error(`font ${name} didn't load`);
      provider.registerFont(face, name);
    }
    return provider;
  })();
  // A failed load isn't kept, so the next tap tries again.
  fonts.catch(() => (fonts = null));
  return fonts;
}

/** The picture as PNG bytes. Throws if the fonts or the surface can't be had. */
export async function drawPicture(words: PictureWords): Promise<Uint8Array> {
  const provider = await loadFonts();
  const surface = Skia.Surface.Make(PICTURE.width, PICTURE.height);
  if (!surface) throw new Error('could not draw');
  paintPicture(surface.getCanvas(), words, provider);
  surface.flush();
  return surface.makeImageSnapshot().encodeToBytes(ImageFormat.PNG, 100);
}

function paintPicture(canvas: SkCanvas, words: PictureWords, provider: SkTypefaceFontProvider) {
  const { width, height } = PICTURE;

  const paragraph = (value: string, size: number, weight: Weight, color: string, align = TextAlign.Left) => {
    const families = words.devanagari ? [`Hind${weight}`, `Jakarta${weight}`] : [`Jakarta${weight}`, `Hind${weight}`];
    return Skia.ParagraphBuilder.Make({ textAlign: align }, provider)
      .pushStyle({
        color: Skia.Color(color),
        fontFamilies: families,
        fontSize: size,
        letterSpacing: words.devanagari ? 0 : -size * (size > 48 ? 0.03 : 0.012),
      })
      .addText(value)
      .build();
  };
  type Line = { value: string; x: number; y: number; w: number; size: number; weight: Weight; color: string; align?: TextAlign };
  /** One line, made smaller until it fits: a long name or a dong amount is never cut. Under 26 it wraps instead. */
  const line = ({ value, x, y, w, size, weight, color, align }: Line) => {
    let at = size;
    let p = paragraph(value, at, weight, color, align);
    p.layout(10000);
    const wide = p.getLongestLine();
    if (wide > w) {
      at = Math.max(26, Math.floor((size * w) / wide) - 1);
      p = paragraph(value, at, weight, color, align);
    }
    p.layout(w + 2);
    // Centred on y, so a shrunk line stays level with its neighbour.
    p.paint(canvas, x, y - p.getHeight() / 2);
  };
  const gradient = (top: number, bottom: number, from: string, to: string) => {
    const paint = Skia.Paint();
    paint.setShader(
      Skia.Shader.MakeLinearGradient({ x: 0, y: top }, { x: 0, y: bottom }, [Skia.Color(from), Skia.Color(to)], null, TileMode.Clamp),
    );
    return paint;
  };
  const flat = (color: string) => {
    const paint = Skia.Paint();
    paint.setAntiAlias(true);
    paint.setColor(Skia.Color(color));
    return paint;
  };

  // The page: the sites' mint light fading into white (D284).
  canvas.drawRect(Skia.XYWHRect(0, 0, width, height), gradient(0, height * 0.6, c.wash, c.background));

  // The bridge mark as an outline, from the site's own drawing, and the name.
  const mark = flat(c.primary);
  mark.setStyle(PaintStyle.Stroke);
  mark.setStrokeWidth(3);
  mark.setStrokeCap(StrokeCap.Round);
  mark.setStrokeJoin(StrokeJoin.Round);
  canvas.save();
  canvas.translate(MARGIN, 68);
  canvas.scale(1.5, 1.5);
  for (const d of ['M2 17Q24 3 46 17', 'M14 30v-6q10-9 20 0v6']) {
    const path = Skia.Path.MakeFromSVGString(d);
    if (path) canvas.drawPath(path, mark);
  }
  canvas.restore();
  line({ value: 'RemitBridge', x: MARGIN + 90, y: 94, w: 500, size: 38, weight: 700, color: c.primary });

  line({ value: words.heading, x: MARGIN, y: 220, w: INNER, size: 42, weight: 600, color: c.textSecondary });
  line({ value: words.lead, x: MARGIN, y: 296, w: INNER, size: 66, weight: 600, color: c.text });
  line({ value: words.amount, x: MARGIN, y: 420, w: INNER, size: 156, weight: 700, color: c.primary });

  // The companies. The first has the lit green panel, as in the list.
  const ROW = 120;
  const top = 542;
  const card = Skia.RRectXY(Skia.XYWHRect(MARGIN, top, INNER, ROW * words.rows.length), 34, 34);
  const shadow = flat('rgba(15,31,26,0.16)');
  shadow.setMaskFilter(Skia.MaskFilter.MakeBlur(BlurStyle.Normal, 22, true));
  canvas.save();
  canvas.translate(0, 16);
  canvas.drawRRect(card, shadow);
  canvas.restore();
  canvas.drawRRect(card, flat(c.card));
  words.rows.forEach((row, i) => {
    const y = top + ROW * i;
    if (i === 0) {
      canvas.save();
      canvas.clipRRect(card, 1, true);
      canvas.drawRect(Skia.XYWHRect(MARGIN, y, INNER, ROW), gradient(y, y + ROW, c.hero, c.heroEnd));
      canvas.restore();
    } else if (i > 1) {
      canvas.drawRect(Skia.XYWHRect(MARGIN + 36, y - 1, INNER - 72, 2), flat(c.border));
    }
    const middle = y + ROW / 2;
    line({ value: row.name, x: MARGIN + 36, y: middle, w: 430, size: 38, weight: 600, color: i === 0 ? c.heroText : c.text });
    line({
      value: row.amount,
      x: MARGIN + 486,
      y: middle,
      w: INNER - 486 - 36,
      size: 44,
      weight: 700,
      color: i === 0 ? c.heroText : c.primary,
      align: TextAlign.Right,
    });
  });
  const edge = flat(c.border);
  edge.setStyle(PaintStyle.Stroke);
  edge.setStrokeWidth(2);
  canvas.drawRRect(card, edge);

  // What a reader needs to judge it, a little smaller when it's long, then where to check their own.
  const FOOT = 132;
  const from = top + ROW * words.rows.length + 46;
  // Hind's lines are tall already.
  const gap = words.devanagari ? 0 : 8;
  const small = (scale: number) => {
    const lines = [
      paragraph(words.warning, 35 * scale, 700, c.text),
      ...words.notes.map((note) => paragraph(note, 29 * scale, 500, c.textSecondary)),
    ];
    lines.forEach((p) => p.layout(INNER));
    return { lines, tall: lines.reduce((sum, p) => sum + p.getHeight() + gap, 0) };
  };
  const room = height - FOOT - 28 - from;
  let scale = 1;
  let fits = small(scale);
  while (fits.tall > room && scale > 0.6) fits = small((scale -= 0.05));
  let y = from;
  for (const p of fits.lines) {
    p.paint(canvas, MARGIN, y);
    y += p.getHeight() + gap;
  }
  canvas.drawRect(Skia.XYWHRect(0, height - FOOT, width, FOOT), gradient(height - FOOT, height, c.hero, c.heroEnd));
  line({
    value: words.address,
    x: MARGIN,
    y: height - FOOT / 2,
    w: INNER,
    size: 46,
    weight: 700,
    color: c.heroText,
    align: TextAlign.Center,
  });
}

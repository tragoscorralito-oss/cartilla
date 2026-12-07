import { jsPDF } from 'jspdf';
import { Category, Product, BusinessSettings, PaymentMethod } from '../types';

export interface CatalogPdfOptions {
  products: Product[];
  categories: Category[];
  settings?: BusinessSettings;
  paymentMethods?: PaymentMethod[];
  includeInactive?: boolean;
  includeOutOfStock?: boolean;
  showIngredients?: boolean;
  showDescriptions?: boolean;
  selectedCategoryId?: string;
  fileName?: string;
}

// Brand & Print-Friendly Palette (Ink-efficient white canvas + Tragos Corralito royal plum & lilac)
const COLORS = {
  white: [255, 255, 255] as [number, number, number],
  plumDark: [74, 20, 104] as [number, number, number],      // #4A1468 (Logo primary)
  plumDeep: [88, 28, 110] as [number, number, number],      // #581C6E
  purple: [147, 51, 234] as [number, number, number],       // #9333EA (Site lilacHover)
  lilac: [168, 85, 247] as [number, number, number],        // #A855F7 (Site lilac)
  lilacLight: [192, 132, 252] as [number, number, number],  // #C084FC
  lavenderBg: [250, 246, 255] as [number, number, number],  // #FAF6FF (Very light printable tint)
  lavenderPill: [243, 232, 255] as [number, number, number],// #F3E8FF
  lavenderBorder: [229, 212, 250] as [number, number, number], // #E5D4FA
  cardBorder: [232, 223, 245] as [number, number, number],  // #E8DFF5
  textPrimary: [24, 24, 27] as [number, number, number],    // #18181B
  textSecondary: [82, 82, 91] as [number, number, number],  // #52525B
  textMuted: [113, 113, 122] as [number, number, number],   // #71717A
  textLight: [161, 161, 170] as [number, number, number],   // #A1A1AA
  divider: [228, 228, 231] as [number, number, number],     // #E4E4E7
  // Tag palettes (soft, readable, printable)
  tagBestBg: [253, 242, 248] as [number, number, number],
  tagBestText: [190, 24, 93] as [number, number, number],
  tagBestBorder: [251, 207, 232] as [number, number, number],
  tagRecBg: [243, 232, 255] as [number, number, number],
  tagRecText: [126, 34, 206] as [number, number, number],
  tagRecBorder: [221, 214, 254] as [number, number, number],
  tagNewBg: [236, 253, 245] as [number, number, number],
  tagNewText: [4, 120, 87] as [number, number, number],
  tagNewBorder: [167, 243, 208] as [number, number, number],
  tagOutBg: [254, 242, 242] as [number, number, number],
  tagOutText: [185, 28, 28] as [number, number, number],
  tagOutBorder: [254, 202, 202] as [number, number, number],
  neutralBg: [244, 244, 245] as [number, number, number],
};

// Strip emojis / unsupported glyphs while preserving full Spanish ISO-8859-1 characters
function cleanText(value?: string | null): string {
  if (!value) return '';
  return value
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    // Keep standard printable ASCII + Latin-1 Supplement (Spanish accents, ñ, ¡, ¿, °, ·)
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatPriceARS(price: number): string {
  return `$${Number(price || 0).toLocaleString('es-AR')}`;
}

function parseTags(raw?: string): string[] {
  if (!raw) return [];
  try {
    if (raw.trim().startsWith('[')) {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.map((t) => cleanText(String(t))).filter(Boolean) : [];
    }
    return [cleanText(raw)].filter(Boolean);
  } catch {
    return [cleanText(raw)].filter(Boolean);
  }
}

function getMonthYearBadge(): string {
  const months = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
  const now = new Date();
  return `CARTA ${months[now.getMonth()]} ${now.getFullYear()}`;
}

function resolveImageUrl(url: string): string {
  if (!url) return '';
  if (url.startsWith('data:') || url.startsWith('blob:')) return url;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  // Relative URL: safely encode spaces & accented chars like "/uploads/piña colada.jpeg"
  try {
    return encodeURI(decodeURI(url));
  } catch {
    return encodeURI(url);
  }
}

/**
 * Loads an image and renders it onto a high-DPI offscreen canvas with object-fit: cover
 * and either circular or rounded-rectangle clipping for razor-sharp PDF printing.
 */
async function loadProcessedImage(
  url: string,
  options: { size: number; shape: 'circle' | 'rounded'; radius?: number; timeoutMs?: number }
): Promise<string | null> {
  if (!url) return null;
  const resolved = resolveImageUrl(url);
  const timeoutMs = options.timeoutMs ?? 6000;

  return new Promise((resolve) => {
    const img = new Image();
    let settled = false;

    const finish = (result: string | null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(result);
    };

    const timer = setTimeout(() => finish(null), timeoutMs);

    // Enable CORS for external URLs (Unsplash, CDNs)
    if (resolved.startsWith('http://') || resolved.startsWith('https://')) {
      img.crossOrigin = 'anonymous';
    }

    img.onload = () => {
      try {
        const size = options.size;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          finish(null);
          return;
        }

        // Fill clean background so JPEG has no black artifacts around corners
        ctx.fillStyle = options.shape === 'circle' ? '#FAF6FF' : '#FFFFFF';
        ctx.fillRect(0, 0, size, size);

        // Clip path
        ctx.save();
        ctx.beginPath();
        if (options.shape === 'circle') {
          ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
        } else {
          const r = options.radius ?? Math.round(size * 0.1);
          ctx.moveTo(r, 0);
          ctx.lineTo(size - r, 0);
          ctx.quadraticCurveTo(size, 0, size, r);
          ctx.lineTo(size, size - r);
          ctx.quadraticCurveTo(size, size, size - r, size);
          ctx.lineTo(r, size);
          ctx.quadraticCurveTo(0, size, 0, size - r);
          ctx.lineTo(0, r);
          ctx.quadraticCurveTo(0, 0, r, 0);
        }
        ctx.closePath();
        ctx.clip();

        // Center-crop (object-fit: cover)
        const iw = img.naturalWidth || img.width;
        const ih = img.naturalHeight || img.height;
        const scale = Math.max(size / iw, size / ih);
        const drawW = iw * scale;
        const drawH = ih * scale;
        const offsetX = (size - drawW) / 2;
        const offsetY = (size - drawH) / 2;

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
        ctx.restore();

        finish(canvas.toDataURL('image/jpeg', 0.9));
      } catch {
        finish(null);
      }
    };

    img.onerror = () => finish(null);
    img.src = resolved;
  });
}

/**
 * Draws the four-point brand diamond star ornament (matching the Tragos Corralito logo).
 */
function drawFourPointStar(doc: jsPDF, cx: number, cy: number, r: number, color: [number, number, number]) {
  const inner = r * 0.28;
  doc.setFillColor(...color);
  // Top & Bottom points
  doc.triangle(cx, cy - r, cx - inner, cy, cx + inner, cy, 'F');
  doc.triangle(cx, cy + r, cx - inner, cy, cx + inner, cy, 'F');
  // Left & Right points
  doc.triangle(cx - r, cy, cx, cy - inner, cx, cy + inner, 'F');
  doc.triangle(cx + r, cy, cx, cy - inner, cx, cy + inner, 'F');
}

/**
 * Draws a minimalist vector cocktail glass fallback if an image couldn't load.
 */
function drawCocktailPlaceholder(doc: jsPDF, x: number, y: number, size: number) {
  doc.setFillColor(...COLORS.lavenderBg);
  doc.setDrawColor(...COLORS.lavenderBorder);
  doc.setLineWidth(0.25);
  doc.roundedRect(x, y, size, size, 2.5, 2.5, 'FD');

  const cx = x + size / 2;
  const cy = y + size / 2;
  doc.setDrawColor(...COLORS.purple);
  doc.setLineWidth(0.45);
  // Martini glass triangle
  doc.line(cx - 4.5, cy - 4.5, cx + 4.5, cy - 4.5);
  doc.line(cx - 4.5, cy - 4.5, cx, cy + 0.8);
  doc.line(cx + 4.5, cy - 4.5, cx, cy + 0.8);
  // Stem & base
  doc.line(cx, cy + 0.8, cx, cy + 5.2);
  doc.line(cx - 3, cy + 5.2, cx + 3, cy + 5.2);
  // Small garnish dot
  doc.setFillColor(...COLORS.lilac);
  doc.circle(cx + 1.8, cy - 3.1, 0.9, 'F');
}

function drawTopAccentBar(doc: jsPDF, pageW: number, height: number) {
  doc.setFillColor(...COLORS.plumDeep);
  doc.rect(0, 0, pageW * 0.45, height, 'F');
  doc.setFillColor(...COLORS.purple);
  doc.rect(pageW * 0.45, 0, pageW * 0.35, height, 'F');
  doc.setFillColor(...COLORS.lilacLight);
  doc.rect(pageW * 0.8, 0, pageW * 0.2, height, 'F');
}

function getTagStyle(tag: string) {
  const lower = tag.toLowerCase();
  if (lower.includes('vendido') || lower.includes('popular')) {
    return { bg: COLORS.tagBestBg, text: COLORS.tagBestText, border: COLORS.tagBestBorder };
  }
  if (lower.includes('nuevo') || lower.includes('novedad')) {
    return { bg: COLORS.tagNewBg, text: COLORS.tagNewText, border: COLORS.tagNewBorder };
  }
  if (lower.includes('stock') || lower.includes('agotado')) {
    return { bg: COLORS.tagOutBg, text: COLORS.tagOutText, border: COLORS.tagOutBorder };
  }
  return { bg: COLORS.tagRecBg, text: COLORS.tagRecText, border: COLORS.tagRecBorder };
}

interface MeasuredCard {
  product: Product;
  nameLines: string[];
  descLines: string[];
  ingLines: string[];
  tags: string[];
  priceText: string;
  pricePillW: number;
  height: number;
  hasIngredients: boolean;
}

export async function generateCatalogPdf(options: CatalogPdfOptions): Promise<void> {
  const {
    products: rawProducts,
    categories: rawCategories,
    settings = {},
    paymentMethods = [],
    includeInactive = false,
    includeOutOfStock = true,
    showIngredients = true,
    showDescriptions = true,
    selectedCategoryId = 'all',
    fileName = 'Catalogo-Tragos-Corralito.pdf',
  } = options;

  // Filter products according to options
  const filteredProducts = rawProducts.filter((p) => {
    if (!includeInactive && p.isActive !== 1) return false;
    if (!includeOutOfStock && p.isAvailable !== 1) return false;
    if (selectedCategoryId && selectedCategoryId !== 'all' && p.categoryId !== selectedCategoryId) {
      return false;
    }
    return true;
  });

  // Sort categories by sortOrder and group products
  const sortedCategories = [...rawCategories]
    .filter((c) => includeInactive || c.isActive === 1)
    .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));

  const sections: { category: Category; items: Product[] }[] = [];
  const categorizedIds = new Set<string>();

  for (const cat of sortedCategories) {
    const items = filteredProducts
      .filter((p) => p.categoryId === cat.id)
      .sort((a, b) => a.name.localeCompare(b.name, 'es'));
    if (items.length > 0) {
      sections.push({ category: cat, items });
      items.forEach((i) => categorizedIds.add(i.id));
    }
  }

  // Catch any uncategorized products so nothing is ever lost
  const uncategorized = filteredProducts.filter((p) => !categorizedIds.has(p.id));
  if (uncategorized.length > 0) {
    sections.push({
      category: {
        id: 'general',
        name: 'Otros Tragos',
        slug: 'otros',
        description: 'Otras opciones disponibles de nuestra carta.',
        sortOrder: 999,
        isActive: 1,
        createdAt: '',
        updatedAt: '',
      },
      items: uncategorized,
    });
  }

  // Preload logo and all product images in parallel
  const [logoDataUrl, ...productImageEntries] = await Promise.all([
    loadProcessedImage('/logo.jpeg', { size: 360, shape: 'circle', timeoutMs: 5000 }),
    ...filteredProducts.map(async (p) => {
      const data = await loadProcessedImage(p.imageUrl, {
        size: 320,
        shape: 'rounded',
        radius: 30,
        timeoutMs: 6000,
      });
      return [p.id, data] as const;
    }),
  ]);

  const imageMap = new Map<string, string | null>(productImageEntries);

  // Extract business settings with graceful defaults matching the site
  const businessSlogan = cleanText(
    settings.business_slogan || 'Coctelería de autor, clásicos y barras móviles para tus eventos.'
  );
  const businessPhone = cleanText(settings.business_phone || '+54 9 3571 69-1305');
  const businessEmail = cleanText(settings.business_email || 'contacto@tragoscorralito.com');
  const businessAddress = cleanText(settings.business_address || 'Avenida Libertad 862, Corralito');
  const businessInstagram = cleanText(settings.business_instagram || '@Tragos.corralito');
  const openingHours = cleanText(settings.opening_hours || 'Jueves a Domingos de 19:00 a 03:00 hs');
  const bankAlias = cleanText(settings.bank_alias || 'TRAGOS.CORRALITO.MP');

  // Create A4 Portrait jsPDF document
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  doc.setProperties({
    title: 'TRAGOS CORRALITO - Catálogo de Tragos',
    subject: 'Carta Imprimible de Coctelería y Precios',
    author: 'TRAGOS CORRALITO',
    creator: 'Tragos Corralito Plataforma Web',
  });

  const PAGE_W = 210;
  const PAGE_H = 297;
  const MARGIN_X = 14;
  const CONTENT_W = PAGE_W - MARGIN_X * 2; // 182mm
  const COL_GAP = 6;
  const CARD_W = (CONTENT_W - COL_GAP) / 2; // 88mm
  const CARD_PAD = 3.5;
  const PHOTO_SIZE = 25;
  const TEXT_X_OFFSET = CARD_PAD + PHOTO_SIZE + 3.5; // 32mm
  const TEXT_W = CARD_W - TEXT_X_OFFSET - CARD_PAD; // 52.5mm
  const MAX_CONTENT_Y = 276;

  // --- Draw Page 1 Editorial Cover Header ---
  const drawCoverHeader = (): number => {
    drawTopAccentBar(doc, PAGE_W, 2.4);

    // Subtle tinted editorial header band
    const bandY = 2.4;
    const bandH = 38.6;
    doc.setFillColor(...COLORS.lavenderBg);
    doc.rect(0, bandY, PAGE_W, bandH, 'F');
    doc.setDrawColor(...COLORS.lavenderBorder);
    doc.setLineWidth(0.35);
    doc.line(0, bandY + bandH, PAGE_W, bandY + bandH);

    // Logo in double-ring circular frame
    const logoSize = 27.5;
    const logoX = MARGIN_X;
    const logoY = bandY + 5.5;
    if (logoDataUrl) {
      doc.addImage(logoDataUrl, 'JPEG', logoX, logoY, logoSize, logoSize);
    } else {
      doc.setFillColor(...COLORS.white);
      doc.circle(logoX + logoSize / 2, logoY + logoSize / 2, logoSize / 2, 'F');
    }
    // Crisp plum outer ring
    doc.setDrawColor(...COLORS.plumDeep);
    doc.setLineWidth(0.6);
    doc.circle(logoX + logoSize / 2, logoY + logoSize / 2, logoSize / 2 + 0.3, 'S');

    // Center Brand Wordmark & Slogan
    const brandX = logoX + logoSize + 5.5;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.2);
    doc.setTextColor(...COLORS.purple);
    doc.text('CARTA DE COCTELERIA   ·   EDICION IMPRIMIBLE', brandX, bandY + 10.2);

    // Dual-tone wordmark: TRAGOS CORRALITO
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20.5);
    doc.setTextColor(...COLORS.plumDark);
    const tragosWord = 'TRAGOS ';
    doc.text(tragosWord, brandX, bandY + 19.2);
    const tragosW = doc.getTextWidth(tragosWord);
    doc.setTextColor(...COLORS.purple);
    doc.text('CORRALITO', brandX + tragosW, bandY + 19.2);

    // Slogan
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(...COLORS.textSecondary);
    const sloganLines = doc.splitTextToSize(businessSlogan, 88).slice(0, 2);
    doc.text(sloganLines, brandX, bandY + 25);

    // Signature brand ornament line (matches the star-and-rules under the logo)
    const ornY = bandY + 33.2;
    doc.setDrawColor(...COLORS.lilacLight);
    doc.setLineWidth(0.35);
    doc.line(brandX, ornY, brandX + 21, ornY);
    drawFourPointStar(doc, brandX + 24, ornY, 1.8, COLORS.purple);
    doc.line(brandX + 27, ornY, brandX + 48, ornY);

    // Right-aligned Meta & Contact Block
    const rightX = PAGE_W - MARGIN_X;
    const badgeText = getMonthYearBadge();
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    const badgeW = doc.getTextWidth(badgeText) + 6;
    doc.setFillColor(...COLORS.white);
    doc.setDrawColor(...COLORS.lavenderBorder);
    doc.setLineWidth(0.3);
    doc.roundedRect(rightX - badgeW, bandY + 5.8, badgeW, 5.4, 2.7, 2.7, 'FD');
    doc.setTextColor(...COLORS.plumDeep);
    doc.text(badgeText, rightX - badgeW / 2, bandY + 9.4, { align: 'center' });

    // Contact details
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.4);
    doc.setTextColor(...COLORS.textPrimary);
    doc.text(businessPhone, rightX, bandY + 17.4, { align: 'right' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.3);
    doc.setTextColor(...COLORS.purple);
    doc.text(businessInstagram, rightX, bandY + 22.2, { align: 'right' });

    doc.setTextColor(...COLORS.textSecondary);
    const addrLines = doc.splitTextToSize(businessAddress, 54).slice(0, 2);
    doc.text(addrLines, rightX, bandY + 27, { align: 'right' });

    // Compact Service Highlights Strip below header
    const stripY = bandY + bandH + 3.5;
    const stripH = 8.2;
    doc.setFillColor(...COLORS.lavenderBg);
    doc.setDrawColor(...COLORS.lavenderBorder);
    doc.setLineWidth(0.25);
    doc.roundedRect(MARGIN_X, stripY, CONTENT_W, stripH, 2.2, 2.2, 'FD');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.3);
    doc.setTextColor(...COLORS.plumDark);
    const stripText = `Todos los tragos incluyen hielo macizo cristalino y vasos descartables   ·   Horarios: ${openingHours}`;
    doc.text(stripText, PAGE_W / 2, stripY + 5.3, { align: 'center' });

    return stripY + stripH + 6;
  };

  // --- Draw Running Header for Pages 2+ ---
  const drawRunningHeader = (): number => {
    drawTopAccentBar(doc, PAGE_W, 1.8);

    const headerY = 4.2;
    if (logoDataUrl) {
      doc.addImage(logoDataUrl, 'JPEG', MARGIN_X, headerY, 8.2, 8.2);
      doc.setDrawColor(...COLORS.plumDeep);
      doc.setLineWidth(0.35);
      doc.circle(MARGIN_X + 4.1, headerY + 4.1, 4.2, 'S');
    }

    const titleX = MARGIN_X + 10.5;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...COLORS.plumDark);
    doc.text('TRAGOS ', titleX, headerY + 5.5);
    const w1 = doc.getTextWidth('TRAGOS ');
    doc.setTextColor(...COLORS.purple);
    doc.text('CORRALITO', titleX + w1, headerY + 5.5);
    const w2 = doc.getTextWidth('CORRALITO');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.textMuted);
    doc.text('  |  Catálogo de Tragos', titleX + w1 + w2, headerY + 5.5);

    // Right contact
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.4);
    doc.setTextColor(...COLORS.textSecondary);
    doc.text(`${businessInstagram}   ·   ${businessPhone}`, PAGE_W - MARGIN_X, headerY + 5.5, {
      align: 'right',
    });

    // Subtle bottom rule
    doc.setDrawColor(...COLORS.lavenderBorder);
    doc.setLineWidth(0.3);
    doc.line(MARGIN_X, headerY + 10.2, PAGE_W - MARGIN_X, headerY + 10.2);

    return headerY + 15.5;
  };

  // --- Pre-measure a product card so both columns in a row align perfectly ---
  const measureProductCard = (product: Product): MeasuredCard => {
    const priceText = formatPriceARS(product.price);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    const pricePillW = Math.max(16, doc.getTextWidth(priceText) + 5.2);

    const nameMaxW = Math.max(24, TEXT_W - pricePillW - 2.2);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.4);
    const nameLines = doc.splitTextToSize(cleanText(product.name), nameMaxW).slice(0, 2);

    // Tags
    const rawTags = parseTags(product.tags);
    const tags = product.isAvailable === 0 ? ['Sin Stock', ...rawTags.slice(0, 1)] : rawTags.slice(0, 2);

    // Description
    let descLines: string[] = [];
    if (showDescriptions && product.description) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.4);
      descLines = doc.splitTextToSize(cleanText(product.description), TEXT_W).slice(0, 4);
    }

    // Ingredients
    let ingLines: string[] = [];
    const cleanedIng = cleanText(product.ingredients);
    const hasIngredients = Boolean(showIngredients && cleanedIng);
    if (hasIngredients) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.7);
      ingLines = doc.splitTextToSize(`Ingredientes: ${cleanedIng}`, TEXT_W).slice(0, 3);
    }

    // Vertical accumulation inside text column
    let textH = nameLines.length * 3.9 + 1.2;
    if (tags.length > 0) {
      textH += 4.6;
    }
    if (descLines.length > 0) {
      textH += descLines.length * 3.15 + 1.4;
    }
    if (hasIngredients && ingLines.length > 0) {
      textH += 1.6 + ingLines.length * 2.9;
    }

    const contentMinH = Math.max(PHOTO_SIZE, textH);
    const height = Math.max(32.5, contentMinH + CARD_PAD * 2);

    return {
      product,
      nameLines,
      descLines,
      ingLines,
      tags,
      priceText,
      pricePillW,
      height,
      hasIngredients,
    };
  };

  // --- Draw a single Product Card ---
  const drawProductCard = (card: MeasuredCard, x: number, y: number, rowHeight: number) => {
    const isAvailable = card.product.isAvailable === 1;

    // Card surface (crisp white + subtle lavender hairline border)
    doc.setFillColor(...COLORS.white);
    doc.setDrawColor(...COLORS.cardBorder);
    doc.setLineWidth(0.32);
    doc.roundedRect(x, y, CARD_W, rowHeight, 3, 3, 'FD');

    // Subtle top-left decorative corner accent bar
    doc.setFillColor(...(isAvailable ? COLORS.purple : COLORS.textLight));
    doc.roundedRect(x, y + 4.5, 1.1, 10, 0.5, 0.5, 'F');

    // Product Image (vertically centered slightly toward top)
    const imgX = x + CARD_PAD;
    const imgY = y + CARD_PAD;
    const imgData = imageMap.get(card.product.id);
    if (imgData) {
      doc.addImage(imgData, 'JPEG', imgX, imgY, PHOTO_SIZE, PHOTO_SIZE);
      doc.setDrawColor(...COLORS.lavenderBorder);
      doc.setLineWidth(0.25);
      doc.roundedRect(imgX, imgY, PHOTO_SIZE, PHOTO_SIZE, 2.3, 2.3, 'S');
    } else {
      drawCocktailPlaceholder(doc, imgX, imgY, PHOTO_SIZE);
    }

    // Price Pill (Top-Right inside card)
    const pillH = 5.6;
    const pillX = x + CARD_W - CARD_PAD - card.pricePillW;
    const pillY = y + CARD_PAD - 0.3;
    doc.setFillColor(...(isAvailable ? COLORS.lavenderPill : COLORS.neutralBg));
    doc.setDrawColor(...(isAvailable ? COLORS.lavenderBorder : COLORS.divider));
    doc.setLineWidth(0.25);
    doc.roundedRect(pillX, pillY, card.pricePillW, pillH, 2.2, 2.2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.2);
    doc.setTextColor(...(isAvailable ? COLORS.plumDark : COLORS.textMuted));
    doc.text(card.priceText, pillX + card.pricePillW / 2, pillY + 3.95, { align: 'center' });

    // Text column starts here
    const tx = x + TEXT_X_OFFSET;
    let cursorY = y + CARD_PAD + 3.3;

    // Product Name
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.4);
    doc.setTextColor(...(isAvailable ? COLORS.textPrimary : COLORS.textMuted));
    doc.text(card.nameLines, tx, cursorY, { lineHeightFactor: 1.15 });
    cursorY += card.nameLines.length * 3.9 + 0.6;

    // Tags
    if (card.tags.length > 0) {
      let tagX = tx;
      const tagH = 3.8;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(5.9);

      for (const tag of card.tags) {
        const tw = doc.getTextWidth(tag) + 3.6;
        if (tagX + tw > x + CARD_W - CARD_PAD) break;
        const style = getTagStyle(tag);
        doc.setFillColor(...style.bg);
        doc.setDrawColor(...style.border);
        doc.setLineWidth(0.2);
        doc.roundedRect(tagX, cursorY - 2.3, tw, tagH, 1.8, 1.8, 'FD');
        doc.setTextColor(...style.text);
        doc.text(tag, tagX + tw / 2, cursorY + 0.3, { align: 'center' });
        tagX += tw + 1.5;
      }
      cursorY += 4.5;
    }

    // Description
    if (card.descLines.length > 0) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.4);
      doc.setTextColor(...COLORS.textSecondary);
      doc.text(card.descLines, tx, cursorY, { lineHeightFactor: 1.2 });
      cursorY += card.descLines.length * 3.15 + 1.1;
    }

    // Ingredients
    if (card.hasIngredients && card.ingLines.length > 0) {
      doc.setDrawColor(...COLORS.lavenderPill);
      doc.setLineWidth(0.22);
      doc.line(tx, cursorY - 1.5, x + CARD_W - CARD_PAD, cursorY - 1.5);
      cursorY += 1.2;

      // Render "Ingredientes:" in accent purple on first line, rest in muted ink
      const firstLine = card.ingLines[0];
      const prefix = 'Ingredientes:';
      if (firstLine.startsWith(prefix)) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(6.6);
        doc.setTextColor(...COLORS.purple);
        doc.text(prefix, tx, cursorY);
        const prefixW = doc.getTextWidth(prefix);

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(...COLORS.textMuted);
        doc.text(firstLine.slice(prefix.length), tx + prefixW, cursorY);
      } else {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(6.6);
        doc.setTextColor(...COLORS.textMuted);
        doc.text(firstLine, tx, cursorY);
      }

      if (card.ingLines.length > 1) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(6.6);
        doc.setTextColor(...COLORS.textMuted);
        doc.text(card.ingLines.slice(1), tx, cursorY + 2.9, { lineHeightFactor: 1.2 });
      }
    }
  };

  // --- Draw Category Section Header ---
  const drawCategoryHeader = (category: Category, itemCount: number, y: number): number => {
    const catName = cleanText(category.name).toUpperCase();
    const catDesc = cleanText(category.description);

    // Left vertical brand pill
    doc.setFillColor(...COLORS.purple);
    doc.roundedRect(MARGIN_X, y, 2.4, 6.8, 1.2, 1.2, 'F');

    // Category Name
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(...COLORS.plumDark);
    const titleX = MARGIN_X + 4.8;
    doc.text(catName, titleX, y + 5.1);
    const titleW = doc.getTextWidth(catName);

    // Item Count Pill
    const countLabel = `${itemCount} ${itemCount === 1 ? 'trago' : 'tragos'}`;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    const countW = doc.getTextWidth(countLabel) + 4.8;
    const countX = titleX + titleW + 3;
    doc.setFillColor(...COLORS.lavenderPill);
    doc.setDrawColor(...COLORS.lavenderBorder);
    doc.setLineWidth(0.2);
    doc.roundedRect(countX, y + 0.9, countW, 4.8, 2.4, 2.4, 'FD');
    doc.setTextColor(...COLORS.purple);
    doc.text(countLabel, countX + countW / 2, y + 4.1, { align: 'center' });

    // Extending subtle rule
    const lineStartX = countX + countW + 3.5;
    if (lineStartX < PAGE_W - MARGIN_X - 4) {
      doc.setDrawColor(...COLORS.lavenderBorder);
      doc.setLineWidth(0.3);
      doc.line(lineStartX, y + 3.4, PAGE_W - MARGIN_X, y + 3.4);
    }

    let nextY = y + 8.5;
    if (catDesc) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.8);
      doc.setTextColor(...COLORS.textSecondary);
      const descLines = doc.splitTextToSize(catDesc, CONTENT_W - 6).slice(0, 2);
      doc.text(descLines, titleX, nextY + 1.5);
      nextY += descLines.length * 3.4 + 2.5;
    } else {
      nextY += 1.5;
    }

    return nextY;
  };

  // --- Start Rendering Pages ---
  let currentY = drawCoverHeader();

  if (sections.length === 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.setTextColor(...COLORS.textMuted);
    doc.text('No hay productos activos para mostrar en el catálogo.', PAGE_W / 2, currentY + 25, {
      align: 'center',
    });
  } else {
    for (let sIdx = 0; sIdx < sections.length; sIdx++) {
      const section = sections[sIdx];
      const measuredItems = section.items.map(measureProductCard);

      // Pair items into rows of 2
      const rows: { left: MeasuredCard; right?: MeasuredCard; height: number }[] = [];
      for (let i = 0; i < measuredItems.length; i += 2) {
        const left = measuredItems[i];
        const right = measuredItems[i + 1];
        const rowH = Math.max(left.height, right?.height ?? 0);
        rows.push({ left, right, height: rowH });
      }

      const estCatHeaderH = section.category.description ? 15 : 10.5;
      const firstRowH = rows[0]?.height ?? 34;

      // Prevent orphaned category header at the bottom of a page
      if (currentY + estCatHeaderH + firstRowH > MAX_CONTENT_Y) {
        doc.addPage();
        currentY = drawRunningHeader();
      } else if (sIdx > 0) {
        currentY += 4.5;
      }

      currentY = drawCategoryHeader(section.category, section.items.length, currentY);

      for (let rIdx = 0; rIdx < rows.length; rIdx++) {
        const row = rows[rIdx];
        if (currentY + row.height > MAX_CONTENT_Y) {
          doc.addPage();
          currentY = drawRunningHeader();
        }

        drawProductCard(row.left, MARGIN_X, currentY, row.height);
        if (row.right) {
          drawProductCard(row.right, MARGIN_X + CARD_W + COL_GAP, currentY, row.height);
        }

        currentY += row.height + 4.2;
      }
    }
  }

  // --- Closing Info & Events Callout Card ---
  const closingH = 31;
  if (currentY + closingH + 3 > MAX_CONTENT_Y) {
    doc.addPage();
    currentY = drawRunningHeader();
  } else {
    currentY += 3;
  }

  doc.setFillColor(...COLORS.lavenderBg);
  doc.setDrawColor(...COLORS.lavenderBorder);
  doc.setLineWidth(0.35);
  doc.roundedRect(MARGIN_X, currentY, CONTENT_W, closingH, 3.2, 3.2, 'FD');

  // Top subtle accent strip inside closing box
  doc.setFillColor(...COLORS.purple);
  doc.roundedRect(MARGIN_X + 4, currentY, 26, 1.1, 0.5, 0.5, 'F');

  const midX = MARGIN_X + CONTENT_W * 0.52;
  // Vertical divider
  doc.setDrawColor(...COLORS.lavenderBorder);
  doc.setLineWidth(0.3);
  doc.line(midX, currentY + 4.5, midX, currentY + closingH - 4.5);

  // Left side: Orders & Payments
  const leftBoxX = MARGIN_X + 5.5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.plumDark);
  doc.text('PEDIDOS, RETIRO Y MEDIOS DE PAGO', leftBoxX, currentY + 7.2);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.4);
  doc.setTextColor(...COLORS.textSecondary);
  doc.text(`WhatsApp Pedidos: ${businessPhone}`, leftBoxX, currentY + 12.4);
  doc.text(`Retiro / Local: ${businessAddress}`, leftBoxX, currentY + 16.8);
  doc.text(`Horarios: ${openingHours}`, leftBoxX, currentY + 21.2);

  const paymentNames =
    paymentMethods.length > 0
      ? paymentMethods.map((m) => cleanText(m.name.split('(')[0].split('/')[0])).join('  ·  ')
      : `Transferencia (Alias: ${bankAlias})  ·  Efectivo  ·  Mercado Pago`;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.9);
  doc.setTextColor(...COLORS.purple);
  const payLine = doc.splitTextToSize(`Pagos: ${paymentNames}`, CONTENT_W * 0.46)[0];
  doc.text(payLine, leftBoxX, currentY + 26.2);

  // Right side: Mobile Bar for Events
  const rightBoxX = midX + 5.5;
  const rightBoxW = PAGE_W - MARGIN_X - rightBoxX - 4;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.purple);
  doc.text('BARRA MOVIL PARA EVENTOS', rightBoxX, currentY + 7.2);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.3);
  doc.setTextColor(...COLORS.textSecondary);
  const eventPitch = doc.splitTextToSize(
    '¿Cumpleaños, casamiento o fiesta privada? Llevamos nuestra barra libre móvil con bartenders, cristalería y coctelería de autor.',
    rightBoxW
  ).slice(0, 3);
  doc.text(eventPitch, rightBoxX, currentY + 11.8, { lineHeightFactor: 1.22 });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.2);
  doc.setTextColor(...COLORS.plumDark);
  doc.text(`Instagram: ${businessInstagram}`, rightBoxX, currentY + 23.2);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.0);
  doc.setTextColor(...COLORS.purple);
  const emailLine = doc.splitTextToSize(`Email: ${businessEmail}`, rightBoxW)[0];
  doc.text(emailLine, rightBoxX, currentY + 27.2);

  // --- Draw Consistent Page Footer on Every Page ---
  const totalPages = doc.getNumberOfPages();
  for (let page = 1; page <= totalPages; page++) {
    doc.setPage(page);

    const footerLineY = PAGE_H - 14.5;
    doc.setDrawColor(...COLORS.divider);
    doc.setLineWidth(0.28);
    doc.line(MARGIN_X, footerLineY, PAGE_W - MARGIN_X, footerLineY);

    const footerTextY = PAGE_H - 9.2;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(...COLORS.plumDeep);
    doc.text('TRAGOS CORRALITO', MARGIN_X, footerTextY);
    const brandFooterW = doc.getTextWidth('TRAGOS CORRALITO');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.9);
    doc.setTextColor(...COLORS.textMuted);
    doc.text(`  ·  ${businessAddress}  ·  ${businessInstagram}`, MARGIN_X + brandFooterW, footerTextY);

    doc.setFontSize(6.5);
    doc.setTextColor(...COLORS.textLight);
    doc.text('Precios en ARS sujetos a actualización', PAGE_W - MARGIN_X - 28, footerTextY, {
      align: 'right',
    });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.2);
    doc.setTextColor(...COLORS.plumDark);
    doc.text(`Página ${page} de ${totalPages}`, PAGE_W - MARGIN_X, footerTextY, { align: 'right' });
  }

  doc.save(fileName);
}

import fs from 'fs';
import path from 'path';
import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';
import { imageSize } from 'image-size';
import {
  Document,
  Packer,
  Paragraph,
  Table,
  TableRow,
  TableCell,
  TextRun,
  ImageRun,
  WidthType,
  PageOrientation,
  VerticalAlign,
  AlignmentType,
} from 'docx';
import { furnitureRepository } from '../repositories/furniture.repository';
import { Category } from '../models/Category';
import { FurnitureImage } from '../models/FurnitureImage';
import { Furniture } from '../models/Furniture';
import { storage } from '../utils/storage';
import type { ListFurnitureQuery } from '../validators/furniture.validators';

/* -------------------------------------------------------------------------- */
/*  Page geometry — mirrors the reference catalog (A4 landscape, TNR 16pt).    */
/* -------------------------------------------------------------------------- */

// A4 in DXA. NOTE: docx-js swaps width/height itself when orientation is
// LANDSCAPE, so these must be the *portrait* dimensions.
const PAGE = { width: 11906, height: 16838 };
const MARGIN = { top: 568, right: 1134, bottom: 709, left: 1134 };
// Usable width once the page is rotated to landscape.
const CONTENT_WIDTH = PAGE.height - MARGIN.left - MARGIN.right; // 14570
// Same 76 / 24 split as the reference document.
const COL_IMAGE = Math.round(CONTENT_WIDTH * 0.76);
const COL_TEXT = CONTENT_WIDTH - COL_IMAGE;
const FONT = 'Times New Roman';
const FONT_SIZE = 32; // half-points = 16pt

/** Extensions docx / pdfkit can embed directly. */
const DOCX_IMAGE_TYPES: Record<string, 'png' | 'jpg' | 'gif' | 'bmp'> = {
  '.png': 'png',
  '.jpg': 'jpg',
  '.jpeg': 'jpg',
  '.gif': 'gif',
  '.bmp': 'bmp',
};
const PDF_IMAGE_EXT = new Set(['.png', '.jpg', '.jpeg']);

/** Marker shown next to management furniture. */
const STAR = '★';

function firstImageFile(furniture: Furniture): string | null {
  const images = (furniture.get('images') as FurnitureImage[] | undefined) ?? [];
  const sorted = [...images].sort((a, b) => a.sortOrder - b.sortOrder);
  for (const img of sorted) {
    const full = storage.localPath(img.image);
    if (full && fs.existsSync(full)) return full;
  }
  return null;
}

function categoryName(furniture: Furniture): string {
  const category = furniture.get('category') as Category | undefined;
  return category?.name ?? '';
}

/** Resolve the bundled font directory in both dev (src) and build (dist). */
function fontDir(): string | null {
  const candidates = [
    path.resolve(__dirname, '../assets/fonts'),
    path.resolve(process.cwd(), 'dist/assets/fonts'),
    path.resolve(process.cwd(), 'src/assets/fonts'),
  ];
  return candidates.find((p) => fs.existsSync(path.join(p, 'DejaVuSerif.ttf'))) ?? null;
}

export class ExportService {
  /* ------------------------------- Excel -------------------------------- */

  async furnitureToExcel(filters: ListFurnitureQuery): Promise<Buffer> {
    const rows = await furnitureRepository.findAllForExport(filters);

    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'E-Warehouse';
    workbook.created = new Date();
    const sheet = workbook.addWorksheet('Мебель');

    sheet.columns = [
      { header: 'ID', key: 'id', width: 8 },
      { header: 'Наименование', key: 'name', width: 32 },
      { header: 'Категория', key: 'category', width: 22 },
      { header: 'Количество', key: 'quantity', width: 14 },
      { header: 'Размер', key: 'size', width: 20 },
      { header: 'Мебель руководства', key: 'isManagement', width: 22 },
      { header: 'Описание', key: 'description', width: 40 },
    ];

    sheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF1F2937' },
    };
    sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };

    for (const f of rows) {
      sheet.addRow({
        id: f.id,
        name: f.name,
        category: categoryName(f),
        quantity: f.quantity,
        size: f.size ?? '',
        isManagement: f.isManagement ? 'Да' : 'Нет',
        description: f.description ?? '',
      });
    }

    const buffer = await workbook.xlsx.writeBuffer();
    return Buffer.from(buffer);
  }

  /* -------------------------------- Word -------------------------------- */

  /**
   * Catalog layout: one table, two columns per row — image on the left,
   * details on the right. Mirrors the reference «КАТАЛОГ МЕБЕЛЕЙ» document.
   */
  async furnitureToWord(filters: ListFurnitureQuery): Promise<Buffer> {
    const rows = await furnitureRepository.findAllForExport(filters);

    const tableRows: TableRow[] = [];
    for (const f of rows) {
      tableRows.push(
        new TableRow({
          children: [
            new TableCell({
              width: { size: COL_IMAGE, type: WidthType.DXA },
              verticalAlign: VerticalAlign.CENTER,
              children: [this.wordImageParagraph(f)],
            }),
            new TableCell({
              width: { size: COL_TEXT, type: WidthType.DXA },
              verticalAlign: VerticalAlign.CENTER,
              children: this.wordDetailParagraphs(f),
            }),
          ],
        })
      );
    }

    // An empty table would produce an invalid document.
    const body =
      tableRows.length > 0
        ? [
            new Table({
              columnWidths: [COL_IMAGE, COL_TEXT],
              width: { size: CONTENT_WIDTH, type: WidthType.DXA },
              rows: tableRows,
            }),
          ]
        : [
            new Paragraph({
              children: [
                new TextRun({ text: 'Нет позиций для экспорта', font: FONT, size: FONT_SIZE }),
              ],
            }),
          ];

    const doc = new Document({
      sections: [
        {
          properties: {
            page: {
              size: {
                width: PAGE.width,
                height: PAGE.height,
                orientation: PageOrientation.LANDSCAPE,
              },
              margin: MARGIN,
            },
          },
          children: body,
        },
      ],
    });

    return Packer.toBuffer(doc);
  }

  private wordImageParagraph(furniture: Furniture): Paragraph {
    const file = firstImageFile(furniture);
    const ext = file ? path.extname(file).toLowerCase() : '';
    const type = file ? DOCX_IMAGE_TYPES[ext] : undefined;

    if (file && type) {
      try {
        const data = fs.readFileSync(file);
        const dims = imageSize(data);
        // Fit inside the image column, preserving aspect ratio.
        const maxWidthPx = 700;
        const maxHeightPx = 430;
        const ratio = dims.width && dims.height ? dims.height / dims.width : 0.62;
        let width = maxWidthPx;
        let height = Math.round(width * ratio);
        if (height > maxHeightPx) {
          height = maxHeightPx;
          width = Math.round(height / ratio);
        }
        return new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [new ImageRun({ data, type, transformation: { width, height } })],
        });
      } catch {
        /* fall through to the placeholder below */
      }
    }

    return new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: '(нет изображения)', font: FONT, size: FONT_SIZE })],
    });
  }

  private wordDetailParagraphs(furniture: Furniture): Paragraph[] {
    const base = { font: FONT, size: FONT_SIZE };
    // Management furniture is marked with a star next to the title.
    const title = furniture.isManagement ? `${STAR} ${furniture.name}` : furniture.name;

    const paragraphs: Paragraph[] = [
      new Paragraph({ children: [new TextRun({ ...base, text: 'Наименование:' })] }),
      new Paragraph({ children: [new TextRun({ ...base, text: title, bold: true })] }),
    ];

    if (furniture.size) {
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({ ...base, text: 'Размер:' }),
            new TextRun({ ...base, text: furniture.size, bold: true }),
          ],
        })
      );
    }

    paragraphs.push(
      new Paragraph({
        children: [
          new TextRun({ ...base, text: 'Количество-' }),
          new TextRun({ ...base, text: `${furniture.quantity}шт`, bold: true }),
        ],
      })
    );

    if (furniture.description) {
      paragraphs.push(
        new Paragraph({ children: [new TextRun({ ...base, text: furniture.description })] })
      );
    }

    return paragraphs;
  }

  /* --------------------------------- PDF -------------------------------- */

  /** Same catalog layout as the Word export, rendered directly to PDF. */
  async furnitureToPdf(filters: ListFurnitureQuery): Promise<Buffer> {
    const rows = await furnitureRepository.findAllForExport(filters);

    const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 28 });
    const chunks: Buffer[] = [];
    doc.on('data', (c: Buffer) => chunks.push(c));
    const done = new Promise<Buffer>((resolve) => {
      doc.on('end', () => resolve(Buffer.concat(chunks)));
    });

    // Cyrillic-capable serif font (the built-in PDF fonts are Latin-only).
    const fonts = fontDir();
    if (fonts) {
      doc.registerFont('body', path.join(fonts, 'DejaVuSerif.ttf'));
      doc.registerFont('body-bold', path.join(fonts, 'DejaVuSerif-Bold.ttf'));
      // DejaVu Serif has no ★ (U+2605); Sans does, so the star is drawn with it.
      doc.registerFont('star', path.join(fonts, 'DejaVuSans-Bold.ttf'));
    } else {
      doc.registerFont('body', 'Times-Roman');
      doc.registerFont('body-bold', 'Times-Bold');
      doc.registerFont('star', 'Helvetica-Bold');
    }

    const left = doc.page.margins.left;
    const right = doc.page.width - doc.page.margins.right;
    const bottom = doc.page.height - doc.page.margins.bottom;
    const totalWidth = right - left;
    const imgColWidth = totalWidth * 0.76;
    const textColWidth = totalWidth - imgColWidth;
    const padding = 10;
    const fontSize = 13;

    if (rows.length === 0) {
      doc.font('body').fontSize(fontSize).text('Нет позиций для экспорта', left, doc.page.margins.top);
      doc.end();
      return done;
    }

    let y = doc.page.margins.top;

    for (const f of rows) {
      const rowHeight = this.measurePdfRow(doc, f, textColWidth - padding * 2, fontSize);

      // Start a new page when the row would overflow.
      if (y + rowHeight > bottom) {
        doc.addPage();
        y = doc.page.margins.top;
      }

      // Cell borders.
      doc.lineWidth(0.8).strokeColor('#000000');
      doc.rect(left, y, imgColWidth, rowHeight).stroke();
      doc.rect(left + imgColWidth, y, textColWidth, rowHeight).stroke();

      // Image cell.
      const file = firstImageFile(f);
      const ext = file ? path.extname(file).toLowerCase() : '';
      let drawn = false;
      if (file && PDF_IMAGE_EXT.has(ext)) {
        try {
          doc.image(file, left + padding, y + padding, {
            fit: [imgColWidth - padding * 2, rowHeight - padding * 2],
            align: 'center',
            valign: 'center',
          });
          drawn = true;
        } catch {
          drawn = false;
        }
      }
      if (!drawn) {
        doc
          .font('body')
          .fontSize(fontSize)
          .fillColor('#666666')
          .text('(нет изображения)', left + padding, y + rowHeight / 2 - fontSize, {
            width: imgColWidth - padding * 2,
            align: 'center',
          });
        doc.fillColor('#000000');
      }

      // Text cell.
      this.drawPdfDetails(
        doc,
        f,
        left + imgColWidth + padding,
        y + padding,
        textColWidth - padding * 2,
        fontSize
      );

      y += rowHeight;
    }

    doc.end();
    return done;
  }

  /** Height needed for one catalog row. */
  private measurePdfRow(
    doc: PDFKit.PDFDocument,
    furniture: Furniture,
    textWidth: number,
    fontSize: number
  ): number {
    const lines = this.pdfDetailLines(furniture);
    let textHeight = 20;
    doc.fontSize(fontSize);
    for (const line of lines) {
      doc.font(line.bold ? 'body-bold' : 'body');
      const available = line.star ? textWidth - 14 : textWidth;
      textHeight += doc.heightOfString(line.text, { width: available }) + 4;
    }
    // Keep rows generous so images stay legible, like the reference catalog.
    return Math.max(220, textHeight);
  }

  private pdfDetailLines(
    furniture: Furniture
  ): { text: string; bold: boolean; star?: boolean }[] {
    // Management furniture is marked with a star next to the title.
    const lines: { text: string; bold: boolean; star?: boolean }[] = [
      { text: 'Наименование:', bold: false },
      { text: furniture.name, bold: true, star: furniture.isManagement },
    ];
    if (furniture.size) lines.push({ text: `Размер: ${furniture.size}`, bold: true });
    lines.push({ text: `Количество-${furniture.quantity}шт`, bold: true });
    if (furniture.description) lines.push({ text: furniture.description, bold: false });
    return lines;
  }

  private drawPdfDetails(
    doc: PDFKit.PDFDocument,
    furniture: Furniture,
    x: number,
    y: number,
    width: number,
    fontSize: number
  ): void {
    let cursor = y;
    doc.fontSize(fontSize).fillColor('#000000');
    for (const line of this.pdfDetailLines(furniture)) {
      let textX = x;
      let textWidth = width;

      if (line.star) {
        doc.font('star');
        const starWidth = doc.widthOfString(STAR + ' ');
        doc.text(STAR + ' ', x, cursor, { width: starWidth, lineBreak: false });
        textX += starWidth;
        textWidth -= starWidth;
      }

      doc.font(line.bold ? 'body-bold' : 'body');
      doc.text(line.text, textX, cursor, { width: textWidth });
      cursor += doc.heightOfString(line.text, { width: textWidth }) + 4;
    }
  }
}

export const exportService = new ExportService();

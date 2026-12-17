import { jsPDF } from 'jspdf';
import { StockOpnameDoc } from '../types/inventory';
import { calculateItem, calculateSummaries, formatIndonesianDate, formatNum } from './calculations';

export function downloadChecklistPDF(doc: StockOpnameDoc): string {
  const summary = calculateSummaries(doc.categories);
  const formattedDate = formatIndonesianDate(doc.date) || doc.date || '-';
  const cutoff = doc.cutoffTime || '17:00';

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = pdf.internal.pageSize.getWidth(); // 210
  const pageHeight = pdf.internal.pageSize.getHeight(); // 297
  const marginX = 13;
  const marginTop = 13;
  const marginBottom = 13;
  const contentWidth = pageWidth - marginX * 2; // 184mm

  let y = marginTop;

  // --- 1. DOCUMENT HEADER ---
  pdf.setTextColor(0, 0, 0);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(13.5);
  pdf.text('LEMBAR KERJA PREPARE BAHAN BAKU H+1', marginX, y + 4.5);

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8.5);
  pdf.setTextColor(82, 82, 82);
  pdf.text('Panduan Produksi & Persiapan Dapur', marginX, y + 9.5);

  // Right side header (Outlet & Shift/Cutoff)
  pdf.setTextColor(0, 0, 0);
  let rightY = y + 3.8;
  if (doc.outlet?.trim()) {
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8.5);
    pdf.text(doc.outlet.trim(), pageWidth - marginX, rightY, { align: 'right' });
    rightY += 4.3;
  }
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8.5);
  pdf.text(`Shift / Cutoff: Jam ${cutoff} WIB`, pageWidth - marginX, rightY, { align: 'right' });

  y += 13;

  // Thin divider above metadata
  pdf.setDrawColor(212, 212, 212);
  pdf.setLineWidth(0.25);
  pdf.line(marginX, y, pageWidth - marginX, y);
  y += 4.5;

  // --- 2. METADATA 3-COLUMN STRIP ---
  const col1X = marginX;
  const col2X = marginX + 64;
  const col3RightX = pageWidth - marginX;

  pdf.setFontSize(8.5);

  // Col 1: Tanggal Target
  const dateLabel = 'Tanggal Target: ';
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(115, 115, 115);
  pdf.text(dateLabel, col1X, y);
  const dateLabelW = pdf.getTextWidth(dateLabel);

  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(0, 0, 0);
  const dateLines = pdf.splitTextToSize(formattedDate, 60 - dateLabelW) as string[];
  pdf.text(dateLines[0] || '', col1X + dateLabelW, y);
  if (dateLines.length > 1) {
    pdf.text(dateLines.slice(1), col1X, y + 4);
  }

  // Col 2: PIC / Shift
  const picLabel = 'PIC / Shift: ';
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(115, 115, 115);
  pdf.text(picLabel, col2X, y);
  const picLabelW = pdf.getTextWidth(picLabel);

  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(0, 0, 0);
  const picValue = doc.picName?.trim() || '-';
  const picLines = pdf.splitTextToSize(picValue, 62 - picLabelW) as string[];
  pdf.text(picLines[0] || '-', col2X + picLabelW, y);
  if (picLines.length > 1) {
    pdf.text(picLines.slice(1), col2X, y + 4);
  }

  // Col 3: Total Prepare (Right-aligned)
  const itemCountStr = ` (${summary.itemsNeedingPrep} item)`;
  const qtyStr = `${formatNum(summary.totalPrep)} Qty`;
  const totalLabel = 'Total Prepare: ';

  pdf.setFont('helvetica', 'normal');
  const itemCountW = pdf.getTextWidth(itemCountStr);
  pdf.setFont('helvetica', 'bold');
  const qtyW = pdf.getTextWidth(qtyStr);

  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(0, 0, 0);
  pdf.text(itemCountStr, col3RightX, y, { align: 'right' });

  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(0, 0, 0);
  pdf.text(qtyStr, col3RightX - itemCountW, y, { align: 'right' });

  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(115, 115, 115);
  pdf.text(totalLabel, col3RightX - itemCountW - qtyW, y, { align: 'right' });

  const metaLinesCount = Math.max(dateLines.length, picLines.length, 1);
  y += metaLinesCount * 4 + 1.5;

  // Thick black rule below metadata
  pdf.setDrawColor(0, 0, 0);
  pdf.setLineWidth(0.65);
  pdf.line(marginX, y, pageWidth - marginX, y);
  y += 4.5;

  // --- 3. TABLE CONFIGURATION ---
  const cols = [
    { key: 'cek', width: 11 },        // 11
    { key: 'name', width: 81 },       // 92
    { key: 'prep', width: 29 },       // 121
    { key: 'sisa', width: 21 },       // 142
    { key: 'h1', width: 20 },         // 162
    { key: 'paraf', width: 22 },      // 184
  ];

  const colX: number[] = [];
  let accX = marginX;
  for (const c of cols) {
    colX.push(accX);
    accX += c.width;
  }

  const drawTableHeader = (startY: number): number => {
    const headerH = 10;
    pdf.setFillColor(229, 229, 229); // #E5E5E5
    pdf.setDrawColor(0, 0, 0);
    pdf.setLineWidth(0.28);
    pdf.rect(marginX, startY, contentWidth, headerH, 'FD');

    // Vertical borders between columns
    for (let i = 1; i < cols.length; i++) {
      pdf.line(colX[i], startY, colX[i], startY + headerH);
    }

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8.5);
    pdf.setTextColor(0, 0, 0);

    // Col 0: Cek (centered)
    pdf.text('Cek', colX[0] + cols[0].width / 2, startY + 6.2, { align: 'center' });
    // Col 1: Kategori & Nama Item (left)
    pdf.text('Kategori & Nama Item', colX[1] + 2.2, startY + 6.2);
    // Col 2: Target Prepare (right, 2 lines)
    pdf.text('Target', colX[2] + cols[2].width - 2.2, startY + 4.2, { align: 'right' });
    pdf.text('Prepare', colX[2] + cols[2].width - 2.2, startY + 7.9, { align: 'right' });
    // Col 3: Sisa Stok (right)
    pdf.text('Sisa Stok', colX[3] + cols[3].width - 2.2, startY + 6.2, { align: 'right' });
    // Col 4: Kebutuhan (right)
    pdf.text('Kebutuhan', colX[4] + cols[4].width - 2.2, startY + 6.2, { align: 'right' });
    // Col 5: Paraf Cook (center)
    pdf.text('Paraf Cook', colX[5] + cols[5].width / 2, startY + 6.2, { align: 'center' });

    return startY + headerH;
  };

  y = drawTableHeader(y);

  const ensureSpace = (neededH: number, drawHeaderOnNewPage: boolean) => {
    if (y + neededH > pageHeight - marginBottom) {
      pdf.addPage();
      y = marginTop;
      if (drawHeaderOnNewPage) {
        y = drawTableHeader(y);
      }
    }
  };

  // --- 4. TABLE BODY (CATEGORIES & ITEMS) ---
  doc.categories.forEach((cat) => {
    const catRowH = 6.6;
    ensureSpace(catRowH + 6.6, true);

    pdf.setFillColor(245, 245, 245); // #F5F5F5
    pdf.setDrawColor(0, 0, 0);
    pdf.setLineWidth(0.28);
    pdf.rect(marginX, y, contentWidth, catRowH, 'FD');

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8.2);
    pdf.setTextColor(0, 0, 0);
    pdf.text((cat.name || '').toUpperCase(), marginX + 2.2, y + 4.5);

    y += catRowH;

    cat.items.forEach((it) => {
      const res = calculateItem(it);
      const needsPrep = res.prep !== null && res.prep > 0;

      const rowH = 6.8;
      ensureSpace(rowH, true);

      // Draw row outer border & vertical dividers
      pdf.setFillColor(255, 255, 255);
      pdf.setDrawColor(0, 0, 0);
      pdf.setLineWidth(0.28);
      pdf.rect(marginX, y, contentWidth, rowH, 'FD');

      for (let i = 1; i < cols.length; i++) {
        pdf.line(colX[i], y, colX[i], y + rowH);
      }

      // Col 0: Checkbox square
      const boxSize = 3.6;
      const boxX = colX[0] + (cols[0].width - boxSize) / 2;
      const boxY = y + (rowH - boxSize) / 2;
      pdf.setDrawColor(0, 0, 0);
      pdf.setLineWidth(0.28);
      pdf.roundedRect(boxX, boxY, boxSize, boxSize, 0.4, 0.4, 'S');

      // Col 1: Item name + (unit)
      const textY = y + 4.55;
      const itemName = it.name || '-';
      const unitLabel = ` (${it.unit || 'pack'})`;

      pdf.setFont('helvetica', needsPrep ? 'bold' : 'normal');
      pdf.setFontSize(8.5);
      if (needsPrep) {
        pdf.setTextColor(0, 0, 0);
      } else {
        pdf.setTextColor(115, 115, 115);
      }

      const maxNameW = cols[1].width - 4.4;
      let displayName = itemName;
      pdf.setFont('helvetica', needsPrep ? 'bold' : 'normal');
      const unitW = pdf.getTextWidth(unitLabel);
      while (pdf.getTextWidth(displayName) + unitW > maxNameW && displayName.length > 3) {
        displayName = displayName.slice(0, -1);
      }
      if (displayName !== itemName) {
        displayName = displayName.trimEnd() + '...';
      }

      pdf.text(displayName, colX[1] + 2.2, textY);
      const nameW = pdf.getTextWidth(displayName);

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(7.5);
      pdf.setTextColor(115, 115, 115);
      pdf.text(unitLabel, colX[1] + 2.2 + nameW, textY);

      // Col 2: Target Prepare
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(8.5);
      pdf.setTextColor(needsPrep ? 0 : 115, needsPrep ? 0 : 115, needsPrep ? 0 : 115);
      const prepStr = res.prep !== null ? `${formatNum(res.prep)} ${it.unit}` : '-';
      pdf.text(prepStr, colX[2] + cols[2].width - 2.2, textY, { align: 'right' });

      // Col 3: Sisa Stok
      pdf.setFont('helvetica', needsPrep ? 'bold' : 'normal');
      pdf.setFontSize(8.5);
      const sisaStr =
        res.sisa !== null
          ? res.sisa < 0
            ? `Defisit ${-res.sisa}`
            : formatNum(res.sisa)
          : '-';
      pdf.text(sisaStr, colX[3] + cols[3].width - 2.2, textY, { align: 'right' });

      // Col 4: Kebutuhan
      const h1Str = it.h1 !== '' ? String(it.h1) : '-';
      pdf.text(h1Str, colX[4] + cols[4].width - 2.2, textY, { align: 'right' });

      y += rowH;
    });
  });

  y += 4;

  // --- 5. NOTES & SIGNATURES ---
  const notesText = doc.notes?.trim() || '';
  const labelStr = 'Catatan Produksi: ';
  let notesLines: string[] = [];
  let notesBoxH = 0;
  let labelW = 0;

  if (notesText) {
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8);
    labelW = pdf.getTextWidth(labelStr);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    const availableFirstLineW = Math.max(40, contentWidth - 5 - labelW);
    const wrapped = pdf.splitTextToSize(notesText, availableFirstLineW) as string[];
    notesLines = wrapped;
    notesBoxH = Math.max(7.5, notesLines.length * 4 + 3.5);
  }

  const signatureBlockH = 30;
  const totalFooterH = (notesBoxH > 0 ? notesBoxH + 4 : 0) + signatureBlockH;

  if (y + totalFooterH > pageHeight - marginBottom) {
    pdf.addPage();
    y = marginTop;
  }

  if (notesText) {
    pdf.setFillColor(250, 250, 250);
    pdf.setDrawColor(212, 212, 212);
    pdf.setLineWidth(0.28);
    pdf.roundedRect(marginX, y, contentWidth, notesBoxH, 1, 1, 'FD');

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8);
    pdf.setTextColor(0, 0, 0);
    pdf.text(labelStr, marginX + 2.5, y + 4.8);

    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(38, 38, 38);
    pdf.text(notesLines[0] || '', marginX + 2.5 + labelW, y + 4.8);

    if (notesLines.length > 1) {
      pdf.text(notesLines.slice(1), marginX + 2.5 + labelW, y + 8.8);
    }

    y += notesBoxH + 4;
  }

  // Signature section top border
  pdf.setDrawColor(163, 163, 163);
  pdf.setLineWidth(0.25);
  pdf.line(marginX, y, pageWidth - marginX, y);
  y += 5.5;

  const leftColCenter = marginX + contentWidth * 0.23;
  const rightColCenter = marginX + contentWidth * 0.77;

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8);
  pdf.setTextColor(82, 82, 82);
  pdf.text('Disiapkan Oleh (Tim Cook/Shift):', leftColCenter, y, { align: 'center' });
  pdf.text('Diverifikasi Oleh (Head Kitchen/Manager):', rightColCenter, y, { align: 'center' });

  y += 14;
  pdf.setDrawColor(0, 0, 0);
  pdf.setLineWidth(0.3);
  pdf.line(leftColCenter - 22, y, leftColCenter + 22, y);
  pdf.line(rightColCenter - 22, y, rightColCenter + 22, y);

  y += 4;
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8);
  pdf.setTextColor(0, 0, 0);
  pdf.text(doc.picName?.trim() || '(..........................)', leftColCenter, y, { align: 'center' });
  pdf.text('(..........................)', rightColCenter, y, { align: 'center' });

  const cleanDate = doc.date ? doc.date.replace(/[^\w-]/g, '_') : 'Checklist';
  const filename = `Checklist_Prepare_${cleanDate}.pdf`;
  pdf.save(filename);
  return filename;
}

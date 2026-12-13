import zlib from 'node:zlib';

function xmlEscape(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function pdfEscape(val) {
  return String(val ?? '')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function csvEscape(val) {
  const str = String(val ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function generateCsvBuffer(headers, rows) {
  const lines = [headers.map(csvEscape).join(',')];
  for (const row of rows) {
    lines.push(row.map(csvEscape).join(','));
  }
  return Buffer.from(`\uFEFF${lines.join('\r\n')}`, 'utf8');
}

// --- Minimal CRC32 + OOXML (.xlsx) ZIP builder ---
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = CRC_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function createZipBuffer(entries) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name, 'utf8');
    const rawBuf = Buffer.isBuffer(entry.data) ? entry.data : Buffer.from(entry.data, 'utf8');
    const compBuf = zlib.deflateRawSync(rawBuf);
    const crc = crc32(rawBuf);

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0, 6);
    localHeader.writeUInt16LE(8, 8); // deflate
    localHeader.writeUInt16LE(0, 10);
    localHeader.writeUInt16LE(0, 12);
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(compBuf.length, 18);
    localHeader.writeUInt32LE(rawBuf.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);

    localParts.push(localHeader, nameBuf, compBuf);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0, 8);
    centralHeader.writeUInt16LE(8, 10);
    centralHeader.writeUInt16LE(0, 12);
    centralHeader.writeUInt16LE(0, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(compBuf.length, 20);
    centralHeader.writeUInt32LE(rawBuf.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);

    centralParts.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + compBuf.length;
  }

  const centralSize = centralParts.reduce((sum, b) => sum + b.length, 0);
  const endRecord = Buffer.alloc(22);
  endRecord.writeUInt32LE(0x06054b50, 0);
  endRecord.writeUInt16LE(0, 4);
  endRecord.writeUInt16LE(0, 6);
  endRecord.writeUInt16LE(entries.length, 8);
  endRecord.writeUInt16LE(entries.length, 10);
  endRecord.writeUInt32LE(centralSize, 12);
  endRecord.writeUInt32LE(offset, 16);
  endRecord.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, ...centralParts, endRecord]);
}

function colLetter(indexZeroBased) {
  let n = indexZeroBased + 1;
  let col = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    col = String.fromCharCode(65 + rem) + col;
    n = Math.floor((n - 1) / 26);
  }
  return col;
}

export function generateXlsxBuffer(sheetName, headers, rows) {
  const safeSheet = xmlEscape(String(sheetName || 'Report').slice(0, 31) || 'Report');

  const colWidths = headers.map((h, ci) => {
    let maxLen = String(h || '').length;
    for (const r of rows) {
      const len = String(r[ci] ?? '').length;
      if (len > maxLen) maxLen = len;
    }
    return Math.min(42, Math.max(12, maxLen + 4));
  });

  const colsXml = colWidths
    .map(
      (w, idx) =>
        `<col min="${idx + 1}" max="${idx + 1}" width="${w}" customWidth="1"/>`
    )
    .join('');

  const allRows = [headers, ...rows];
  const sheetRowsXml = allRows
    .map((row, rIdx) => {
      const rowNum = rIdx + 1;
      const isHeader = rIdx === 0;
      const cellsXml = row
        .map((val, cIdx) => {
          const ref = `${colLetter(cIdx)}${rowNum}`;
          const styleAttr = isHeader ? ' s="1"' : ' s="2"';
          if (!isHeader && typeof val === 'number' && Number.isFinite(val)) {
            return `<c r="${ref}"${styleAttr}><v>${val}</v></c>`;
          }
          return `<c r="${ref}" t="inlineStr"${styleAttr}><is><t>${xmlEscape(val)}</t></is></c>`;
        })
        .join('');
      return `<row r="${rowNum}"${isHeader ? ' ht="22" customHeight="1"' : ''}>${cellsXml}</row>`;
    })
    .join('');

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`;

  const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

  const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="${safeSheet}" sheetId="1" r:id="rId1"/>
  </sheets>
</workbook>`;

  const workbookRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

  const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="2">
    <font><sz val="10"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
  </fonts>
  <fills count="3">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF172554"/></patternFill></fill>
  </fills>
  <borders count="2">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FFD1D5DB"/></left>
      <right style="thin"><color rgb="FFD1D5DB"/></right>
      <top style="thin"><color rgb="FFD1D5DB"/></top>
      <bottom style="thin"><color rgb="FFD1D5DB"/></bottom>
      <diagonal/>
    </border>
  </borders>
  <cellStyleXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
  </cellStyleXfs>
  <cellXfs count="3">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
  </cellXfs>
</styleSheet>`;

  const sheetXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetViews>
    <sheetView tabSelected="1" workbookViewId="0">
      <pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>
    </sheetView>
  </sheetViews>
  <cols>${colsXml}</cols>
  <sheetData>${sheetRowsXml}</sheetData>
</worksheet>`;

  return createZipBuffer([
    { name: '[Content_Types].xml', data: contentTypesXml },
    { name: '_rels/.rels', data: rootRelsXml },
    { name: 'xl/workbook.xml', data: workbookXml },
    { name: 'xl/_rels/workbook.xml.rels', data: workbookRelsXml },
    { name: 'xl/styles.xml', data: stylesXml },
    { name: 'xl/worksheets/sheet1.xml', data: sheetXml },
  ]);
}

// --- Landscape A4 PDF 1.4 Tabular Report Builder ---
export function generatePdfBuffer({ title, subtitle, filterSummary, columns, rows }) {
  const PAGE_W = 842;
  const PAGE_H = 595;
  const MARGIN_X = 28;
  const TABLE_W = PAGE_W - MARGIN_X * 2; // 786pt

  const totalWeight = columns.reduce((s, c) => s + (c.weight || 1), 0);
  const colWidths = columns.map((c) => ((c.weight || 1) / totalWeight) * TABLE_W);

  const ROW_H = 19;
  const HEADER_H = 22;
  const FIRST_PAGE_TOP = 104;
  const NEXT_PAGE_TOP = 64;
  const FOOTER_MARGIN = 34;

  const pagesRows = [];
  if (rows.length === 0) {
    pagesRows.push([]);
  } else {
    let idx = 0;
    while (idx < rows.length) {
      const topY = pagesRows.length === 0 ? FIRST_PAGE_TOP : NEXT_PAGE_TOP;
      const avail = PAGE_H - topY - HEADER_H - FOOTER_MARGIN - 20;
      const maxRows = Math.max(1, Math.floor(avail / ROW_H));
      pagesRows.push(rows.slice(idx, idx + maxRows));
      idx += maxRows;
    }
  }

  const totalPages = pagesRows.length;
  const pageStreams = pagesRows.map((pageSlice, pIdx) => {
    const ops = [];
    const isFirst = pIdx === 0;

    if (isFirst) {
      // Navy Header Banner
      ops.push('0.09 0.145 0.329 rg');
      ops.push(`${MARGIN_X} ${PAGE_H - 64} ${TABLE_W} 40 re f`);
      ops.push('1 1 1 rg');
      ops.push(`BT /F2 13 Tf ${MARGIN_X + 12} ${PAGE_H - 41} Td (${pdfEscape(title)}) Tj ET`);
      ops.push(`BT /F1 8.5 Tf ${MARGIN_X + 12} ${PAGE_H - 55} Td (${pdfEscape(subtitle)}) Tj ET`);
      ops.push('0.2 0.25 0.33 rg');
      ops.push(
        `BT /F1 8 Tf ${MARGIN_X} ${PAGE_H - 80} Td (${pdfEscape(filterSummary).slice(0, 145)}) Tj ET`
      );
    } else {
      ops.push('0.09 0.145 0.329 rg');
      ops.push(`BT /F2 10 Tf ${MARGIN_X} ${PAGE_H - 38} Td (${pdfEscape(title)} (cont.)) Tj ET`);
    }

    const headerTopY = isFirst ? PAGE_H - FIRST_PAGE_TOP : PAGE_H - NEXT_PAGE_TOP;
    const headerBottomY = headerTopY - HEADER_H;

    // Table header bar
    ops.push('0.118 0.161 0.231 rg');
    ops.push(`${MARGIN_X} ${headerBottomY} ${TABLE_W} ${HEADER_H} re f`);

    ops.push('1 1 1 rg');
    let curX = MARGIN_X;
    for (let c = 0; c < columns.length; c++) {
      const maxChars = Math.max(4, Math.floor((colWidths[c] - 8) / 4.4));
      const label = String(columns[c].label || '').slice(0, maxChars);
      ops.push(`BT /F2 8 Tf ${curX + 4} ${headerBottomY + 7} Td (${pdfEscape(label)}) Tj ET`);
      curX += colWidths[c];
    }

    if (pageSlice.length === 0) {
      ops.push('0.39 0.45 0.55 rg');
      ops.push(
        `BT /F1 9.5 Tf ${MARGIN_X + 8} ${headerBottomY - 22} Td (No records matched the selected report filters.) Tj ET`
      );
    } else {
      for (let r = 0; r < pageSlice.length; r++) {
        const rowBottomY = headerBottomY - (r + 1) * ROW_H;
        if (r % 2 === 1) {
          ops.push('0.965 0.973 0.988 rg');
          ops.push(`${MARGIN_X} ${rowBottomY} ${TABLE_W} ${ROW_H} re f`);
        }
        ops.push('0.88 0.91 0.94 RG 0.4 w');
        ops.push(`${MARGIN_X} ${rowBottomY} m ${MARGIN_X + TABLE_W} ${rowBottomY} l S`);

        ops.push('0.12 0.16 0.23 rg');
        let cellX = MARGIN_X;
        for (let c = 0; c < columns.length; c++) {
          const maxChars = Math.max(3, Math.floor((colWidths[c] - 8) / 4.2));
          let cellText = String(pageSlice[r][c] ?? '');
          if (cellText.length > maxChars) {
            cellText = `${cellText.slice(0, Math.max(1, maxChars - 2))}..`;
          }
          ops.push(`BT /F1 7.6 Tf ${cellX + 4} ${rowBottomY + 6} Td (${pdfEscape(cellText)}) Tj ET`);
          cellX += colWidths[c];
        }
      }
    }

    // Footer
    ops.push('0.39 0.45 0.55 rg');
    ops.push(
      `BT /F1 8 Tf ${MARGIN_X} 20 Td (Vignan Coding Club DSA Portal  |  Page ${pIdx + 1} of ${totalPages}) Tj ET`
    );

    return ops.join('\n');
  });

  // Build PDF Objects:
  // 1: Catalog, 2: Pages, 3: F1 Helvetica, 4: F2 Helvetica-Bold, then pairs (Page obj, Content stream obj)
  const objects = [];
  const pageObjIds = [];

  const nextIdStart = 5;
  for (let i = 0; i < pageStreams.length; i++) {
    pageObjIds.push(nextIdStart + i * 2);
  }

  objects.push(`1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n`);
  objects.push(
    `2 0 obj\n<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageObjIds.length} >>\nendobj\n`
  );
  objects.push(
    `3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n`
  );
  objects.push(
    `4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n`
  );

  for (let i = 0; i < pageStreams.length; i++) {
    const pageId = nextIdStart + i * 2;
    const streamId = pageId + 1;
    const streamStr = pageStreams[i];
    const streamBytes = Buffer.byteLength(streamStr, 'latin1');

    objects.push(
      `${pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${streamId} 0 R >>\nendobj\n`
    );
    objects.push(
      `${streamId} 0 obj\n<< /Length ${streamBytes} >>\nstream\n${streamStr}\nendstream\nendobj\n`
    );
  }

  const header = '%PDF-1.4\n';
  const chunks = [Buffer.from(header, 'latin1')];
  const offsets = [0];
  let cursor = Buffer.byteLength(header, 'latin1');

  for (const objStr of objects) {
    offsets.push(cursor);
    const buf = Buffer.from(objStr, 'latin1');
    chunks.push(buf);
    cursor += buf.length;
  }

  const xrefOffset = cursor;
  const xrefLines = [`xref\n0 ${offsets.length}\n0000000000 65535 f \n`];
  for (let i = 1; i < offsets.length; i++) {
    xrefLines.push(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }
  const trailer = `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  chunks.push(Buffer.from(xrefLines.join('') + trailer, 'latin1'));

  return Buffer.concat(chunks);
}

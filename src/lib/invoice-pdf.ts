import type { CustomerProfile, Invoice } from "@/lib/portal-types";

const winAnsiSpecialCharacters = new Map<number, number>([
  [0x20ac, 0x80],
  [0x201a, 0x82],
  [0x0192, 0x83],
  [0x201e, 0x84],
  [0x2026, 0x85],
  [0x2020, 0x86],
  [0x2021, 0x87],
  [0x02c6, 0x88],
  [0x2030, 0x89],
  [0x0160, 0x8a],
  [0x2039, 0x8b],
  [0x0152, 0x8c],
  [0x017d, 0x8e],
  [0x2018, 0x91],
  [0x2019, 0x92],
  [0x201c, 0x93],
  [0x201d, 0x94],
  [0x2022, 0x95],
  [0x2013, 0x96],
  [0x2014, 0x97],
  [0x02dc, 0x98],
  [0x2122, 0x99],
  [0x0161, 0x9a],
  [0x203a, 0x9b],
  [0x0153, 0x9c],
  [0x017e, 0x9e],
  [0x0178, 0x9f],
]);

function normalizeText(value: string) {
  return value.replace(/\s+/gu, " ").trim();
}

function toWinAnsiHex(value: string) {
  const bytes = Array.from(normalizeText(value), (character) => {
    const codePoint = character.codePointAt(0);
    if (codePoint === undefined) {
      throw new Error("An invoice field could not be encoded in the PDF.");
    }

    if (
      (codePoint >= 0x20 && codePoint <= 0x7e) ||
      (codePoint >= 0xa0 && codePoint <= 0xff)
    ) {
      return codePoint;
    }

    const mappedByte = winAnsiSpecialCharacters.get(codePoint);
    if (mappedByte === undefined) {
      throw new Error(
        "An invoice field contains a character that this PDF format cannot represent.",
      );
    }
    return mappedByte;
  });

  return bytes
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
}

function wrapText(value: string, maxCharacters: number) {
  const words = normalizeText(value).split(" ").filter(Boolean);
  const lines: string[] = [];
  let line = "";

  for (const word of words) {
    let remaining = Array.from(word);

    while (remaining.length > maxCharacters) {
      if (line) {
        lines.push(line);
        line = "";
      }
      lines.push(remaining.slice(0, maxCharacters).join(""));
      remaining = remaining.slice(maxCharacters);
    }

    const part = remaining.join("");
    if (!part) {
      continue;
    }

    if (!line) {
      line = part;
    } else if (Array.from(line).length + part.length + 1 <= maxCharacters) {
      line = `${line} ${part}`;
    } else {
      lines.push(line);
      line = part;
    }
  }

  if (line) {
    lines.push(line);
  }

  return lines;
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

function textOperation(
  value: string,
  x: number,
  y: number,
  fontSize: number,
  font = "F1",
) {
  return `BT /${font} ${fontSize} Tf 1 0 0 1 ${x} ${y} Tm <${toWinAnsiHex(value)}> Tj ET\n`;
}

function horizontalRule(y: number) {
  return `q 0.82 0.86 0.9 RG 0.7 w 56 ${y} m 539 ${y} l S Q\n`;
}

function buildPdf(content: string, title: string) {
  const encoder = new TextEncoder();
  const contentLength = encoder.encode(content).length;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
    `<< /Length ${contentLength} >>\nstream\n${content}endstream`,
    `<< /Title <${toWinAnsiHex(title)}> /Creator <${toWinAnsiHex("Northstar Legal Client Portal")}> >>`,
  ];

  const offsets = [0];
  let pdf = "%PDF-1.4\n";

  objects.forEach((object, index) => {
    offsets.push(encoder.encode(pdf).length);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });

  const crossReferenceOffset = encoder.encode(pdf).length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets.slice(1)) {
    pdf += `${offset.toString().padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 7 0 R >>\n`;
  pdf += `startxref\n${crossReferenceOffset}\n%%EOF\n`;

  return new Blob([pdf], { type: "application/pdf" });
}

export function createInvoicePdf(
  invoice: Invoice,
  customer: CustomerProfile,
) {
  if (!Number.isFinite(invoice.amount)) {
    throw new Error("The invoice total is not a valid number.");
  }

  const requiredFields = [
    invoice.reference,
    invoice.service,
    invoice.issueDate,
    invoice.dueDate,
  ];
  if (requiredFields.some((field) => !normalizeText(field))) {
    throw new Error("Required invoice details are missing.");
  }

  const amount = formatCurrency(invoice.amount);
  const title = `Northstar Legal Invoice ${invoice.reference}`;
  const customerLines = [
    customer.fullName,
    "Client account",
    customer.email ? `Email: ${customer.email}` : "",
    customer.phone ? `Phone: ${customer.phone}` : "",
    ...wrapText(customer.address, 48).map((line, index) =>
      index === 0 ? `Address: ${line}` : `  ${line}`,
    ),
  ]
    .map(normalizeText)
    .filter(Boolean);
  const descriptionLines = wrapText(invoice.service, 76);

  if (customerLines.length > 8 || descriptionLines.length > 18) {
    throw new Error(
      "The invoice details are too long to fit on a single PDF page.",
    );
  }

  let content = "";
  content += textOperation("Northstar Legal", 56, 780, 23, "F2");
  content += textOperation("Client services", 56, 760, 10);
  content += textOperation("INVOICE", 410, 780, 11, "F2");
  content += textOperation(invoice.reference, 410, 760, 13, "F2");
  content += horizontalRule(742);

  content += textOperation("BILLED TO", 56, 714, 9, "F2");
  customerLines.forEach((line, index) => {
    content += textOperation(
      line,
      56,
      696 - index * 14,
      index === 0 ? 11 : 9,
      index === 0 ? "F2" : "F1",
    );
  });

  content += textOperation("INVOICE DETAILS", 340, 714, 9, "F2");
  content += textOperation("Invoice number", 340, 694, 8);
  content += textOperation(invoice.reference, 340, 680, 10, "F2");
  content += textOperation("Issue date", 340, 658, 8);
  content += textOperation(invoice.issueDate, 340, 644, 10);
  content += textOperation("Due date", 440, 658, 8);
  content += textOperation(invoice.dueDate, 440, 644, 10);
  content += textOperation("Payment status", 340, 622, 8);
  content += textOperation(invoice.status, 340, 608, 10);
  content += horizontalRule(584);

  content += textOperation("DESCRIPTION", 56, 560, 9, "F2");
  content += textOperation("AMOUNT", 464, 560, 9, "F2");
  content += horizontalRule(546);
  descriptionLines.forEach((line, index) => {
    content += textOperation(line, 56, 522 - index * 16, 10);
  });

  const totalY = 486 - (descriptionLines.length - 1) * 16;
  content += horizontalRule(totalY + 18);
  content += textOperation("TOTAL", 390, totalY, 11, "F2");
  content += textOperation(amount, 464, totalY, 11, "F2");
  content += textOperation(
    "Generated from mock invoice data. For reference only; not an issued invoice or payment request.",
    56,
    76,
    8,
  );

  return buildPdf(content, title);
}

export function getInvoicePdfFilename(reference: string) {
  const safeReference = reference
    .trim()
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[.-]+|[.-]+$/g, "");

  return `Northstar-Legal-Invoice-${safeReference || "invoice"}.pdf`;
}

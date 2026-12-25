import { formatCurrency, formatDate, formatTime } from "@/lib/core/utils";
import { invoiceTypeLabel } from "@/lib/invoice/invoice";
import type { GSTExportData, GSTTotals } from "@/types/tax";

function totalsSection(title: string, totals: GSTTotals): string {
  const boxes = [
    ["CGST", totals.totalCgst],
    ["SGST", totals.totalSgst],
    ["IGST", totals.totalIgst],
  ]
    .map(
      ([label, amount]) =>
        `<div class="summary-box"><h3>${label}</h3><p>${formatCurrency(amount ?? "0")}</p></div>`,
    )
    .join("");
  return `<h2 style="font-size: 18px; font-weight: 600;">${title}</h2><div class="summary">${boxes}</div>`;
}

/**
 * Generate a human-readable HTML GST report from export data.
 */
export function generateGSTReportHTML(exportData: GSTExportData): string {
  const startDate = formatDate(exportData.period.startDate);
  const endDate = formatDate(exportData.period.endDate);
  const exportedDate = formatDate(exportData.exportedAt);

  const invoiceRows = exportData.invoices
    .map(
      (inv) => `
    <tr>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: left;">${inv.invoiceNumber}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: left;">${formatDate(inv.invoiceDate)}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: left;">${invoiceTypeLabel(inv.invoiceType)}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right;">${formatCurrency(inv.cgstAmount)}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right;">${formatCurrency(inv.sgstAmount)}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right;">${formatCurrency(inv.igstAmount)}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right;">${formatCurrency(inv.totalTax)}</td>
    </tr>
  `,
    )
    .join("");

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>GST Report</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      color: #1a1a1a;
      background-color: #f9fafb;
      padding: 20px;
      margin: 0;
    }
    .container {
      max-width: 1200px;
      margin: 0 auto;
      background-color: white;
      padding: 40px;
      border-radius: 8px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }
    .header {
      border-bottom: 2px solid #3b82f6;
      padding-bottom: 20px;
      margin-bottom: 30px;
    }
    .header h1 {
      margin: 0 0 10px 0;
      font-size: 28px;
      font-weight: 600;
      color: #1a1a1a;
    }
    .header p {
      margin: 5px 0;
      color: #666;
      font-size: 14px;
    }
    .summary {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }
    .summary-box {
      background-color: #f3f4f6;
      padding: 20px;
      border-radius: 6px;
      border-left: 4px solid #3b82f6;
    }
    .summary-box h3 {
      margin: 0 0 8px 0;
      font-size: 12px;
      color: #666;
      text-transform: uppercase;
      font-weight: 600;
      letter-spacing: 0.5px;
    }
    .summary-box p {
      margin: 0;
      font-size: 20px;
      font-weight: 600;
      color: #1a1a1a;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 20px;
    }
    thead {
      background-color: #f3f4f6;
    }
    thead th {
      padding: 12px;
      text-align: left;
      font-weight: 600;
      color: #666;
      font-size: 13px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    tbody tr:hover {
      background-color: #f9fafb;
    }
    .footer {
      margin-top: 40px;
      padding-top: 20px;
      border-top: 1px solid #e5e7eb;
      color: #666;
      font-size: 12px;
      text-align: right;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>GST / Tax Report</h1>
      <p><strong>Period:</strong> ${startDate} to ${endDate}</p>
      <p><strong>Generated:</strong> ${exportedDate}, ${formatTime(exportData.exportedAt)}</p>
    </div>

    ${totalsSection("Tax on sales (less sales returns)", exportData.summary)}
    ${totalsSection("Tax on purchases (less purchase returns)", exportData.input)}

    <h2 style="margin-top: 30px; margin-bottom: 15px; font-size: 18px; font-weight: 600;">Tax breakdown by document (${exportData.invoiceCount})</h2>
    <p style="font-size: 13px; color: #666;">Returns are shown as negative amounts.</p>
    <table>
      <thead>
        <tr>
          <th>Invoice #</th>
          <th>Date</th>
          <th>Type</th>
          <th style="text-align: right;">CGST</th>
          <th style="text-align: right;">SGST</th>
          <th style="text-align: right;">IGST</th>
          <th style="text-align: right;">Total Tax</th>
        </tr>
      </thead>
      <tbody>
        ${invoiceRows}
      </tbody>
    </table>

    <div class="footer">
      <p>This report is for GST filing purposes. Please verify all amounts before submission.</p>
    </div>
  </div>
</body>
</html>
  `;
}

/**
 * Download HTML content as an HTML file.
 */
export function downloadHTML(htmlContent: string, filename: string): void {
  const blob = new Blob([htmlContent], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

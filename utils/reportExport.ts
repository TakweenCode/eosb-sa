import { CalculationResult, ContractType, Deduction, TerminationReason } from '../types';
import { REASON_LABELS } from '../constants';

export interface ReportPayload {
  startDate: string;
  endDate: string;
  basicSalary: number;
  housingAllowance: number;
  otherAllowances: number;
  contractType: ContractType;
  terminationReason: TerminationReason;
  unpaidLeaveDays: number;
  unpaidWageDays: number;
  deductions: Deduction[];
  result: CalculationResult;
}

const fmt = (value: number) =>
  value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildStandaloneReportHtml(payload: ReportPayload): string {
  const {
    startDate,
    endDate,
    basicSalary,
    housingAllowance,
    otherAllowances,
    contractType,
    terminationReason,
    unpaidLeaveDays,
    unpaidWageDays,
    deductions,
    result,
  } = payload;

  const todayStr = new Date().toLocaleDateString('ar-SA');
  const contractLabel =
    contractType === ContractType.LIMITED ? 'محدد المدة' : 'غير محدد المدة';
  const reasonLabel = REASON_LABELS[terminationReason] || terminationReason;

  const earningsRows = [
    { label: 'مكافأة نهاية الخدمة (المادة 84)', value: result.endOfServiceReward },
    result.leaveBalancePay > 0
      ? { label: `بدل رصيد الإجازات (${unpaidLeaveDays} يوماً - المادة 111)`, value: result.leaveBalancePay }
      : null,
    result.unpaidWages > 0
      ? { label: `أجور أيام غير مدفوعة (${unpaidWageDays} يوماً)`, value: result.unpaidWages }
      : null,
    result.compensationM77 > 0
      ? { label: 'تعويض المادة 77', value: result.compensationM77 }
      : null,
    result.noticePeriodCompensation > 0
      ? { label: `تعويض مهلة الإشعار (${result.noticeDaysApplied} يوماً)`, value: result.noticePeriodCompensation }
      : null,
  ].filter(Boolean) as Array<{ label: string; value: number }>;

  const deductionRows = [
    result.noticePeriodCompensation < 0
      ? {
          label: `خصم عدم الالتزام بالإشعار (${result.noticeDaysApplied} يوماً)`,
          value: Math.abs(result.noticePeriodCompensation),
        }
      : null,
    ...deductions
      .filter((d) => d.amount > 0)
      .map((d) => ({
        label: escapeHtml(d.name || 'بند خصم'),
        value: d.amount,
      })),
  ].filter(Boolean) as Array<{ label: string; value: number }>;

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>تقرير تصفية مستحقات نهاية الخدمة</title>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: 'Tajawal', -apple-system, BlinkMacSystemFont, 'Segoe UI', Tahoma, sans-serif;
      margin: 0;
      padding: 24px;
      background: #f8fafc;
      color: #0f172a;
      line-height: 1.6;
    }
    .sheet {
      max-width: 780px;
      margin: 0 auto;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 16px;
      overflow: hidden;
    }
    .header {
      background: #064e3b;
      color: #ffffff;
      padding: 28px 32px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
    }
    .header h1 { margin: 0; font-size: 22px; }
    .header p { margin: 4px 0 0; font-size: 13px; color: #a7f3d0; }
    .print-btn {
      background: #ffffff;
      color: #064e3b;
      border: none;
      padding: 10px 18px;
      border-radius: 10px;
      font-weight: 700;
      cursor: pointer;
      font-size: 14px;
    }
    .content { padding: 28px 32px; }
    .net-box {
      background: #ecfdf5;
      border: 1px solid #a7f3d0;
      border-radius: 14px;
      padding: 20px;
      text-align: center;
      margin-bottom: 24px;
    }
    .net-box .label { font-size: 13px; color: #065f46; font-weight: 700; }
    .net-box .amount { font-size: 34px; font-weight: 800; color: #064e3b; margin: 6px 0; font-variant-numeric: tabular-nums; }
    h2 { font-size: 15px; margin: 22px 0 10px; color: #064e3b; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px; }
    table { width: 100%; border-collapse: collapse; font-size: 14px; }
    td, th { padding: 10px 8px; border-bottom: 1px solid #f1f5f9; text-align: right; }
    td.num { text-align: left; font-weight: 700; font-variant-numeric: tabular-nums; }
    .plus { color: #047857; }
    .minus { color: #b91c1c; }
    .disclaimer {
      margin-top: 24px;
      padding-top: 14px;
      border-top: 1px solid #e2e8f0;
      font-size: 12px;
      color: #64748b;
    }
    @media print {
      body { background: #ffffff; padding: 0; }
      .sheet { border: none; border-radius: 0; max-width: 100%; }
      .print-btn { display: none; }
      .header, .net-box { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="header">
      <div>
        <h1>تقرير تصفية مستحقات نهاية الخدمة</h1>
        <p>نظام العمل السعودي · تاريخ الإصدار: ${escapeHtml(todayStr)}</p>
      </div>
      <button class="print-btn" onclick="window.print()">طباعة / حفظ PDF</button>
    </div>
    <div class="content">
      <div class="net-box">
        <div class="label">صافي المبلغ المستحق</div>
        <div class="amount">${fmt(result.netAmount)} ريال سعودي</div>
        <div class="label">مدة الخدمة: ${result.years} سنة · ${result.months} شهر · ${result.days} يوم</div>
      </div>

      <h2>بيانات العقد والأجر</h2>
      <table>
        <tr><td>تاريخ بدء العمل</td><td class="num">${escapeHtml(startDate)}</td></tr>
        <tr><td>تاريخ انتهاء العمل</td><td class="num">${escapeHtml(endDate)}</td></tr>
        <tr><td>نوع العقد</td><td class="num">${escapeHtml(contractLabel)}</td></tr>
        <tr><td>سبب الانتهاء</td><td class="num">${escapeHtml(reasonLabel)}</td></tr>
        <tr><td>الراتب الأساسي</td><td class="num">${fmt(basicSalary)} ريال</td></tr>
        <tr><td>بدل السكن</td><td class="num">${fmt(housingAllowance)} ريال</td></tr>
        <tr><td>بدلات أخرى</td><td class="num">${fmt(otherAllowances)} ريال</td></tr>
        <tr><td><strong>الأجر الفعلي المحتسب</strong></td><td class="num"><strong>${fmt(result.totalSalaryBasis)} ريال</strong></td></tr>
      </table>

      <h2>تفاصيل المستحقات</h2>
      <table>
        ${earningsRows
          .map(
            (r) =>
              `<tr><td>${escapeHtml(r.label)}</td><td class="num plus">+${fmt(r.value)} ريال</td></tr>`
          )
          .join('')}
        <tr><td><strong>إجمالي المستحقات</strong></td><td class="num plus"><strong>+${fmt(result.totalGrossEarnings)} ريال</strong></td></tr>
      </table>

      ${
        deductionRows.length > 0
          ? `<h2>الخصميات المستقطعة</h2>
      <table>
        ${deductionRows
          .map(
            (r) =>
              `<tr><td>${r.label}</td><td class="num minus">-${fmt(r.value)} ريال</td></tr>`
          )
          .join('')}
        <tr><td><strong>إجمالي الخصميات</strong></td><td class="num minus"><strong>-${fmt(result.totalDeductions)} ريال</strong></td></tr>
      </table>`
          : ''
      }

      <p class="disclaimer">
        ملاحظة: هذا التقرير استرشادي تم إنشاؤه بناءً على الأحكام العامة في نظام العمل السعودي ولا يُعد مستنداً قانونياً رسمياً ملزماً.
      </p>
    </div>
  </div>
</body>
</html>`;
}

export function downloadReportHtml(payload: ReportPayload): void {
  const html = buildStandaloneReportHtml(payload);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `تقرير-تصفية-الحقوق-${payload.endDate || 'report'}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

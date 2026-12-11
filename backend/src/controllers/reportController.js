const Farmer = require('../models/Farmer');
const Purchase = require('../models/Purchase');
const Advance = require('../models/Advance');
const Payment = require('../models/Payment');
const Sale = require('../models/Sale');
const Expense = require('../models/Expense');
const InventoryBatch = require('../models/InventoryBatch');
const BusinessSettings = require('../models/BusinessSettings');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const { buildDateRangeQuery } = require('../utils/dateFilter');

const getDashboardSummary = async (req, res, next) => {
  try {
    const { startDate, endDate, financialYear, seasonId } = req.query;
    const dateRange = buildDateRangeQuery({ startDate, endDate, financialYear });

    const purchaseMatch = { status: 'confirmed' };
    if (dateRange) purchaseMatch.purchaseDate = dateRange;
    if (seasonId) purchaseMatch.season = new (require('mongoose').Types.ObjectId)(seasonId);

    const advanceMatch = dateRange ? { date: dateRange } : {};
    const paymentMatch = dateRange ? { paymentDate: dateRange } : {};
    const saleMatch = {};
    if (dateRange) saleMatch.saleDate = dateRange;
    if (seasonId) saleMatch.season = new (require('mongoose').Types.ObjectId)(seasonId);
    const expenseMatch = dateRange ? { date: dateRange } : {};

    const [
      totalFarmers,
      purchaseAgg,
      advanceAgg,
      paymentAgg,
      saleAgg,
      expenseAgg,
      inventoryAgg,
      recentPurchases,
      recentPayments,
    ] = await Promise.all([
      Farmer.countDocuments({ isActive: true }),
      Purchase.aggregate([
        { $match: purchaseMatch },
        { $group: { _id: null, count: { $sum: 1 }, totalPaise: { $sum: '$grossAmountPaise' } } },
      ]),
      Advance.aggregate([
        { $match: advanceMatch },
        { $group: { _id: null, totalPaise: { $sum: '$amountPaise' } } },
      ]),
      Payment.aggregate([
        { $match: paymentMatch },
        { $group: { _id: null, totalPaise: { $sum: '$amountPaise' } } },
      ]),
      Sale.aggregate([
        { $match: saleMatch },
        { $group: { _id: null, count: { $sum: 1 }, totalPaise: { $sum: '$netSaleAmountPaise' } } },
      ]),
      Expense.aggregate([
        { $match: expenseMatch },
        { $group: { _id: null, totalPaise: { $sum: '$amountPaise' } } },
      ]),
      InventoryBatch.aggregate([
        {
          $group: {
            _id: null,
            totalAvailable: { $sum: '$quantityAvailable' },
            valuationPaise: {
              $sum: { $multiply: ['$quantityAvailable', '$costPerUnitPaise'] },
            },
          },
        },
      ]),
      Purchase.find({ status: 'confirmed' })
        .populate('farmer', 'name farmerId')
        .populate('crop', 'name unit')
        .sort({ purchaseDate: -1 })
        .limit(5)
        .lean(),
      Payment.find()
        .populate('farmer', 'name farmerId')
        .sort({ paymentDate: -1 })
        .limit(5)
        .lean(),
    ]);

    const outstandingAgg = await Farmer.aggregate([
      {
        $group: {
          _id: null,
          totalPayablePaise: { $sum: '$payableBalancePaise' },
          totalAdvancePaise: { $sum: '$advanceBalancePaise' },
        },
      },
    ]);

    const totalPurchaseAmountPaise = purchaseAgg[0]?.totalPaise || 0;
    const totalSalesAmountPaise = saleAgg[0]?.totalPaise || 0;
    const totalExpensesPaise = expenseAgg[0]?.totalPaise || 0;
    const inventoryValuationPaise = Math.round(inventoryAgg[0]?.valuationPaise || 0);

    // Profit = Sales + Closing Inventory Valuation - Purchases - Expenses
    const estimatedProfitPaise =
      totalSalesAmountPaise + inventoryValuationPaise - totalPurchaseAmountPaise - totalExpensesPaise;

    res.status(200).json(
      new ApiResponse(200, {
        summary: {
          totalFarmers,
          totalPurchasesCount: purchaseAgg[0]?.count || 0,
          totalPurchaseAmountPaise,
          totalAdvancesPaise: advanceAgg[0]?.totalPaise || 0,
          totalPaymentsPaise: paymentAgg[0]?.totalPaise || 0,
          outstandingFarmerPayablePaise: outstandingAgg[0]?.totalPayablePaise || 0,
          totalStockAvailable: inventoryAgg[0]?.totalAvailable || 0,
          inventoryValuationPaise,
          totalSalesCount: saleAgg[0]?.count || 0,
          totalSalesAmountPaise,
          totalExpensesPaise,
          estimatedProfitPaise,
        },
        recentPurchases,
        recentPayments,
      })
    );
  } catch (e) {
    next(e);
  }
};

const downloadPurchasePdf = async (req, res, next) => {
  try {
    const purchase = await Purchase.findById(req.params.id)
      .populate('farmer')
      .populate('crop')
      .populate('season')
      .lean();
    if (!purchase) return next(new ApiError(404, 'Purchase not found'));

    const path = require('path');
    const fs = require('fs');
    const PDFDocument = require('pdfkit');
    const settings = (await BusinessSettings.findOne().lean()) || {};
    const doc = new PDFDocument({ margin: 40, size: 'A4' });
    const fontPath = path.join(__dirname, '../assets/fonts/NotoSansDevanagari.ttf');
    if (fs.existsSync(fontPath)) {
      doc.registerFont('Devanagari', fontPath);
      doc.font('Devanagari');
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=receipt-${purchase.purchaseNumber}.pdf`
    );
    doc.pipe(res);

    doc.fontSize(18).text(settings.businessName || 'Krishi Vyapar Trading Co.', { align: 'center' });
    doc.fontSize(10).text(settings.address || '', { align: 'center' });
    doc.moveDown();
    doc.fontSize(14).text(`Purchase Receipt: ${purchase.purchaseNumber}`, { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(10);
    doc.text(`Date: ${new Date(purchase.purchaseDate).toLocaleDateString('en-IN')}`);
    doc.text(`Farmer: ${purchase.farmer?.name} (${purchase.farmer?.farmerId}) | Mobile: ${purchase.farmer?.mobile}`);
    doc.text(`Crop: ${purchase.crop?.name} | Season: ${purchase.season?.name || '-'}`);
    doc.moveDown(0.5);
    doc.text(`Gross Weight: ${purchase.grossWeight} ${purchase.weightUnit}`);
    doc.text(`Tare Weight: ${purchase.tareWeight} ${purchase.weightUnit}`);
    doc.text(`Net Weight: ${purchase.netWeight} ${purchase.weightUnit}`);
    doc.text(`Quantity Deduction: ${purchase.quantityDeduction} ${purchase.weightUnit}`);
    doc.text(`Final Payable Qty: ${purchase.finalPayableQuantity} ${purchase.weightUnit}`);
    doc.moveDown(0.5);
    doc.text(`Reference Rate: INR ${(purchase.referenceRatePaise / 100).toFixed(2)}`);
    doc.text(`Rate Deduction: INR ${(purchase.rateDeductionPaise / 100).toFixed(2)}`);
    doc.text(`Final Rate: INR ${(purchase.finalRatePaise / 100).toFixed(2)}`);
    doc.moveDown(0.5);
    doc.fontSize(12).text(`Gross Amount: INR ${(purchase.grossAmountPaise / 100).toFixed(2)}`);
    doc.fontSize(10).text(`Advance Adjusted: INR ${(purchase.advanceAdjustedPaise / 100).toFixed(2)}`);
    doc.text(`Amount Paid: INR ${(purchase.amountPaidPaise / 100).toFixed(2)}`);
    doc.fontSize(12).text(`Remaining Payable: INR ${(purchase.remainingPayablePaise / 100).toFixed(2)}`);
    doc.end();
  } catch (e) {
    next(e);
  }
};

const exportPurchasesExcel = async (_req, res, next) => {
  try {
    const purchases = await Purchase.find()
      .populate('farmer', 'farmerId name mobile')
      .populate('crop', 'name unit')
      .sort({ purchaseDate: -1 })
      .lean();

    const ExcelJS = require('exceljs');
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Purchases');
    sheet.columns = [
      { header: 'Purchase No', key: 'purchaseNumber', width: 15 },
      { header: 'Date', key: 'date', width: 14 },
      { header: 'Farmer', key: 'farmer', width: 22 },
      { header: 'Crop', key: 'crop', width: 15 },
      { header: 'Final Qty', key: 'qty', width: 12 },
      { header: 'Final Rate (INR)', key: 'rate', width: 16 },
      { header: 'Gross Amount (INR)', key: 'gross', width: 18 },
      { header: 'Remaining (INR)', key: 'remaining', width: 16 },
    ];

    purchases.forEach((p) => {
      sheet.addRow({
        purchaseNumber: p.purchaseNumber,
        date: new Date(p.purchaseDate).toLocaleDateString('en-IN'),
        farmer: p.farmer?.name || '',
        crop: p.crop?.name || '',
        qty: p.finalPayableQuantity,
        rate: (p.finalRatePaise / 100).toFixed(2),
        gross: (p.grossAmountPaise / 100).toFixed(2),
        remaining: (p.remainingPayablePaise / 100).toFixed(2),
      });
    });

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader('Content-Disposition', 'attachment; filename=purchases-report.xlsx');
    await workbook.xlsx.write(res);
    res.end();
  } catch (e) {
    next(e);
  }
};

module.exports = {
  getDashboardSummary,
  downloadPurchasePdf,
  exportPurchasesExcel,
};

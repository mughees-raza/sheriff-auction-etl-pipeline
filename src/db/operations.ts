import { getDatabase } from "./connection";
import { sales, type NewSaleRecord } from "./schema";
import type { Sale } from "../schemas";

export async function saveSales(salesData: Sale[]): Promise<void> {
  const db = await getDatabase();

  const salesRecords: NewSaleRecord[] = salesData.map((sale) => ({
    sheriff: sale.sheriff,
    courtCase: sale.courtCase,
    salesDate: new Date(sale.salesDate),
    plaintiff: sale.plaintiff,
    defendant: sale.defendant,
    address: sale.address,
    description: sale.description,
    priors: sale.priors,
    attorney: sale.attorney,
    approxJudgment: sale.approxJudgment?.toString(),
    approxUpset: sale.approxUpset?.toString(),
    upsetAmount: sale.upsetAmount?.toString(),
    deed: sale.deed,
    deedAddress: sale.deedAddress,
    propertyNote: sale.propertyNote,
    parcel: sale.parcel,
    startingBid: sale.startingBid?.toString(),
    appraised: sale.appraised?.toString(),
    others: sale.others,
  }));

  try {
    await db.insert(sales).values(salesRecords);
  } catch (error) {
    console.error("Error saving sales to database:", error);
    throw error;
  }
}

export async function saveSalesBatch(
  countySales: { name: string; sales: Sale[] }[],
) {
  for (const county of countySales) {
    await saveSales(county.sales);
  }
}

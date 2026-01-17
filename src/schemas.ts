import z from "zod";

export const saleSchema = z.object({
  sheriff: z.string(),
  courtCase: z.string(),
  salesDate: z.string().describe("YYYY-MM-DDThh:mm:ss.sssZ"),
  plaintiff: z.string(),
  defendant: z.string(),
  address: z.string(),
  description: z.string().nullable(),
  priors: z.string().nullable(),
  attorney: z.string().nullable(),
  approxJudgment: z.number().nullable(),
  approxUpset: z.number().nullable(),
  upsetAmount: z.number().nullable(),
  deed: z.string().nullable(),
  deedAddress: z.string().nullable(),
  propertyNote: z.string().nullable(),
  parcel: z.string().nullable(),
  startingBid: z.number().nullable(),
  appraised: z.number().nullable(),
  others: z
    .array(z.string())
    .nullable()
    .describe("Other details which don't fit in other fields"),
});

export type Sale = z.infer<typeof saleSchema>;

import z from "zod";

export const saleSchema = z.object({
  sheriff: z.string(),
  courtCase: z.string(),
  salesDate: z
    .string()
    .describe("Convert to ISO date format YYYY-MM-DDThh:mm:ss.sssZ"),
  plaintiff: z.string(),
  defendant: z.string(),
  address: z.string(),
  parcel: z.string(),
  startingBid: z.number().nullable(),
  attorney: z.string().nullable(),
  appraised: z.number().nullable(),
});

export type Sale = z.infer<typeof saleSchema>;

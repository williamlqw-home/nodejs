import { z } from "zod";
import { MARKETPLACES, ORDER_STATUSES } from "@/lib/types";

export const emailSchema = z.string().trim().email().max(255).toLowerCase();

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password is too long");

export const signupSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  name: z.string().trim().min(1).max(120).optional().or(z.literal(""))
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(128)
});

export const marketplaceSchema = z.enum(MARKETPLACES);
export const orderStatusSchema = z.enum(ORDER_STATUSES);

export const productCostSchema = z.object({
  marketplace: marketplaceSchema,
  sku: z.string().trim().min(1).max(120),
  productName: z.string().trim().min(1).max(240),
  productCost: z.coerce.number().min(0),
  packagingCost: z.coerce.number().min(0),
  defaultShippingSubsidy: z.coerce.number().min(0),
  defaultAdsCost: z.coerce.number().min(0),
  active: z.coerce.boolean().default(true)
});

export const subscriptionVerifySchema = z.object({
  subscriptionID: z.string().trim().min(5).max(120),
  planCode: z.enum(["STARTER", "PRO", "BUSINESS"])
});

export const csvImportSchema = z.object({
  marketplace: marketplaceSchema,
  columnMap: z.record(z.string(), z.string()).optional()
});

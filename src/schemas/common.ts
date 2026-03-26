import { z } from "zod";

export const AsanaGidSchema = z
  .string()
  .trim()
  .regex(/^\d+$/, "must be a numeric Asana gid");

export const DateOnlySchema = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "must use YYYY-MM-DD format");

export const PositiveLimitSchema = z
  .number()
  .int("must be an integer")
  .min(1, "must be at least 1")
  .max(100, "must be at most 100");

import { z } from "zod";

// Farmer Signup & Profile Validation Schema (matches Next.js Farmer fields; optional gmail/whatsapp)
export const farmerProfileSchema = z.object({
  name: z.string().trim().min(2, "Farmer name must be at least 2 characters."),
  state: z.string().trim().min(1, "Please select a state."),
  district: z.string().trim().min(2, "Please select or enter a district."),
  block: z.string().trim().min(2, "Block / Tehsil is required."),
  village: z.string().trim().min(2, "Village name is required."),
  pincode: z
    .string()
    .trim()
    .regex(/^[1-9][0-9]{5}$/, "Please enter a valid 6-digit Indian PIN code (e.g. 141001)."),
  gmail: z
    .string()
    .trim()
    .refine(
      (val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      "Enter a valid Gmail / email address (e.g. name@gmail.com)."
    )
    .optional()
    .default(""),
  whatsapp: z
    .string()
    .trim()
    .refine(
      (val) => !val || /^[6-9][0-9]{9}$/.test(val),
      "Enter a valid 10-digit Indian WhatsApp mobile number."
    )
    .optional()
    .default(""),
});

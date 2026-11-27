import { z } from "zod";

// Farmer Signup & Profile Validation Schema
export const farmerProfileSchema = z.object({
  name: z.string().trim().min(2, "Farmer name must be at least 2 characters."),
  state: z.string().trim().min(1, "Please select a state."),
  district: z.string().trim().min(2, "Please select or enter a district."),
  block: z.string().trim().min(2, "Block / Tehsil is required."),
  village: z.string().trim().min(2, "Village name is required."),
  pincode: z
    .string()
    .trim()
    .regex(/^[1-9][0-9]{5}$/, "Enter a valid 6-digit Indian PIN code (e.g. 141001)."),
  gmail: z
    .string()
    .trim()
    .email("Enter a valid Gmail / email address (e.g. name@gmail.com)."),
  whatsapp: z
    .string()
    .trim()
    .regex(/^[6-9][0-9]{9}$/, "Enter a valid 10-digit Indian WhatsApp mobile number."),
});

// Smart Mandi Finder Input Validation Schema
export const smartMandiSchema = z.object({
  crop: z.string().trim().min(2, "Please enter a crop name (e.g. Wheat, Potato)."),
  district: z.string().trim().optional(),
  quantity: z.coerce
    .number({ invalid_type_error: "Quantity must be a number." })
    .positive("Quantity must be greater than 0 quintals."),
  cultivationCost: z.coerce
    .number({ invalid_type_error: "Cultivation cost must be a number." })
    .min(0, "Cultivation cost cannot be negative."),
  sellingExpenses: z.coerce
    .number({ invalid_type_error: "Selling expenses must be a number." })
    .min(0, "Selling expenses cannot be negative."),
  mileage: z.coerce
    .number({ invalid_type_error: "Mileage must be a number." })
    .positive("Vehicle mileage must be greater than 0 km/L."),
  dieselPrice: z.coerce
    .number({ invalid_type_error: "Diesel price must be a number." })
    .min(0, "Diesel price cannot be negative."),
});

// Track Crop Form Schema
export const trackCropSchema = z.object({
  crop: z.string().trim().min(2, "Enter a crop name (at least 2 letters)."),
  district: z.string().trim().min(1, "Please select a district."),
});

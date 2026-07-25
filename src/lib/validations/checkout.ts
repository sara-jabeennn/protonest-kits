import { z } from "zod";

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, "Full name is required").max(150),
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  phone: z.string().trim().min(7, "Enter a valid phone number").max(20),
  addressLine: z.string().trim().min(5, "Enter your street address").max(250),
  city: z.string().trim().min(2, "City is required").max(100),
  province: z.string().trim().min(2, "Province/region is required").max(100),
  postalCode: z.string().trim().max(20).optional().or(z.literal("")),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
  acceptTerms: z.literal(true, {
    error: "You must accept the terms and conditions",
  }),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

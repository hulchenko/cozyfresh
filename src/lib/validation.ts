import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().min(2, "Please enter your name."),
  email: z.string().email("Please enter a valid email."),
  phone: z
    .string()
    .trim()
    .refine(
      (val) => !val || /^\+?[0-9\s\-().]{7,}$/.test(val.replace(/\s+/g, "")),
      { message: "Please enter a valid phone number." }
    )
    .optional(),
  date: z
    .string()
    .optional()
    .refine((val) => !val || /^\d{4}-\d{2}-\d{2}$/.test(val), {
      message: "Please enter a valid date (YYYY-MM-DD).",
    }),
  time: z
    .string()
    .optional()
    .refine((val) => !val || /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(val), {
      message: "Please enter a valid time (HH:MM).",
    }),
  message: z.string().min(10, "Message should be at least 10 characters."),
});

export type ContactInput = z.infer<typeof contactSchema>;

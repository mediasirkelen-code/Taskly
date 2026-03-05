import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email("Ugyldig e-postadresse"),
  password: z.string().min(8, "Passordet må være minst 8 tegn"),
  full_name: z.string().min(2, "Navn må være minst 2 tegn"),
  phone: z.string().optional(),
  role: z.enum(["consumer", "business"], { message: "Velg en rolle" }),
});

export const loginSchema = z.object({
  email: z.string().email("Ugyldig e-postadresse"),
  password: z.string().min(1, "Passord er påkrevd"),
});

export const businessProfileSchema = z.object({
  company_name: z.string().min(2, "Firmanavn må være minst 2 tegn"),
  org_number: z.string().regex(/^\d{9}$/, "Organisasjonsnummer må være 9 siffer").optional().or(z.literal("")),
  description: z.string().max(1000, "Beskrivelse kan ikke være lengre enn 1000 tegn").optional(),
  city: z.string().min(1, "By er påkrevd"),
  postal_code: z.string().regex(/^\d{4}$/, "Postnummer må være 4 siffer"),
  address: z.string().optional(),
  category_ids: z.array(z.string()).min(1, "Velg minst én kategori"),
});

export const jobSchema = z.object({
  title: z.string().min(5, "Tittel må være minst 5 tegn").max(100, "Tittel kan ikke være lengre enn 100 tegn"),
  description: z.string().min(20, "Beskrivelse må være minst 20 tegn").max(2000, "Beskrivelse kan ikke være lengre enn 2000 tegn"),
  category_ids: z.array(z.string().uuid()).min(1, "Velg minst én kategori"),
  city: z.string().min(1, "By er påkrevd"),
  postal_code: z.string().regex(/^\d{4}$/, "Postnummer må være 4 siffer"),
  address: z.string().optional(),
  budget_min: z.coerce.number().min(0, "Budsjett kan ikke være negativt").optional(),
  budget_max: z.coerce.number().min(0, "Budsjett kan ikke være negativt").optional(),
  deadline: z.string().optional(),
});

export const jobPartSchema = z.object({
  category_id: z.string().uuid("Ugyldig kategori"),
  description: z.string().min(10, "Beskrivelse må være minst 10 tegn").max(2000, "Beskrivelse kan ikke være lengre enn 2000 tegn"),
  budget_min: z.coerce.number().min(0, "Budsjett kan ikke være negativt").optional(),
  budget_max: z.coerce.number().min(0, "Budsjett kan ikke være negativt").optional(),
});

export const multiPartJobSchema = z.object({
  title: z.string().min(5, "Tittel må være minst 5 tegn").max(100, "Tittel kan ikke være lengre enn 100 tegn"),
  description: z.string().min(20, "Beskrivelse må være minst 20 tegn").max(2000, "Beskrivelse kan ikke være lengre enn 2000 tegn"),
  city: z.string().min(1, "By er påkrevd"),
  postal_code: z.string().regex(/^\d{4}$/, "Postnummer må være 4 siffer"),
  address: z.string().optional(),
  deadline: z.string().optional(),
  parts: z.array(jobPartSchema).min(2, "En flerdelsjobb må ha minst 2 deler"),
});

export type JobPartInput = z.infer<typeof jobPartSchema>;
export type MultiPartJobInput = z.infer<typeof multiPartJobSchema>;

export const bidSchema = z.object({
  amount: z.coerce.number().min(1, "Beløp må være minst 1 kr"),
  description: z.string().min(10, "Beskrivelse må være minst 10 tegn").max(1000, "Beskrivelse kan ikke være lengre enn 1000 tegn"),
  estimated_days: z.coerce.number().min(1, "Estimert tid må være minst 1 dag").optional(),
});

export const wizardBidSchema = z.object({
  jobId: z.string().uuid("Ugyldig jobb-ID"),
  bids: z.array(z.object({
    jobPartId: z.string().uuid("Ugyldig deljobb-ID").optional(),
    amount: z.coerce.number().min(1, "Beløp må være minst 1 kr"),
    description: z.string().min(10, "Beskrivelse må være minst 10 tegn").max(1000, "Beskrivelse kan ikke være lengre enn 1000 tegn"),
    estimatedDays: z.coerce.number().min(1, "Estimert tid må være minst 1 dag").optional(),
  })).min(1, "Minst ett anbud er påkrevd"),
});

export type WizardBidInput = z.infer<typeof wizardBidSchema>;

export const reviewSchema = z.object({
  rating: z.coerce.number().min(1, "Rating må være mellom 1 og 5").max(5, "Rating må være mellom 1 og 5"),
  comment: z.string().max(1000, "Kommentar kan ikke være lengre enn 1000 tegn").optional(),
});

export const messageSchema = z.object({
  content: z.string().min(1, "Melding kan ikke være tom").max(2000, "Melding kan ikke være lengre enn 2000 tegn"),
});

export type MessageInput = z.infer<typeof messageSchema>;

export const profileUpdateSchema = z.object({
  full_name: z.string().min(2, "Navn må være minst 2 tegn").max(100, "Navn kan ikke være mer enn 100 tegn"),
  phone: z.string().optional().or(z.literal("")),
})

export const passwordUpdateSchema = z.object({
  password: z.string().min(8, "Passord må være minst 8 tegn"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passordene stemmer ikke overens",
  path: ["confirmPassword"],
})

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type BusinessProfileInput = z.infer<typeof businessProfileSchema>;
export type JobInput = z.infer<typeof jobSchema>;
export type BidInput = z.infer<typeof bidSchema>;
export type ReviewInput = z.infer<typeof reviewSchema>;
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
export type PasswordUpdateInput = z.infer<typeof passwordUpdateSchema>;

export const foundingMemberSchema = z.object({
  full_name: z.string().min(2, "Navn må være minst 2 tegn"),
  email: z.string().email("Ugyldig e-postadresse"),
  company_name: z.string().optional().or(z.literal("")),
  phone: z.string().optional().or(z.literal("")),
  city: z.string().optional().or(z.literal("")),
  trade_categories: z.array(z.string()).default([]),
  referral_source: z.string().optional().or(z.literal("")),
});

export type FoundingMemberInput = z.infer<typeof foundingMemberSchema>;

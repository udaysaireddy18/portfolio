import { z } from "zod";
export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(100, "Use 100 characters or fewer."),
  email: z.email("Enter a valid email address.").max(200),
  subject: z.string().trim().min(3, "Add a short subject.").max(150, "Use 150 characters or fewer."),
  message: z.string().trim().min(10, "Write at least 10 characters.").max(4000, "Use 4,000 characters or fewer."),
});
export type ContactInput = z.infer<typeof contactSchema>;
export const fieldErrors = (e: z.ZodError): Record<string, string> => { const o: Record<string, string> = {}; for (const i of e.issues) o[String(i.path[0])] ??= i.message; return o; };

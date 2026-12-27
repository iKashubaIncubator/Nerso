import { z } from 'zod';

export const signInInputSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(1).max(128),
});

export type SignInInputModel = z.infer<typeof signInInputSchema>;

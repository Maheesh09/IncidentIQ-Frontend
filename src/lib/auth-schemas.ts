import { z } from "zod";

export const MIN_PASSWORD_LENGTH = 12;

const email = z.string().trim().pipe(z.email("Enter a valid email address."));

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password."),
});

export const signupSchema = z.object({
  email,
  password: z
    .string()
    .min(MIN_PASSWORD_LENGTH, `Use at least ${MIN_PASSWORD_LENGTH} characters.`)
    .max(4096, "This password is too long."),
});

export const forgotPasswordSchema = z.object({ email });

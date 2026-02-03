import { z } from 'zod'

// Auth schemas
export const signUpSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
})

export const signInSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
})

export const resetPasswordSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
})

export const newPasswordSchema = z.object({
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
})

export const totpCodeSchema = z.object({
  code: z
    .string()
    .length(6, 'Code must be 6 digits')
    .regex(/^\d+$/, 'Code must contain only numbers'),
})

// Asset schemas
export const stockAssetSchema = z.object({
  type: z.literal('stock'),
  symbol: z.string().min(1, 'Stock symbol is required').max(10),
  quantity: z.number().positive('Quantity must be positive'),
  purchase_price: z.number().positive('Purchase price must be positive'),
})

export const cryptoAssetSchema = z.object({
  type: z.literal('crypto'),
  symbol: z.string().min(1, 'Crypto symbol is required').max(10),
  quantity: z.number().positive('Quantity must be positive'),
  purchase_price: z.number().positive('Purchase price must be positive'),
})

export const cashAssetSchema = z.object({
  type: z.literal('cash'),
  name: z.string().min(1, 'Account name is required').max(100),
  manual_value: z.number().min(0, 'Amount cannot be negative'),
  currency: z.string().default('USD'),
})

export const realEstateAssetSchema = z.object({
  type: z.literal('real_estate'),
  name: z.string().min(1, 'Property name is required').max(200),
  manual_value: z.number().positive('Property value must be positive'),
  purchase_price: z.number().optional(),
})

export const assetSchema = z.discriminatedUnion('type', [
  stockAssetSchema,
  cryptoAssetSchema,
  cashAssetSchema,
  realEstateAssetSchema,
])

// Form types
export type SignUpFormData = z.infer<typeof signUpSchema>
export type SignInFormData = z.infer<typeof signInSchema>
export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>
export type NewPasswordFormData = z.infer<typeof newPasswordSchema>
export type TOTPCodeFormData = z.infer<typeof totpCodeSchema>
export type AssetFormData = z.infer<typeof assetSchema>

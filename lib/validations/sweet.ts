import { z } from 'zod'

export const sweetSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name must be less than 100 characters'),
  category: z.string().min(1, 'Category is required').max(50, 'Category must be less than 50 characters'),
  price: z.number().positive('Price must be positive').max(999999.99, 'Price is too high'),
  quantity: z.number().int('Quantity must be an integer').min(0, 'Quantity cannot be negative'),
})

export const sweetUpdateSchema = sweetSchema.partial()

export const sweetSearchSchema = z.object({
  name: z.string().optional(),
  category: z.string().optional(),
  minPrice: z.number().positive().optional(),
  maxPrice: z.number().positive().optional(),
})

export type SweetInput = z.infer<typeof sweetSchema>
export type SweetUpdateInput = z.infer<typeof sweetUpdateSchema>
export type SweetSearchInput = z.infer<typeof sweetSearchSchema>


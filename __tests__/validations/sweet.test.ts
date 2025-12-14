/**
 * Test file for Sweet validation schemas
 */

import { sweetSchema, sweetUpdateSchema, sweetSearchSchema } from '@/lib/validations/sweet'

describe('Sweet Validation', () => {
  describe('sweetSchema', () => {
    it('should validate a valid sweet', () => {
      const validSweet = {
        name: 'Chocolate Bar',
        category: 'Candy',
        price: 5.99,
        quantity: 10,
      }

      const result = sweetSchema.safeParse(validSweet)
      expect(result.success).toBe(true)
    })

    it('should reject sweet with empty name', () => {
      const invalidSweet = {
        name: '',
        category: 'Candy',
        price: 5.99,
        quantity: 10,
      }

      const result = sweetSchema.safeParse(invalidSweet)
      expect(result.success).toBe(false)
    })

    it('should reject sweet with negative price', () => {
      const invalidSweet = {
        name: 'Chocolate Bar',
        category: 'Candy',
        price: -5.99,
        quantity: 10,
      }

      const result = sweetSchema.safeParse(invalidSweet)
      expect(result.success).toBe(false)
    })

    it('should reject sweet with negative quantity', () => {
      const invalidSweet = {
        name: 'Chocolate Bar',
        category: 'Candy',
        price: 5.99,
        quantity: -10,
      }

      const result = sweetSchema.safeParse(invalidSweet)
      expect(result.success).toBe(false)
    })

    it('should reject sweet with non-integer quantity', () => {
      const invalidSweet = {
        name: 'Chocolate Bar',
        category: 'Candy',
        price: 5.99,
        quantity: 10.5,
      }

      const result = sweetSchema.safeParse(invalidSweet)
      expect(result.success).toBe(false)
    })
  })

  describe('sweetUpdateSchema', () => {
    it('should validate partial sweet update', () => {
      const partialUpdate = {
        price: 6.99,
      }

      const result = sweetUpdateSchema.safeParse(partialUpdate)
      expect(result.success).toBe(true)
    })

    it('should validate empty update object', () => {
      const result = sweetUpdateSchema.safeParse({})
      expect(result.success).toBe(true)
    })
  })

  describe('sweetSearchSchema', () => {
    it('should validate search with name only', () => {
      const search = {
        name: 'chocolate',
      }

      const result = sweetSearchSchema.safeParse(search)
      expect(result.success).toBe(true)
    })

    it('should validate search with price range', () => {
      const search = {
        minPrice: 5.0,
        maxPrice: 10.0,
      }

      const result = sweetSearchSchema.safeParse(search)
      expect(result.success).toBe(true)
    })

    it('should validate empty search object', () => {
      const result = sweetSearchSchema.safeParse({})
      expect(result.success).toBe(true)
    })
  })
})


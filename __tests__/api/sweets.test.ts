/**
 * Test file for Sweets API endpoints
 * Following TDD principles - tests should be written before implementation
 */

import { NextRequest } from 'next/server'
import { GET, POST } from '@/app/api/sweets/route'

// Mock Supabase
jest.mock('@/lib/supabase/client', () => ({
  createSupabaseServer: jest.fn(() => ({
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        order: jest.fn(() => ({
          ilike: jest.fn(() => ({
            eq: jest.fn(() => ({
              gte: jest.fn(() => ({
                lte: jest.fn(() => Promise.resolve({ data: [], error: null })),
              })),
            })),
          })),
        })),
      })),
      insert: jest.fn(() => ({
        select: jest.fn(() => ({
          single: jest.fn(() => Promise.resolve({ data: null, error: null })),
        })),
      })),
    })),
  })),
}))

jest.mock('@/lib/utils/auth', () => ({
  verifyAuth: jest.fn(() => Promise.resolve({ userId: 'test-user-id', email: 'test@example.com' })),
}))

describe('Sweets API', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('GET /api/sweets', () => {
    it('should return a list of sweets', async () => {
      const request = new NextRequest('http://localhost:3000/api/sweets')
      const response = await GET(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data).toHaveProperty('sweets')
      expect(Array.isArray(data.sweets)).toBe(true)
    })

    it('should filter sweets by name when query param is provided', async () => {
      const request = new NextRequest('http://localhost:3000/api/sweets?name=chocolate')
      const response = await GET(request)

      expect(response.status).toBe(200)
    })

    it('should filter sweets by category when query param is provided', async () => {
      const request = new NextRequest('http://localhost:3000/api/sweets?category=candy')
      const response = await GET(request)

      expect(response.status).toBe(200)
    })
  })

  describe('POST /api/sweets', () => {
    it('should create a new sweet when authenticated', async () => {
      const sweetData = {
        name: 'Test Sweet',
        category: 'Candy',
        price: 5.99,
        quantity: 10,
      }

      const request = new NextRequest('http://localhost:3000/api/sweets', {
        method: 'POST',
        body: JSON.stringify(sweetData),
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer test-token',
        },
      })

      const response = await POST(request)

      expect(response.status).toBe(201)
    })

    it('should return 401 when not authenticated', async () => {
      jest.spyOn(require('@/lib/utils/auth'), 'verifyAuth').mockResolvedValueOnce(null)

      const request = new NextRequest('http://localhost:3000/api/sweets', {
        method: 'POST',
        body: JSON.stringify({
          name: 'Test Sweet',
          category: 'Candy',
          price: 5.99,
          quantity: 10,
        }),
        headers: {
          'Content-Type': 'application/json',
        },
      })

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(401)
      expect(data.error).toBe('Unauthorized')
    })

    it('should return 400 when validation fails', async () => {
      const request = new NextRequest('http://localhost:3000/api/sweets', {
        method: 'POST',
        body: JSON.stringify({
          name: '', // Invalid: empty name
          category: 'Candy',
          price: -5, // Invalid: negative price
          quantity: 10,
        }),
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer test-token',
        },
      })

      const response = await POST(request)

      expect(response.status).toBe(400)
    })
  })
})


export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      sweets: {
        Row: {
          id: string
          name: string
          category: string
          price: number
          quantity: number
          created_at: string
          updated_at: string
          created_by: string | null
        }
        Insert: {
          id?: string
          name: string
          category: string
          price: number
          quantity: number
          created_at?: string
          updated_at?: string
          created_by?: string | null
        }
        Update: {
          id?: string
          name?: string
          category?: string
          price?: number
          quantity?: number
          created_at?: string
          updated_at?: string
          created_by?: string | null
        }
      }
      user_roles: {
        Row: {
          id: string
          user_id: string
          role: 'admin' | 'user'
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          role: 'admin' | 'user'
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          role?: 'admin' | 'user'
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      user_role: 'admin' | 'user'
    }
  }
}

export type Sweet = Database['public']['Tables']['sweets']['Row']
export type SweetInsert = Database['public']['Tables']['sweets']['Insert']
export type SweetUpdate = Database['public']['Tables']['sweets']['Update']
export type UserRole = Database['public']['Tables']['user_roles']['Row']


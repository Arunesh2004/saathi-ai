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
      users: {
        Row: {
          id: string
          created_at: string
          email: string | null
          full_name: string | null
          role: 'citizen' | 'admin'
        }
        Insert: {
          id: string
          created_at?: string
          email?: string | null
          full_name?: string | null
          role?: 'citizen' | 'admin'
        }
        Update: {
          id?: string
          created_at?: string
          email?: string | null
          full_name?: string | null
          role?: 'citizen' | 'admin'
        }
        Relationships: []
      }
      // Placeholder for other tables (schemes, jobs, applications, etc.)
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

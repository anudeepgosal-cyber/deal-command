// ═══════════════════════════════════════
// DEAL COMMAND — Database Types
// Aligned with schema.sql (20 tables)
// ═══════════════════════════════════════

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

// Helper type for table row definitions
type BaseRow = {
  id: string
  user_id: string
  created_at: string
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string | null
          email: string | null
          company: string | null
          title: string | null
          phone: string | null
          avatar_url: string | null
          settings: Json | null
          created_at: string
          updated_at: string
        }
        Insert: Partial<Database['public']['Tables']['profiles']['Row']> & { id: string }
        Update: Partial<Database['public']['Tables']['profiles']['Row']>
      }
      contacts: {
        Row: BaseRow & {
          first_name: string
          last_name: string | null
          company: string | null
          title: string | null
          phone: string | null
          email: string | null
          linkedin_url: string | null
          contact_type: string
          tags: string[] | null
          notes: string | null
          last_contact_date: string | null
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['contacts']['Row'], 'id' | 'created_at' | 'updated_at'> & { id?: string; created_at?: string; updated_at?: string }
        Update: Partial<Database['public']['Tables']['contacts']['Insert']>
      }
      properties: {
        Row: BaseRow & {
          name: string
          address: string | null
          city: string | null
          state: string | null
          zip: string | null
          borough: string | null
          latitude: number | null
          longitude: number | null
          keys: number | null
          rooms: number | null
          floors: number | null
          year_built: number | null
          year_renovated: number | null
          brand: string | null
          franchise_flag: string | null
          management_company: string | null
          owner_id: string | null
          property_type: string
          star_rating: number | null
          str_chain_scale: string | null
          trailing_revenue: number | null
          trailing_noi: number | null
          trailing_revpar: number | null
          trailing_occ: number | null
          trailing_adr: number | null
          notes: string | null
          tags: string[] | null
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['properties']['Row'], 'id' | 'created_at' | 'updated_at'> & { id?: string; created_at?: string; updated_at?: string }
        Update: Partial<Database['public']['Tables']['properties']['Insert']>
      }
      deals: {
        Row: BaseRow & {
          name: string
          property_id: string | null
          deal_type: string
          status: string
          stage_name: string
          stage_order: number
          stage_color: string
          probability: number
          asking_price: number | null
          sale_price: number | null
          fee_type: string
          fee_value: number | null
          split_percent: number | null
          gross_gci: number | null
          net_gci: number | null
          seller_id: string | null
          buyer_id: string | null
          attorney_id: string | null
          lender_id: string | null
          engagement_date: string | null
          marketing_date: string | null
          offer_date: string | null
          contract_date: string | null
          est_close_date: string | null
          actual_close_date: string | null
          notes: string | null
          tags: string[] | null
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['deals']['Row'], 'id' | 'created_at' | 'updated_at' | 'gross_gci' | 'net_gci'> & { id?: string; created_at?: string; updated_at?: string; gross_gci?: number | null; net_gci?: number | null }
        Update: Partial<Database['public']['Tables']['deals']['Insert']>
      }
      brain_dumps: {
        Row: {
          id: string
          user_id: string
          content: string
          category: string
          sent_to_tasks: boolean
          task_id: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['brain_dumps']['Row'], 'id' | 'created_at'> & { id?: string; created_at?: string }
        Update: Partial<Database['public']['Tables']['brain_dumps']['Insert']>
      }
      tasks: {
        Row: BaseRow & {
          title: string
          description: string | null
          category: string
          priority: string
          is_completed: boolean
          is_dormant: boolean
          dormant_until: string | null
          estimated_minutes: number | null
          due_date: string | null
          completed_at: string | null
          deal_id: string | null
          contact_id: string | null
          property_id: string | null
          brain_dump_id: string | null
          sort_order: number
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['tasks']['Row'], 'id' | 'created_at' | 'updated_at'> & { id?: string; created_at?: string; updated_at?: string }
        Update: Partial<Database['public']['Tables']['tasks']['Insert']>
      }
      canvass_theses: {
        Row: BaseRow & {
          name: string
          description: string | null
          target_brand: string | null
          target_market: string | null
          target_key_min: number | null
          target_key_max: number | null
          target_price_min: number | null
          target_price_max: number | null
          status: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['canvass_theses']['Row'], 'id' | 'created_at' | 'updated_at'> & { id?: string; created_at?: string; updated_at?: string }
        Update: Partial<Database['public']['Tables']['canvass_theses']['Insert']>
      }
      canvass_calls: {
        Row: BaseRow & {
          thesis_id: string
          property_id: string | null
          contact_id: string | null
          status: string
          outcome: string | null
          notes: string | null
          action_items: string | null
          last_contact_date: string | null
          next_followup_date: string | null
          call_count: number
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['canvass_calls']['Row'], 'id' | 'created_at' | 'updated_at'> & { id?: string; created_at?: string; updated_at?: string }
        Update: Partial<Database['public']['Tables']['canvass_calls']['Insert']>
      }
      expenses: {
        Row: {
          id: string
          user_id: string
          date: string
          description: string
          amount: number
          category: string
          vendor: string | null
          is_deductible: boolean
          receipt_url: string | null
          deal_id: string | null
          notes: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['expenses']['Row'], 'id' | 'created_at'> & { id?: string; created_at?: string }
        Update: Partial<Database['public']['Tables']['expenses']['Insert']>
      }
      tax_payments: {
        Row: {
          id: string
          user_id: string
          quarter: string
          year: number
          amount: number
          payment_date: string | null
          confirmation: string | null
          notes: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['tax_payments']['Row'], 'id' | 'created_at'> & { id?: string; created_at?: string }
        Update: Partial<Database['public']['Tables']['tax_payments']['Insert']>
      }
      deliverables: {
        Row: BaseRow & {
          deal_id: string
          doc_type: string
          status: string
          sent_to: string | null
          sent_date: string | null
          signed_date: string | null
          file_url: string | null
          notes: string | null
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['deliverables']['Row'], 'id' | 'created_at' | 'updated_at'> & { id?: string; created_at?: string; updated_at?: string }
        Update: Partial<Database['public']['Tables']['deliverables']['Insert']>
      }
      activity_log: {
        Row: {
          id: string
          user_id: string
          action: string
          entity_type: string | null
          entity_id: string | null
          description: string | null
          metadata: Json | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['activity_log']['Row'], 'id' | 'created_at'> & { id?: string; created_at?: string }
        Update: Partial<Database['public']['Tables']['activity_log']['Insert']>
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
  }
}

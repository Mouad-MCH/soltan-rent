export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      categories: {
        Row: {
          id: number
          name_ar: string
          name_fr: string
          slug: string
          sort: number
        }
        ComputedFields: never
        Insert: {
          id?: never
          name_ar: string
          name_fr: string
          slug: string
          sort?: number
        }
        Update: {
          id?: never
          name_ar?: string
          name_fr?: string
          slug?: string
          sort?: number
        }
        Relationships: []
      }
      order_items: {
        Row: {
          id: string
          order_id: string
          outfit_id: string | null
          pack_id: string | null
          piece_id: string | null
          requested_size: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          order_id: string
          outfit_id?: string | null
          pack_id?: string | null
          piece_id?: string | null
          requested_size?: string | null
        }
        Update: {
          id?: string
          order_id?: string
          outfit_id?: string | null
          pack_id?: string | null
          piece_id?: string | null
          requested_size?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_outfit_id_fkey"
            columns: ["outfit_id"]
            isOneToOne: false
            referencedRelation: "outfits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_pack_id_fkey"
            columns: ["pack_id"]
            isOneToOne: false
            referencedRelation: "packs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_piece_id_fkey"
            columns: ["piece_id"]
            isOneToOne: false
            referencedRelation: "pieces"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          admin_note: string | null
          created_at: string
          customer_name: string
          deposit: number | null
          id: string
          note: string | null
          number: number
          phone: string
          pickup_date: string
          price: number | null
          return_date: string
          status: Database["public"]["Enums"]["order_status"]
          updated_at: string
          wedding_date: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          created_at?: string
          customer_name: string
          deposit?: number | null
          id?: string
          note?: string | null
          number?: never
          phone: string
          pickup_date: string
          price?: number | null
          return_date: string
          status?: Database["public"]["Enums"]["order_status"]
          updated_at?: string
          wedding_date: string
        }
        Update: {
          admin_note?: string | null
          created_at?: string
          customer_name?: string
          deposit?: number | null
          id?: string
          note?: string | null
          number?: never
          phone?: string
          pickup_date?: string
          price?: number | null
          return_date?: string
          status?: Database["public"]["Enums"]["order_status"]
          updated_at?: string
          wedding_date?: string
        }
        Relationships: []
      }
      outfit_photos: {
        Row: {
          alt_ar: string | null
          alt_fr: string | null
          id: string
          outfit_id: string
          path: string
          sort: number
        }
        ComputedFields: never
        Insert: {
          alt_ar?: string | null
          alt_fr?: string | null
          id?: string
          outfit_id: string
          path: string
          sort?: number
        }
        Update: {
          alt_ar?: string | null
          alt_fr?: string | null
          id?: string
          outfit_id?: string
          path?: string
          sort?: number
        }
        Relationships: [
          {
            foreignKeyName: "outfit_photos_outfit_id_fkey"
            columns: ["outfit_id"]
            isOneToOne: false
            referencedRelation: "outfits"
            referencedColumns: ["id"]
          },
        ]
      }
      outfits: {
        Row: {
          category_id: number
          created_at: string
          deposit: number | null
          description_ar: string | null
          description_fr: string | null
          id: string
          includes_ar: string[]
          includes_fr: string[]
          name_ar: string
          name_fr: string
          price_from: number | null
          published: boolean
          show_price: boolean
          slug: string
          sort: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category_id: number
          created_at?: string
          deposit?: number | null
          description_ar?: string | null
          description_fr?: string | null
          id?: string
          includes_ar?: string[]
          includes_fr?: string[]
          name_ar: string
          name_fr: string
          price_from?: number | null
          published?: boolean
          show_price?: boolean
          slug: string
          sort?: number
          updated_at?: string
        }
        Update: {
          category_id?: number
          created_at?: string
          deposit?: number | null
          description_ar?: string | null
          description_fr?: string | null
          id?: string
          includes_ar?: string[]
          includes_fr?: string[]
          name_ar?: string
          name_fr?: string
          price_from?: number | null
          published?: boolean
          show_price?: boolean
          slug?: string
          sort?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "outfits_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      pack_outfits: {
        Row: {
          outfit_id: string
          pack_id: string
        }
        ComputedFields: never
        Insert: {
          outfit_id: string
          pack_id: string
        }
        Update: {
          outfit_id?: string
          pack_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pack_outfits_outfit_id_fkey"
            columns: ["outfit_id"]
            isOneToOne: false
            referencedRelation: "outfits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pack_outfits_pack_id_fkey"
            columns: ["pack_id"]
            isOneToOne: false
            referencedRelation: "packs"
            referencedColumns: ["id"]
          },
        ]
      }
      packs: {
        Row: {
          created_at: string
          deposit: number | null
          description_ar: string | null
          description_fr: string | null
          featured: boolean
          id: string
          name_ar: string
          name_fr: string
          price: number | null
          published: boolean
          slug: string
          sort: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deposit?: number | null
          description_ar?: string | null
          description_fr?: string | null
          featured?: boolean
          id?: string
          name_ar: string
          name_fr: string
          price?: number | null
          published?: boolean
          slug: string
          sort?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          deposit?: number | null
          description_ar?: string | null
          description_fr?: string | null
          featured?: boolean
          id?: string
          name_ar?: string
          name_fr?: string
          price?: number | null
          published?: boolean
          slug?: string
          sort?: number
          updated_at?: string
        }
        Relationships: []
      }
      pieces: {
        Row: {
          active: boolean
          created_at: string
          id: string
          label: string | null
          outfit_id: string
          size: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          id?: string
          label?: string | null
          outfit_id: string
          size: string
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          label?: string | null
          outfit_id?: string
          size?: string
        }
        Relationships: [
          {
            foreignKeyName: "pieces_outfit_id_fkey"
            columns: ["outfit_id"]
            isOneToOne: false
            referencedRelation: "outfits"
            referencedColumns: ["id"]
          },
        ]
      }
      settings: {
        Row: {
          address: string | null
          days_after: number
          days_before: number
          hours_ar: string | null
          hours_fr: string | null
          id: number
          instagram: string | null
          maps_url: string | null
          phone_primary: string | null
          phone_secondary: string | null
          shop_name: string
          updated_at: string
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          days_after?: number
          days_before?: number
          hours_ar?: string | null
          hours_fr?: string | null
          id?: number
          instagram?: string | null
          maps_url?: string | null
          phone_primary?: string | null
          phone_secondary?: string | null
          shop_name?: string
          updated_at?: string
          whatsapp?: string | null
        }
        Update: {
          address?: string | null
          days_after?: number
          days_before?: number
          hours_ar?: string | null
          hours_fr?: string | null
          id?: number
          instagram?: string | null
          maps_url?: string | null
          phone_primary?: string | null
          phone_secondary?: string | null
          shop_name?: string
          updated_at?: string
          whatsapp?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      outfit_availability: {
        Args: { p_outfit_id: string; p_wedding_date: string }
        Returns: {
          available: boolean
          size: string
        }[]
      }
      submit_booking: {
        Args: {
          p_customer_name: string
          p_note?: string
          p_outfit_id?: string
          p_pack_id?: string
          p_phone: string
          p_requested_size?: string
          p_wedding_date: string
        }
        Returns: number
      }
    }
    Enums: {
      order_status: "new" | "confirmed" | "out" | "returned" | "cancelled"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      order_status: ["new", "confirmed", "out", "returned", "cancelled"],
    },
  },
} as const

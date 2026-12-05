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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      advance_payment_void_history: {
        Row: {
          allocations: NonNullable<Json>
          amount: number
          id: string
          payment_id: string
          reason: string
          shop_id: string
          voided_at: string
          voided_by: string
        }
        ComputedFields: never
        Insert: {
          allocations?: NonNullable<Json>
          amount: number
          id?: string
          payment_id: string
          reason: string
          shop_id: string
          voided_at?: string
          voided_by: string
        }
        Update: {
          allocations?: NonNullable<Json>
          amount?: number
          id?: string
          payment_id?: string
          reason?: string
          shop_id?: string
          voided_at?: string
          voided_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "advance_payment_void_history_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "advance_payment_void_history_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          actor_email: string | null
          actor_id: string | null
          actor_name: string | null
          changed_fields: NonNullable<Json>
          entity_id: string | null
          entity_label: string | null
          entity_type: string
          event_at: string
          id: string
          new_data: Json | null
          old_data: Json | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_email?: string | null
          actor_id?: string | null
          actor_name?: string | null
          changed_fields?: NonNullable<Json>
          entity_id?: string | null
          entity_label?: string | null
          entity_type: string
          event_at?: string
          id?: string
          new_data?: Json | null
          old_data?: Json | null
        }
        Update: {
          action?: string
          actor_email?: string | null
          actor_id?: string | null
          actor_name?: string | null
          changed_fields?: NonNullable<Json>
          entity_id?: string | null
          entity_label?: string | null
          entity_type?: string
          event_at?: string
          id?: string
          new_data?: Json | null
          old_data?: Json | null
        }
        Relationships: []
      }
      bill_amount_edit_history: {
        Row: {
          bill_id: string | null
          edited_at: string
          edited_by: string
          id: string
          new_amount: number
          old_amount: number
        }
        ComputedFields: never
        Insert: {
          bill_id?: string | null
          edited_at?: string
          edited_by: string
          id?: string
          new_amount: number
          old_amount: number
        }
        Update: {
          bill_id?: string | null
          edited_at?: string
          edited_by?: string
          id?: string
          new_amount?: number
          old_amount?: number
        }
        Relationships: [
          {
            foreignKeyName: "bill_amount_edit_history_bill_id_fkey"
            columns: ["bill_id"]
            isOneToOne: false
            referencedRelation: "bills"
            referencedColumns: ["id"]
          },
        ]
      }
      bills: {
        Row: {
          amount: number
          balance: number | null
          bill_date: string
          bill_number: string
          created_at: string
          created_by: string | null
          id: string
          is_returned: boolean
          notes: string | null
          paid_amount: number
          return_category: string | null
          return_reason: string | null
          returned_at: string | null
          returned_by: string | null
          shop_id: string
          status: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          balance?: never
          bill_date?: string
          bill_number?: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_returned?: boolean
          notes?: string | null
          paid_amount?: number
          return_category?: string | null
          return_reason?: string | null
          returned_at?: string | null
          returned_by?: string | null
          shop_id: string
          status?: never
        }
        Update: {
          amount?: number
          balance?: never
          bill_date?: string
          bill_number?: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_returned?: boolean
          notes?: string | null
          paid_amount?: number
          return_category?: string | null
          return_reason?: string | null
          returned_at?: string | null
          returned_by?: string | null
          shop_id?: string
          status?: never
        }
        Relationships: [
          {
            foreignKeyName: "bills_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_order_bills: {
        Row: {
          bill_date: string
          bill_id: string
          created_at: string
          created_by: string
          id: string
          visit_date: string
        }
        ComputedFields: never
        Insert: {
          bill_date: string
          bill_id: string
          created_at?: string
          created_by?: string
          id?: string
          visit_date: string
        }
        Update: {
          bill_date?: string
          bill_id?: string
          created_at?: string
          created_by?: string
          id?: string
          visit_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_order_bills_bill_id_fkey"
            columns: ["bill_id"]
            isOneToOne: true
            referencedRelation: "bills"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_allocation_transfer_history: {
        Row: {
          amount: number
          id: string
          payment_id: string | null
          reason: string | null
          source_bill_id: string | null
          target_bill_id: string | null
          transferred_at: string
          transferred_by: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          id?: string
          payment_id?: string | null
          reason?: string | null
          source_bill_id?: string | null
          target_bill_id?: string | null
          transferred_at?: string
          transferred_by: string
        }
        Update: {
          amount?: number
          id?: string
          payment_id?: string | null
          reason?: string | null
          source_bill_id?: string | null
          target_bill_id?: string | null
          transferred_at?: string
          transferred_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_allocation_transfer_history_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_allocation_transfer_history_source_bill_id_fkey"
            columns: ["source_bill_id"]
            isOneToOne: false
            referencedRelation: "bills"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_allocation_transfer_history_target_bill_id_fkey"
            columns: ["target_bill_id"]
            isOneToOne: false
            referencedRelation: "bills"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_allocations: {
        Row: {
          allocated_by: string | null
          amount: number
          bill_id: string
          created_at: string
          id: string
          payment_id: string
        }
        ComputedFields: never
        Insert: {
          allocated_by?: string | null
          amount: number
          bill_id: string
          created_at?: string
          id?: string
          payment_id: string
        }
        Update: {
          allocated_by?: string | null
          amount?: number
          bill_id?: string
          created_at?: string
          id?: string
          payment_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_allocations_bill_id_fkey"
            columns: ["bill_id"]
            isOneToOne: false
            referencedRelation: "bills"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_allocations_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_corrections: {
        Row: {
          created_at: string
          id: string
          new_amount: number | null
          new_mode: Database["public"]["Enums"]["payment_mode"] | null
          payment_id: string
          reason: string
          requested_by: string
          requested_by_name: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["correction_status"]
          void_payment: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          new_amount?: number | null
          new_mode?: Database["public"]["Enums"]["payment_mode"] | null
          payment_id: string
          reason: string
          requested_by?: string
          requested_by_name?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["correction_status"]
          void_payment?: boolean
        }
        Update: {
          created_at?: string
          id?: string
          new_amount?: number | null
          new_mode?: Database["public"]["Enums"]["payment_mode"] | null
          payment_id?: string
          reason?: string
          requested_by?: string
          requested_by_name?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["correction_status"]
          void_payment?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "payment_corrections_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_date_edit_history: {
        Row: {
          edited_at: string
          edited_by: string
          id: string
          new_paid_at: string
          old_paid_at: string
          payment_id: string | null
        }
        ComputedFields: never
        Insert: {
          edited_at?: string
          edited_by: string
          id?: string
          new_paid_at: string
          old_paid_at: string
          payment_id?: string | null
        }
        Update: {
          edited_at?: string
          edited_by?: string
          id?: string
          new_paid_at?: string
          old_paid_at?: string
          payment_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payment_date_edit_history_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_mode_edit_history: {
        Row: {
          edited_at: string
          edited_by: string
          id: string
          new_mode: Database["public"]["Enums"]["payment_mode"]
          old_mode: Database["public"]["Enums"]["payment_mode"]
          payment_id: string
        }
        ComputedFields: never
        Insert: {
          edited_at?: string
          edited_by: string
          id?: string
          new_mode: Database["public"]["Enums"]["payment_mode"]
          old_mode: Database["public"]["Enums"]["payment_mode"]
          payment_id: string
        }
        Update: {
          edited_at?: string
          edited_by?: string
          id?: string
          new_mode?: Database["public"]["Enums"]["payment_mode"]
          old_mode?: Database["public"]["Enums"]["payment_mode"]
          payment_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_mode_edit_history_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          bill_id: string | null
          created_at: string
          employee_id: string
          employee_name: string
          employee_role: string
          id: string
          is_void: boolean
          mode: Database["public"]["Enums"]["payment_mode"]
          paid_at: string
          reference: string | null
          remarks: string | null
          shop_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          bill_id?: string | null
          created_at?: string
          employee_id?: string
          employee_name?: string
          employee_role?: string
          id?: string
          is_void?: boolean
          mode: Database["public"]["Enums"]["payment_mode"]
          paid_at?: string
          reference?: string | null
          remarks?: string | null
          shop_id: string
        }
        Update: {
          amount?: number
          bill_id?: string | null
          created_at?: string
          employee_id?: string
          employee_name?: string
          employee_role?: string
          id?: string
          is_void?: boolean
          mode?: Database["public"]["Enums"]["payment_mode"]
          paid_at?: string
          reference?: string | null
          remarks?: string | null
          shop_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_bill_id_fkey"
            columns: ["bill_id"]
            isOneToOne: false
            referencedRelation: "bills"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string
          id: string
          phone: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name?: string
          id: string
          phone?: string | null
        }
        Update: {
          created_at?: string
          full_name?: string
          id?: string
          phone?: string | null
        }
        Relationships: []
      }
      shops: {
        Row: {
          address: string | null
          area: string | null
          contact_name: string | null
          contact_person: string | null
          created_at: string
          id: string
          incharge: string | null
          mobile_number: string | null
          name: string
          phone: string | null
          shop_name: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          area?: string | null
          contact_name?: string | null
          contact_person?: string | null
          created_at?: string
          id?: string
          incharge?: string | null
          mobile_number?: string | null
          name: string
          phone?: string | null
          shop_name?: string | null
        }
        Update: {
          address?: string | null
          area?: string | null
          contact_name?: string | null
          contact_person?: string | null
          created_at?: string
          id?: string
          incharge?: string | null
          mobile_number?: string | null
          name?: string
          phone?: string | null
          shop_name?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      driver_create_bill: {
        Args: {
          _amount: number
          _bill_date: string
          _notes?: string
          _shop_id: string
        }
        Returns: string
      }
      driver_create_shop: {
        Args: {
          _address?: string
          _contact_name?: string
          _name: string
          _phone?: string
        }
        Returns: string
      }
      driver_update_bill_amount: {
        Args: { _bill_id: string; _new_amount: number }
        Returns: undefined
      }
      driver_update_shop_contact: {
        Args: {
          _address: string
          _contact_name: string
          _name: string
          _phone: string
          _shop_id: string
        }
        Returns: undefined
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      import_shops: { Args: { _rows: Json }; Returns: Json }
      is_staff: { Args: { _user_id: string }; Returns: boolean }
      owner_delete_advance_payment: {
        Args: { _payment_id: string; _reason?: string }
        Returns: undefined
      }
      owner_delete_bill_with_payments: {
        Args: { _bill_id: string }
        Returns: undefined
      }
      owner_exists: { Args: Record<PropertyKey, never>; Returns: boolean }
      owner_return_bill: {
        Args: { _bill_id: string; _category: string; _reason: string }
        Returns: undefined
      }
      owner_transfer_bill_payment: {
        Args: {
          _amount: number
          _payment_id: string
          _reason?: string
          _source_bill_id: string
          _target_bill_id: string
        }
        Returns: undefined
      }
      owner_update_payment_date: {
        Args: { _paid_at: string; _payment_id: string }
        Returns: undefined
      }
      owner_update_payment_mode: {
        Args: {
          _new_mode: Database["public"]["Enums"]["payment_mode"]
          _payment_id: string
        }
        Returns: undefined
      }
      recalc_bill: { Args: { _bill_id: string }; Returns: undefined }
    }
    Enums: {
      app_role: "owner" | "driver" | "salesman"
      correction_status: "pending" | "approved" | "rejected"
      payment_mode: "cash" | "upi" | "bank_transfer" | "cheque"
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
      app_role: ["owner", "driver", "salesman"],
      correction_status: ["pending", "approved", "rejected"],
      payment_mode: ["cash", "upi", "bank_transfer", "cheque"],
    },
  },
} as const

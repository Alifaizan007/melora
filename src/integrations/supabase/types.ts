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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      artist_assignments: {
        Row: {
          artist_name: string
          booking_id: string
          created_at: string
          id: string
          is_primary: boolean
          notes: string | null
          notified_customer_at: string | null
        }
        Insert: {
          artist_name?: string
          booking_id: string
          created_at?: string
          id?: string
          is_primary?: boolean
          notes?: string | null
          notified_customer_at?: string | null
        }
        Update: {
          artist_name?: string
          booking_id?: string
          created_at?: string
          id?: string
          is_primary?: boolean
          notes?: string | null
          notified_customer_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "artist_assignments_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "booking_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          actor_label: string | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          new_value: Json | null
          old_value: Json | null
          reason: string | null
        }
        Insert: {
          action: string
          actor_id?: string | null
          actor_label?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          new_value?: Json | null
          old_value?: Json | null
          reason?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          actor_label?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          new_value?: Json | null
          old_value?: Json | null
          reason?: string | null
        }
        Relationships: []
      }
      availability_blocks: {
        Row: {
          block_date: string
          created_at: string
          created_by: string | null
          end_time: string | null
          id: string
          reason: string | null
          start_time: string | null
        }
        Insert: {
          block_date: string
          created_at?: string
          created_by?: string | null
          end_time?: string | null
          id?: string
          reason?: string | null
          start_time?: string | null
        }
        Update: {
          block_date?: string
          created_at?: string
          created_by?: string | null
          end_time?: string | null
          id?: string
          reason?: string | null
          start_time?: string | null
        }
        Relationships: []
      }
      booking_requests: {
        Row: {
          admin_notes: string | null
          city: string
          client_id: string | null
          consent_privacy: boolean
          consent_updates: boolean
          contact_email: string | null
          contact_full_name: string
          contact_instagram: string | null
          contact_phone: string
          created_at: string
          customer_visible_notes: string | null
          declined_reason: string | null
          event_date: string
          event_start_time: string | null
          event_type: string
          hold_expires_at: string | null
          id: string
          is_outstation: boolean
          location_type: Database["public"]["Enums"]["location_type"]
          look_notes: string | null
          outfit_palette: string | null
          party_size: number
          preferred_contact: Database["public"]["Enums"]["contact_method"]
          public_ref: string
          ready_by_time: string | null
          reference_paths: string[]
          source: string | null
          special_requirements: string | null
          state: string | null
          status: Database["public"]["Enums"]["booking_status"]
          submission_ip: string | null
          tracking_token: string
          updated_at: string
          user_agent: string | null
          venue_address: string | null
          venue_name: string | null
        }
        Insert: {
          admin_notes?: string | null
          city: string
          client_id?: string | null
          consent_privacy?: boolean
          consent_updates?: boolean
          contact_email?: string | null
          contact_full_name: string
          contact_instagram?: string | null
          contact_phone: string
          created_at?: string
          customer_visible_notes?: string | null
          declined_reason?: string | null
          event_date: string
          event_start_time?: string | null
          event_type: string
          hold_expires_at?: string | null
          id?: string
          is_outstation?: boolean
          location_type: Database["public"]["Enums"]["location_type"]
          look_notes?: string | null
          outfit_palette?: string | null
          party_size?: number
          preferred_contact?: Database["public"]["Enums"]["contact_method"]
          public_ref: string
          ready_by_time?: string | null
          reference_paths?: string[]
          source?: string | null
          special_requirements?: string | null
          state?: string | null
          status?: Database["public"]["Enums"]["booking_status"]
          submission_ip?: string | null
          tracking_token: string
          updated_at?: string
          user_agent?: string | null
          venue_address?: string | null
          venue_name?: string | null
        }
        Update: {
          admin_notes?: string | null
          city?: string
          client_id?: string | null
          consent_privacy?: boolean
          consent_updates?: boolean
          contact_email?: string | null
          contact_full_name?: string
          contact_instagram?: string | null
          contact_phone?: string
          created_at?: string
          customer_visible_notes?: string | null
          declined_reason?: string | null
          event_date?: string
          event_start_time?: string | null
          event_type?: string
          hold_expires_at?: string | null
          id?: string
          is_outstation?: boolean
          location_type?: Database["public"]["Enums"]["location_type"]
          look_notes?: string | null
          outfit_palette?: string | null
          party_size?: number
          preferred_contact?: Database["public"]["Enums"]["contact_method"]
          public_ref?: string
          ready_by_time?: string | null
          reference_paths?: string[]
          source?: string | null
          special_requirements?: string | null
          state?: string | null
          status?: Database["public"]["Enums"]["booking_status"]
          submission_ip?: string | null
          tracking_token?: string
          updated_at?: string
          user_agent?: string | null
          venue_address?: string | null
          venue_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "booking_requests_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_reschedules: {
        Row: {
          booking_id: string
          created_at: string
          created_by: string | null
          id: string
          new_event_date: string
          new_event_start_time: string | null
          previous_event_date: string
          previous_event_start_time: string | null
          reason: string | null
        }
        Insert: {
          booking_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          new_event_date: string
          new_event_start_time?: string | null
          previous_event_date: string
          previous_event_start_time?: string | null
          reason?: string | null
        }
        Update: {
          booking_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          new_event_date?: string
          new_event_start_time?: string | null
          previous_event_date?: string
          previous_event_start_time?: string | null
          reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "booking_reschedules_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "booking_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_services: {
        Row: {
          booking_id: string
          quantity: number
          service_id: string
        }
        Insert: {
          booking_id: string
          quantity?: number
          service_id: string
        }
        Update: {
          booking_id?: string
          quantity?: number
          service_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "booking_services_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "booking_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_services_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_status_history: {
        Row: {
          actor_id: string | null
          actor_label: string | null
          booking_id: string
          created_at: string
          from_status: Database["public"]["Enums"]["booking_status"] | null
          id: string
          reason: string | null
          to_status: Database["public"]["Enums"]["booking_status"]
        }
        Insert: {
          actor_id?: string | null
          actor_label?: string | null
          booking_id: string
          created_at?: string
          from_status?: Database["public"]["Enums"]["booking_status"] | null
          id?: string
          reason?: string | null
          to_status: Database["public"]["Enums"]["booking_status"]
        }
        Update: {
          actor_id?: string | null
          actor_label?: string | null
          booking_id?: string
          created_at?: string
          from_status?: Database["public"]["Enums"]["booking_status"] | null
          id?: string
          reason?: string | null
          to_status?: Database["public"]["Enums"]["booking_status"]
        }
        Relationships: [
          {
            foreignKeyName: "booking_status_history_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "booking_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      business_settings: {
        Row: {
          admin_notify_email: string
          admin_notify_whatsapp: string | null
          advance_amount: number
          base_city: string
          brand_name: string
          hold_hours: number
          id: number
          policy_booking: string | null
          policy_privacy: string | null
          policy_terms: string | null
          public_email: string
          public_whatsapp: string
          reminder_days_before: number[]
          updated_at: string
        }
        Insert: {
          admin_notify_email?: string
          admin_notify_whatsapp?: string | null
          advance_amount?: number
          base_city?: string
          brand_name?: string
          hold_hours?: number
          id?: number
          policy_booking?: string | null
          policy_privacy?: string | null
          policy_terms?: string | null
          public_email?: string
          public_whatsapp?: string
          reminder_days_before?: number[]
          updated_at?: string
        }
        Update: {
          admin_notify_email?: string
          admin_notify_whatsapp?: string | null
          advance_amount?: number
          base_city?: string
          brand_name?: string
          hold_hours?: number
          id?: number
          policy_booking?: string | null
          policy_privacy?: string | null
          policy_terms?: string | null
          public_email?: string
          public_whatsapp?: string
          reminder_days_before?: number[]
          updated_at?: string
        }
        Relationships: []
      }
      clients: {
        Row: {
          created_at: string
          email: string | null
          full_name: string
          id: string
          instagram: string | null
          notes: string | null
          phone: string
          preferred_contact: Database["public"]["Enums"]["contact_method"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          full_name: string
          id?: string
          instagram?: string | null
          notes?: string | null
          phone: string
          preferred_contact?: Database["public"]["Enums"]["contact_method"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          instagram?: string | null
          notes?: string | null
          phone?: string
          preferred_contact?: Database["public"]["Enums"]["contact_method"]
          updated_at?: string
        }
        Relationships: []
      }
      consents: {
        Row: {
          booking_id: string | null
          captured_at: string
          consent_type: string
          id: string
          ip: string | null
          value: boolean
        }
        Insert: {
          booking_id?: string | null
          captured_at?: string
          consent_type: string
          id?: string
          ip?: string | null
          value: boolean
        }
        Update: {
          booking_id?: string | null
          captured_at?: string
          consent_type?: string
          id?: string
          ip?: string | null
          value?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "consents_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "booking_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_logs: {
        Row: {
          booking_id: string | null
          channel: Database["public"]["Enums"]["notification_channel"]
          created_at: string
          detail: Json
          event: string
          id: string
          outbox_id: string | null
        }
        Insert: {
          booking_id?: string | null
          channel: Database["public"]["Enums"]["notification_channel"]
          created_at?: string
          detail?: Json
          event: string
          id?: string
          outbox_id?: string | null
        }
        Update: {
          booking_id?: string | null
          channel?: Database["public"]["Enums"]["notification_channel"]
          created_at?: string
          detail?: Json
          event?: string
          id?: string
          outbox_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notification_logs_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "booking_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notification_logs_outbox_id_fkey"
            columns: ["outbox_id"]
            isOneToOne: false
            referencedRelation: "notification_outbox"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_outbox: {
        Row: {
          attempts: number
          booking_id: string | null
          channel: Database["public"]["Enums"]["notification_channel"]
          created_at: string
          id: string
          idempotency_key: string | null
          last_error: string | null
          next_attempt_at: string
          payload: Json
          provider_message_id: string | null
          recipient: string
          scheduled_for: string | null
          state: Database["public"]["Enums"]["notification_state"]
          template_key: string
          updated_at: string
        }
        Insert: {
          attempts?: number
          booking_id?: string | null
          channel: Database["public"]["Enums"]["notification_channel"]
          created_at?: string
          id?: string
          idempotency_key?: string | null
          last_error?: string | null
          next_attempt_at?: string
          payload?: Json
          provider_message_id?: string | null
          recipient: string
          scheduled_for?: string | null
          state?: Database["public"]["Enums"]["notification_state"]
          template_key: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          booking_id?: string | null
          channel?: Database["public"]["Enums"]["notification_channel"]
          created_at?: string
          id?: string
          idempotency_key?: string | null
          last_error?: string | null
          next_attempt_at?: string
          payload?: Json
          provider_message_id?: string | null
          recipient?: string
          scheduled_for?: string | null
          state?: Database["public"]["Enums"]["notification_state"]
          template_key?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_outbox_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "booking_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          booking_id: string
          created_at: string
          expected_amount: number
          id: string
          kind: string
          notes: string | null
          proof_path: string | null
          received_amount: number | null
          received_at: string | null
          recorded_by: string | null
          reference: string | null
          updated_at: string
        }
        Insert: {
          booking_id: string
          created_at?: string
          expected_amount?: number
          id?: string
          kind?: string
          notes?: string | null
          proof_path?: string | null
          received_amount?: number | null
          received_at?: string | null
          recorded_by?: string | null
          reference?: string | null
          updated_at?: string
        }
        Update: {
          booking_id?: string
          created_at?: string
          expected_amount?: number
          id?: string
          kind?: string
          notes?: string | null
          proof_path?: string | null
          received_amount?: number | null
          received_at?: string | null
          recorded_by?: string | null
          reference?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "booking_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      quotes: {
        Row: {
          adjustments: number
          booking_id: string
          created_at: string
          created_by: string | null
          customer_visible_notes: string | null
          id: string
          internal_breakdown: string | null
          released_at: string | null
          service_amount: number
          stay_amount: number
          total_amount: number | null
          travel_amount: number
          updated_at: string
          valid_until: string | null
        }
        Insert: {
          adjustments?: number
          booking_id: string
          created_at?: string
          created_by?: string | null
          customer_visible_notes?: string | null
          id?: string
          internal_breakdown?: string | null
          released_at?: string | null
          service_amount?: number
          stay_amount?: number
          total_amount?: number | null
          travel_amount?: number
          updated_at?: string
          valid_until?: string | null
        }
        Update: {
          adjustments?: number
          booking_id?: string
          created_at?: string
          created_by?: string | null
          customer_visible_notes?: string | null
          id?: string
          internal_breakdown?: string | null
          released_at?: string | null
          service_amount?: number
          stay_amount?: number
          total_amount?: number | null
          travel_amount?: number
          updated_at?: string
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "quotes_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "booking_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      services: {
        Row: {
          active: boolean
          created_at: string
          description: string | null
          display_order: number
          estimated_duration_minutes: number | null
          id: string
          name: string
          slug: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          description?: string | null
          display_order?: number
          estimated_duration_minutes?: number | null
          id?: string
          name: string
          slug: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          description?: string | null
          display_order?: number
          estimated_duration_minutes?: number | null
          id?: string
          name?: string
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      public_settings: {
        Row: {
          base_city: string | null
          brand_name: string | null
          policy_booking: string | null
          policy_privacy: string | null
          policy_terms: string | null
          public_email: string | null
          public_whatsapp: string | null
        }
        Insert: {
          base_city?: string | null
          brand_name?: string | null
          policy_booking?: string | null
          policy_privacy?: string | null
          policy_terms?: string | null
          public_email?: string | null
          public_whatsapp?: string | null
        }
        Update: {
          base_city?: string | null
          brand_name?: string | null
          policy_booking?: string | null
          policy_privacy?: string | null
          policy_terms?: string | null
          public_email?: string | null
          public_whatsapp?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      create_booking_request: {
        Args: { _payload: Json }
        Returns: {
          id: string
          public_ref: string
          tracking_token: string
        }[]
      }
      generate_public_ref: { Args: never; Returns: string }
      get_booking_by_token: { Args: { _token: string }; Returns: Json }
    }
    Enums: {
      app_role: "owner" | "admin" | "artist"
      booking_status:
        | "new_lead"
        | "under_review"
        | "quote_ready"
        | "awaiting_advance"
        | "advance_received"
        | "confirmed"
        | "reschedule_requested"
        | "rescheduled"
        | "assigned_artist"
        | "completed"
        | "declined"
        | "cancelled"
        | "archived"
      contact_method: "whatsapp" | "phone" | "email"
      location_type: "studio" | "client_venue"
      notification_channel: "whatsapp" | "email"
      notification_state:
        | "queued"
        | "sending"
        | "sent"
        | "delivered"
        | "read"
        | "failed"
        | "skipped"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      app_role: ["owner", "admin", "artist"],
      booking_status: [
        "new_lead",
        "under_review",
        "quote_ready",
        "awaiting_advance",
        "advance_received",
        "confirmed",
        "reschedule_requested",
        "rescheduled",
        "assigned_artist",
        "completed",
        "declined",
        "cancelled",
        "archived",
      ],
      contact_method: ["whatsapp", "phone", "email"],
      location_type: ["studio", "client_venue"],
      notification_channel: ["whatsapp", "email"],
      notification_state: [
        "queued",
        "sending",
        "sent",
        "delivered",
        "read",
        "failed",
        "skipped",
      ],
    },
  },
} as const

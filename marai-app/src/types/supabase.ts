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
  ai: {
    Tables: {
      ai_predictive_insights: {
        Row: {
          created_at: string | null
          id: string
          insight_type: string
          is_mitigated: boolean | null
          probability: number
          target_date: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          insight_type: string
          is_mitigated?: boolean | null
          probability: number
          target_date: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          insight_type?: string
          is_mitigated?: boolean | null
          probability?: number
          target_date?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_user_preferences_model: {
        Row: {
          affinity_active_rest: number | null
          affinity_clinical: number | null
          affinity_nutrition: number | null
          affinity_social_events: number | null
          last_trained_at: string | null
          user_id: string
        }
        Insert: {
          affinity_active_rest?: number | null
          affinity_clinical?: number | null
          affinity_nutrition?: number | null
          affinity_social_events?: number | null
          last_trained_at?: string | null
          user_id: string
        }
        Update: {
          affinity_active_rest?: number | null
          affinity_clinical?: number | null
          affinity_nutrition?: number | null
          affinity_social_events?: number | null
          last_trained_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      ai_vibrancy_logs: {
        Row: {
          ai_model_version: string
          calculated_at: string
          context_factors: Json | null
          id: string
          user_id: string
          vibrancy_score: number
        }
        Insert: {
          ai_model_version?: string
          calculated_at?: string
          context_factors?: Json | null
          id?: string
          user_id: string
          vibrancy_score: number
        }
        Update: {
          ai_model_version?: string
          calculated_at?: string
          context_factors?: Json | null
          id?: string
          user_id?: string
          vibrancy_score?: number
        }
        Relationships: []
      }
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
  b2b: {
    Tables: {
      b2b_collaborators: {
        Row: {
          department_id: number
          joined_at: string | null
          user_id: string
        }
        Insert: {
          department_id: number
          joined_at?: string | null
          user_id: string
        }
        Update: {
          department_id?: number
          joined_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "b2b_collaborators_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "b2b_departments"
            referencedColumns: ["id"]
          },
        ]
      }
      b2b_companies: {
        Row: {
          approval_status: string
          company_name: string
          created_at: string | null
          industry: string | null
          logo_url: string | null
          max_licenses: number
          user_id: string
        }
        Insert: {
          approval_status?: string
          company_name: string
          created_at?: string | null
          industry?: string | null
          logo_url?: string | null
          max_licenses: number
          user_id: string
        }
        Update: {
          approval_status?: string
          company_name?: string
          created_at?: string | null
          industry?: string | null
          logo_url?: string | null
          max_licenses?: number
          user_id?: string
        }
        Relationships: []
      }
      b2b_departments: {
        Row: {
          company_id: string
          created_at: string | null
          id: number
          name: string
        }
        Insert: {
          company_id: string
          created_at?: string | null
          id?: number
          name: string
        }
        Update: {
          company_id?: string
          created_at?: string | null
          id?: number
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "b2b_departments_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "b2b_companies"
            referencedColumns: ["user_id"]
          },
        ]
      }
      b2b_invitations: {
        Row: {
          company_id: string
          created_at: string | null
          department_id: number
          email: string
          expires_at: string
          id: string
          invitation_token: string
          status: string
        }
        Insert: {
          company_id: string
          created_at?: string | null
          department_id: number
          email: string
          expires_at: string
          id?: string
          invitation_token: string
          status?: string
        }
        Update: {
          company_id?: string
          created_at?: string | null
          department_id?: number
          email?: string
          expires_at?: string
          id?: string
          invitation_token?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "b2b_invitations_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "b2b_companies"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "b2b_invitations_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "b2b_departments"
            referencedColumns: ["id"]
          },
        ]
      }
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
  billing: {
    Tables: {
      b2b_contracts_billing: {
        Row: {
          company_id: string
          contract_amount: number
          contract_end_date: string
          contract_start_date: string
          created_at: string | null
          currency: string | null
          id: string
          licenses_purchased: number
          payment_status: string
        }
        Insert: {
          company_id: string
          contract_amount: number
          contract_end_date: string
          contract_start_date: string
          created_at?: string | null
          currency?: string | null
          id?: string
          licenses_purchased: number
          payment_status: string
        }
        Update: {
          company_id?: string
          contract_amount?: number
          contract_end_date?: string
          contract_start_date?: string
          created_at?: string | null
          currency?: string | null
          id?: string
          licenses_purchased?: number
          payment_status?: string
        }
        Relationships: []
      }
      b2c_subscription_billing: {
        Row: {
          amount_paid: number
          billing_period_end: string
          billing_period_start: string
          created_at: string | null
          currency: string | null
          id: string
          payment_status: string
          transaction_reference: string | null
          user_id: string
        }
        Insert: {
          amount_paid?: number
          billing_period_end: string
          billing_period_start: string
          created_at?: string | null
          currency?: string | null
          id?: string
          payment_status: string
          transaction_reference?: string | null
          user_id: string
        }
        Update: {
          amount_paid?: number
          billing_period_end?: string
          billing_period_start?: string
          created_at?: string | null
          currency?: string | null
          id?: string
          payment_status?: string
          transaction_reference?: string | null
          user_id?: string
        }
        Relationships: []
      }
      partner_commission_invoices: {
        Row: {
          generated_at: string | null
          id: string
          invoice_period_month: string
          partner_id: string
          status: string
          total_commission_owed: number
          total_qrs_scanned: number
        }
        Insert: {
          generated_at?: string | null
          id?: string
          invoice_period_month: string
          partner_id: string
          status?: string
          total_commission_owed: number
          total_qrs_scanned: number
        }
        Update: {
          generated_at?: string | null
          id?: string
          invoice_period_month?: string
          partner_id?: string
          status?: string
          total_commission_owed?: number
          total_qrs_scanned?: number
        }
        Relationships: []
      }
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
  health: {
    Tables: {
      calendar_events_logs: {
        Row: {
          duration_minutes: number
          end_time: string
          event_description: string | null
          event_title: string
          id: string
          is_processed_by_ai: boolean | null
          start_time: string
          synced_at: string | null
          user_id: string
        }
        Insert: {
          duration_minutes: number
          end_time: string
          event_description?: string | null
          event_title: string
          id?: string
          is_processed_by_ai?: boolean | null
          start_time: string
          synced_at?: string | null
          user_id: string
        }
        Update: {
          duration_minutes?: number
          end_time?: string
          event_description?: string | null
          event_title?: string
          id?: string
          is_processed_by_ai?: boolean | null
          start_time?: string
          synced_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      health_metrics_logs: {
        Row: {
          id: string
          is_processed_by_ai: boolean | null
          metric_type: string
          metric_value: number
          recorded_at: string
          source_device: string | null
          user_id: string
        }
        Insert: {
          id?: string
          is_processed_by_ai?: boolean | null
          metric_type: string
          metric_value: number
          recorded_at?: string
          source_device?: string | null
          user_id: string
        }
        Update: {
          id?: string
          is_processed_by_ai?: boolean | null
          metric_type?: string
          metric_value?: number
          recorded_at?: string
          source_device?: string | null
          user_id?: string
        }
        Relationships: []
      }
      mobility_routes_logs: {
        Row: {
          destination_name: string | null
          id: string
          is_processed_by_ai: boolean | null
          origin_name: string | null
          recorded_at: string
          route_zones: string | null
          traffic_level: string
          travel_time_minutes: number
          user_id: string
        }
        Insert: {
          destination_name?: string | null
          id?: string
          is_processed_by_ai?: boolean | null
          origin_name?: string | null
          recorded_at?: string
          route_zones?: string | null
          traffic_level: string
          travel_time_minutes: number
          user_id: string
        }
        Update: {
          destination_name?: string | null
          id?: string
          is_processed_by_ai?: boolean | null
          origin_name?: string | null
          recorded_at?: string
          route_zones?: string | null
          traffic_level?: string
          travel_time_minutes?: number
          user_id?: string
        }
        Relationships: []
      }
      mood_tracking_logs: {
        Row: {
          id: string
          is_processed_by_ai: boolean | null
          mood_score: number
          recorded_at: string
          user_id: string
        }
        Insert: {
          id?: string
          is_processed_by_ai?: boolean | null
          mood_score: number
          recorded_at?: string
          user_id: string
        }
        Update: {
          id?: string
          is_processed_by_ai?: boolean | null
          mood_score?: number
          recorded_at?: string
          user_id?: string
        }
        Relationships: []
      }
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
  master_data: {
    Tables: {
      master_cosmetics: {
        Row: {
          asset_url: string
          cosmetic_type: string
          id: number
          is_premium: boolean | null
          name: string
        }
        Insert: {
          asset_url: string
          cosmetic_type: string
          id?: number
          is_premium?: boolean | null
          name: string
        }
        Update: {
          asset_url?: string
          cosmetic_type?: string
          id?: number
          is_premium?: boolean | null
          name?: string
        }
        Relationships: []
      }
      master_disabilities: {
        Row: {
          created_at: string | null
          deleted_at: string | null
          description: string | null
          id: number
          name: string
          severity_weight: number
        }
        Insert: {
          created_at?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: number
          name: string
          severity_weight: number
        }
        Update: {
          created_at?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: number
          name?: string
          severity_weight?: number
        }
        Relationships: []
      }
      master_diseases: {
        Row: {
          created_at: string | null
          deleted_at: string | null
          description: string | null
          id: number
          name: string
          severity_weight: number
        }
        Insert: {
          created_at?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: number
          name: string
          severity_weight: number
        }
        Update: {
          created_at?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: number
          name?: string
          severity_weight?: number
        }
        Relationships: []
      }
      master_medications: {
        Row: {
          created_at: string | null
          deleted_at: string | null
          id: number
          impact_weight: number
          medication_type: string | null
          name: string
        }
        Insert: {
          created_at?: string | null
          deleted_at?: string | null
          id?: number
          impact_weight: number
          medication_type?: string | null
          name: string
        }
        Update: {
          created_at?: string | null
          deleted_at?: string | null
          id?: number
          impact_weight?: number
          medication_type?: string | null
          name?: string
        }
        Relationships: []
      }
      master_wellness_contents: {
        Row: {
          content_type: string
          created_at: string | null
          duration_minutes: number | null
          id: number
          is_premium: boolean | null
          media_url: string
          title: string
        }
        Insert: {
          content_type: string
          created_at?: string | null
          duration_minutes?: number | null
          id?: number
          is_premium?: boolean | null
          media_url: string
          title: string
        }
        Update: {
          content_type?: string
          created_at?: string | null
          duration_minutes?: number | null
          id?: number
          is_premium?: boolean | null
          media_url?: string
          title?: string
        }
        Relationships: []
      }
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
  partners: {
    Tables: {
      partner_profiles: {
        Row: {
          approval_status: string
          business_category: string
          commercial_name: string
          created_at: string | null
          logo_url: string | null
          partner_tier: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          approval_status?: string
          business_category: string
          commercial_name: string
          created_at?: string | null
          logo_url?: string | null
          partner_tier?: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          approval_status?: string
          business_category?: string
          commercial_name?: string
          created_at?: string | null
          logo_url?: string | null
          partner_tier?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      partner_services: {
        Row: {
          base_price: number
          created_at: string | null
          deleted_at: string | null
          description: string | null
          discount_description: string | null
          id: number
          is_active: boolean | null
          name: string
          partner_id: string
          specific_attributes: Json | null
          target_audience: string
        }
        Insert: {
          base_price: number
          created_at?: string | null
          deleted_at?: string | null
          description?: string | null
          discount_description?: string | null
          id?: number
          is_active?: boolean | null
          name: string
          partner_id: string
          specific_attributes?: Json | null
          target_audience?: string
        }
        Update: {
          base_price?: number
          created_at?: string | null
          deleted_at?: string | null
          description?: string | null
          discount_description?: string | null
          id?: number
          is_active?: boolean | null
          name?: string
          partner_id?: string
          specific_attributes?: Json | null
          target_audience?: string
        }
        Relationships: [
          {
            foreignKeyName: "partner_services_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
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
  public: {
    Tables: {
      [_ in never]: never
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
  recommendations: {
    Tables: {
      recommendation_interactions: {
        Row: {
          created_at: string | null
          id: string
          interaction_type: string
          partner_service_id: number | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          interaction_type: string
          partner_service_id?: number | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          interaction_type?: string
          partner_service_id?: number | null
          user_id?: string | null
        }
        Relationships: []
      }
      user_content_consumptions: {
        Row: {
          consumed_at: string | null
          content_id: number | null
          id: string
          user_id: string | null
        }
        Insert: {
          consumed_at?: string | null
          content_id?: number | null
          id?: string
          user_id?: string | null
        }
        Update: {
          consumed_at?: string | null
          content_id?: number | null
          id?: string
          user_id?: string | null
        }
        Relationships: []
      }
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
  rewards: {
    Tables: {
      qr_claims: {
        Row: {
          commission_rate: number
          expires_at: string
          generated_at: string | null
          id: string
          partner_service_id: number | null
          qr_token: string
          scanned_at: string | null
          status: string
          user_id: string | null
        }
        Insert: {
          commission_rate: number
          expires_at: string
          generated_at?: string | null
          id?: string
          partner_service_id?: number | null
          qr_token: string
          scanned_at?: string | null
          status?: string
          user_id?: string | null
        }
        Update: {
          commission_rate?: number
          expires_at?: string
          generated_at?: string | null
          id?: string
          partner_service_id?: number | null
          qr_token?: string
          scanned_at?: string | null
          status?: string
          user_id?: string | null
        }
        Relationships: []
      }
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
  security: {
    Tables: {
      roles: {
        Row: {
          created_at: string | null
          description: string | null
          id: number
          name: string
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: number
          name: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: number
          name?: string
        }
        Relationships: []
      }
      super_admin_audit_logs: {
        Row: {
          action_type: string
          admin_id: string
          executed_at: string | null
          id: string
          new_state: Json | null
          previous_state: Json | null
          target_record_id: string
          target_table: string
        }
        Insert: {
          action_type: string
          admin_id: string
          executed_at?: string | null
          id?: string
          new_state?: Json | null
          previous_state?: Json | null
          target_record_id: string
          target_table: string
        }
        Update: {
          action_type?: string
          admin_id?: string
          executed_at?: string | null
          id?: string
          new_state?: Json | null
          previous_state?: Json | null
          target_record_id?: string
          target_table?: string
        }
        Relationships: [
          {
            foreignKeyName: "super_admin_audit_logs_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      users: {
        Row: {
          created_at: string | null
          deleted_at: string | null
          email: string
          id: string
          is_active: boolean | null
          oauth_id: string | null
          oauth_provider: string | null
          password_hash: string | null
          plan_type: string
          role_id: number
          terms_accepted_at: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          deleted_at?: string | null
          email: string
          id?: string
          is_active?: boolean | null
          oauth_id?: string | null
          oauth_provider?: string | null
          password_hash?: string | null
          plan_type?: string
          role_id: number
          terms_accepted_at: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          deleted_at?: string | null
          email?: string
          id?: string
          is_active?: boolean | null
          oauth_id?: string | null
          oauth_provider?: string | null
          password_hash?: string | null
          plan_type?: string
          role_id?: number
          terms_accepted_at?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "users_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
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
  "security.users": {
    Tables: {
      user_cosmetics_inventory: {
        Row: {
          cosmetic_id: number
          is_equipped: boolean | null
          unlocked_at: string | null
          user_id: string
        }
        Insert: {
          cosmetic_id: number
          is_equipped?: boolean | null
          unlocked_at?: string | null
          user_id: string
        }
        Update: {
          cosmetic_id?: number
          is_equipped?: boolean | null
          unlocked_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_disabilities: {
        Row: {
          disability_id: number
          user_id: string
        }
        Insert: {
          disability_id: number
          user_id: string
        }
        Update: {
          disability_id?: number
          user_id?: string
        }
        Relationships: []
      }
      user_diseases: {
        Row: {
          diagnosed_at: string | null
          disease_id: number
          user_id: string
        }
        Insert: {
          diagnosed_at?: string | null
          disease_id: number
          user_id: string
        }
        Update: {
          diagnosed_at?: string | null
          disease_id?: number
          user_id?: string
        }
        Relationships: []
      }
      user_habits_surveys: {
        Row: {
          academic_environment_score: number | null
          created_at: string | null
          exercise_score: number
          nutrition_score: number
          primary_stressor: string
          user_id: string
          work_environment_score: number
        }
        Insert: {
          academic_environment_score?: number | null
          created_at?: string | null
          exercise_score: number
          nutrition_score: number
          primary_stressor: string
          user_id: string
          work_environment_score: number
        }
        Update: {
          academic_environment_score?: number | null
          created_at?: string | null
          exercise_score?: number
          nutrition_score?: number
          primary_stressor?: string
          user_id?: string
          work_environment_score?: number
        }
        Relationships: []
      }
      user_medications: {
        Row: {
          medication_id: number
          medication_variety: string | null
          user_id: string
        }
        Insert: {
          medication_id: number
          medication_variety?: string | null
          user_id: string
        }
        Update: {
          medication_id?: number
          medication_variety?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_profiles: {
        Row: {
          base_sensitivity_score: number
          date_of_birth: string
          first_name: string
          gender: string
          last_name: string
          region: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          base_sensitivity_score?: number
          date_of_birth: string
          first_name: string
          gender: string
          last_name: string
          region?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          base_sensitivity_score?: number
          date_of_birth?: string
          first_name?: string
          gender?: string
          last_name?: string
          region?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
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
  ai: {
    Enums: {},
  },
  b2b: {
    Enums: {},
  },
  billing: {
    Enums: {},
  },
  health: {
    Enums: {},
  },
  master_data: {
    Enums: {},
  },
  partners: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
  recommendations: {
    Enums: {},
  },
  rewards: {
    Enums: {},
  },
  security: {
    Enums: {},
  },
  "security.users": {
    Enums: {},
  },
} as const

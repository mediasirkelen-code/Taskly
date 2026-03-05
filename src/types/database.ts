export type UserRole = "consumer" | "business" | "admin";
export type JobStatus = "draft" | "open" | "in_progress" | "completed" | "cancelled";
export type BidStatus = "pending" | "accepted" | "rejected" | "withdrawn";
export type PaymentStatus = "pending" | "completed" | "failed" | "refunded";
export type NotificationType = "new_bid" | "message" | "bid_accepted" | "review" | "payment" | "job_match" | "verification";
export type VerificationStatus = "none" | "pending" | "verified" | "rejected";
export type AvailabilityStatus = "available" | "busy" | "unavailable";
export type ModerationStatus = "pending" | "approved" | "rejected" | "flagged";
export type DisputeStatus = "open" | "under_review" | "resolved" | "dismissed";
export type EmbeddingTarget = "job" | "business";

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          role: UserRole;
          full_name: string | null;
          phone: string | null;
          avatar_url: string | null;
          is_suspended: boolean;
          suspended_at: string | null;
          suspended_by: string | null;
          suspension_reason: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          role: UserRole;
          full_name?: string | null;
          phone?: string | null;
          avatar_url?: string | null;
          is_suspended?: boolean;
          suspended_at?: string | null;
          suspended_by?: string | null;
          suspension_reason?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          role?: UserRole;
          full_name?: string | null;
          phone?: string | null;
          avatar_url?: string | null;
          is_suspended?: boolean;
          suspended_at?: string | null;
          suspended_by?: string | null;
          suspension_reason?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "businesses_profile_id_fkey";
            columns: ["id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["profile_id"];
          },
          {
            foreignKeyName: "jobs_consumer_id_fkey";
            columns: ["id"];
            isOneToOne: false;
            referencedRelation: "jobs";
            referencedColumns: ["consumer_id"];
          },
        ];
      };
      businesses: {
        Row: {
          id: string;
          profile_id: string;
          company_name: string;
          org_number: string | null;
          description: string | null;
          city: string | null;
          postal_code: string | null;
          address: string | null;
          slug: string | null;
          stripe_account_id: string | null;
          stripe_onboarded: boolean;
          is_verified: boolean;
          verification_status: VerificationStatus;
          brreg_company_name: string | null;
          brreg_address: string | null;
          brreg_postal_code: string | null;
          brreg_city: string | null;
          brreg_org_form: string | null;
          brreg_fetched_at: string | null;
          verified_at: string | null;
          verified_by: string | null;
          rejection_reason: string | null;
          avg_rating: number;
          total_reviews: number;
          availability: AvailabilityStatus;
          is_founding_member: boolean;
          founding_member_at: string | null;
          embedding_updated_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          company_name: string;
          org_number?: string | null;
          description?: string | null;
          city?: string | null;
          postal_code?: string | null;
          address?: string | null;
          slug?: string | null;
          stripe_account_id?: string | null;
          stripe_onboarded?: boolean;
          is_verified?: boolean;
          verification_status?: VerificationStatus;
          brreg_company_name?: string | null;
          brreg_address?: string | null;
          brreg_postal_code?: string | null;
          brreg_city?: string | null;
          brreg_org_form?: string | null;
          brreg_fetched_at?: string | null;
          avg_rating?: number;
          total_reviews?: number;
          availability?: AvailabilityStatus;
          is_founding_member?: boolean;
          founding_member_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          profile_id?: string;
          company_name?: string;
          org_number?: string | null;
          description?: string | null;
          city?: string | null;
          postal_code?: string | null;
          address?: string | null;
          slug?: string | null;
          stripe_account_id?: string | null;
          stripe_onboarded?: boolean;
          is_verified?: boolean;
          verification_status?: VerificationStatus;
          brreg_company_name?: string | null;
          brreg_address?: string | null;
          brreg_postal_code?: string | null;
          brreg_city?: string | null;
          brreg_org_form?: string | null;
          brreg_fetched_at?: string | null;
          verified_at?: string | null;
          verified_by?: string | null;
          rejection_reason?: string | null;
          avg_rating?: number;
          total_reviews?: number;
          availability?: AvailabilityStatus;
          is_founding_member?: boolean;
          founding_member_at?: string | null;
          embedding_updated_at?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "businesses_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      founding_members: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          company_name: string | null;
          phone: string | null;
          city: string | null;
          trade_categories: string[] | null;
          referral_source: string | null;
          status: "pending" | "approved" | "rejected";
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          email: string;
          full_name: string;
          company_name?: string | null;
          phone?: string | null;
          city?: string | null;
          trade_categories?: string[] | null;
          referral_source?: string | null;
          status?: "pending" | "approved" | "rejected";
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          email?: string;
          full_name?: string;
          company_name?: string | null;
          phone?: string | null;
          city?: string | null;
          trade_categories?: string[] | null;
          referral_source?: string | null;
          status?: "pending" | "approved" | "rejected";
          notes?: string | null;
        };
        Relationships: [];
      };
      categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          icon: string | null;
          is_active: boolean;
          sort_order: number;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          icon?: string | null;
          is_active?: boolean;
          sort_order?: number;
        };
        Update: {
          name?: string;
          slug?: string;
          description?: string | null;
          icon?: string | null;
          is_active?: boolean;
          sort_order?: number;
        };
        Relationships: [];
      };
      business_categories: {
        Row: {
          business_id: string;
          category_id: string;
        };
        Insert: {
          business_id: string;
          category_id: string;
        };
        Update: {
          business_id?: string;
          category_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "business_categories_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "business_categories_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      business_service_areas: {
        Row: {
          id: string;
          business_id: string;
          postal_code: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          business_id: string;
          postal_code: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          business_id?: string;
          postal_code?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "business_service_areas_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "business_service_areas_postal_code_fkey";
            columns: ["postal_code"];
            isOneToOne: false;
            referencedRelation: "postal_codes";
            referencedColumns: ["postal_code"];
          },
        ];
      };
      job_categories: {
        Row: {
          job_id: string;
          category_id: string;
        };
        Insert: {
          job_id: string;
          category_id: string;
        };
        Update: {
          job_id?: string;
          category_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "job_categories_job_id_fkey";
            columns: ["job_id"];
            isOneToOne: false;
            referencedRelation: "jobs";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "job_categories_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      jobs: {
        Row: {
          id: string;
          consumer_id: string;
          category_id: string;
          title: string;
          description: string;
          city: string | null;
          postal_code: string | null;
          address: string | null;
          budget_min: number | null;
          budget_max: number | null;
          status: JobStatus;
          deadline: string | null;
          is_multi_part: boolean;
          moderation_status: ModerationStatus;
          moderation_note: string | null;
          moderated_by: string | null;
          moderated_at: string | null;
          embedding_updated_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          consumer_id: string;
          category_id: string;
          title: string;
          description: string;
          city?: string | null;
          postal_code?: string | null;
          address?: string | null;
          budget_min?: number | null;
          budget_max?: number | null;
          is_multi_part?: boolean;
          status?: JobStatus;
          deadline?: string | null;
          moderation_status?: ModerationStatus;
          moderation_note?: string | null;
          moderated_by?: string | null;
          moderated_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          consumer_id?: string;
          category_id?: string;
          title?: string;
          description?: string;
          city?: string | null;
          postal_code?: string | null;
          address?: string | null;
          budget_min?: number | null;
          budget_max?: number | null;
          is_multi_part?: boolean;
          status?: JobStatus;
          deadline?: string | null;
          moderation_status?: ModerationStatus;
          moderation_note?: string | null;
          moderated_by?: string | null;
          moderated_at?: string | null;
          embedding_updated_at?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "jobs_consumer_id_fkey";
            columns: ["consumer_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "jobs_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      job_images: {
        Row: {
          id: string;
          job_id: string;
          storage_path: string;
          sort_order: number;
        };
        Insert: {
          id?: string;
          job_id: string;
          storage_path: string;
          sort_order?: number;
        };
        Update: {
          job_id?: string;
          storage_path?: string;
          sort_order?: number;
        };
        Relationships: [
          {
            foreignKeyName: "job_images_job_id_fkey";
            columns: ["job_id"];
            isOneToOne: false;
            referencedRelation: "jobs";
            referencedColumns: ["id"];
          },
        ];
      };
      job_part_invitations: {
        Row: {
          id: string;
          job_part_id: string;
          business_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          job_part_id: string;
          business_id: string;
          created_at?: string;
        };
        Update: {
          job_part_id?: string;
          business_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "job_part_invitations_job_part_id_fkey";
            columns: ["job_part_id"];
            isOneToOne: false;
            referencedRelation: "job_parts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "job_part_invitations_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
        ];
      };
      job_parts: {
        Row: {
          id: string;
          job_id: string;
          category_id: string;
          description: string;
          budget_min: number | null;
          budget_max: number | null;
          status: JobStatus;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          job_id: string;
          category_id: string;
          description: string;
          budget_min?: number | null;
          budget_max?: number | null;
          status?: JobStatus;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          category_id?: string;
          description?: string;
          budget_min?: number | null;
          budget_max?: number | null;
          status?: JobStatus;
          sort_order?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "job_parts_job_id_fkey";
            columns: ["job_id"];
            isOneToOne: false;
            referencedRelation: "jobs";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "job_parts_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      bids: {
        Row: {
          id: string;
          job_id: string;
          job_part_id: string | null;
          business_id: string;
          amount: number;
          description: string | null;
          estimated_days: number | null;
          status: BidStatus;
          created_at: string;
        };
        Insert: {
          id?: string;
          job_id: string;
          job_part_id?: string | null;
          business_id: string;
          amount: number;
          description?: string | null;
          estimated_days?: number | null;
          status?: BidStatus;
          created_at?: string;
        };
        Update: {
          job_id?: string;
          job_part_id?: string | null;
          business_id?: string;
          amount?: number;
          description?: string | null;
          estimated_days?: number | null;
          status?: BidStatus;
        };
        Relationships: [
          {
            foreignKeyName: "bids_job_id_fkey";
            columns: ["job_id"];
            isOneToOne: false;
            referencedRelation: "jobs";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "bids_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
        ];
      };
      reviews: {
        Row: {
          id: string;
          job_id: string;
          reviewer_id: string;
          business_id: string;
          rating: number;
          comment: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          job_id: string;
          reviewer_id: string;
          business_id: string;
          rating: number;
          comment?: string | null;
          created_at?: string;
        };
        Update: {
          rating?: number;
          comment?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "reviews_job_id_fkey";
            columns: ["job_id"];
            isOneToOne: true;
            referencedRelation: "jobs";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reviews_reviewer_id_fkey";
            columns: ["reviewer_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reviews_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
        ];
      };
      conversations: {
        Row: {
          id: string;
          job_id: string;
          consumer_id: string;
          business_id: string;
          last_message_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          job_id: string;
          consumer_id: string;
          business_id: string;
          last_message_at?: string | null;
          created_at?: string;
        };
        Update: {
          last_message_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "conversations_job_id_fkey";
            columns: ["job_id"];
            isOneToOne: false;
            referencedRelation: "jobs";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "conversations_consumer_id_fkey";
            columns: ["consumer_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "conversations_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
        ];
      };
      messages: {
        Row: {
          id: string;
          conversation_id: string;
          sender_id: string;
          content: string;
          is_read: boolean;
          created_at: string;
          message_type: string;
        };
        Insert: {
          id?: string;
          conversation_id: string;
          sender_id: string;
          content: string;
          is_read?: boolean;
          created_at?: string;
          message_type?: string;
        };
        Update: {
          content?: string;
          is_read?: boolean;
          message_type?: string;
        };
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey";
            columns: ["conversation_id"];
            isOneToOne: false;
            referencedRelation: "conversations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "messages_sender_id_fkey";
            columns: ["sender_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          type: NotificationType;
          title: string;
          body: string | null;
          data: Record<string, unknown> | null;
          is_read: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          type: NotificationType;
          title: string;
          body?: string | null;
          data?: Record<string, unknown> | null;
          is_read?: boolean;
          created_at?: string;
        };
        Update: {
          is_read?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      payments: {
        Row: {
          id: string;
          job_id: string;
          bid_id: string;
          payer_id: string;
          payee_id: string;
          amount: number;
          platform_fee: number;
          stripe_payment_intent_id: string | null;
          stripe_transfer_id: string | null;
          status: PaymentStatus;
          created_at: string;
        };
        Insert: {
          id?: string;
          job_id: string;
          bid_id: string;
          payer_id: string;
          payee_id: string;
          amount: number;
          platform_fee: number;
          stripe_payment_intent_id?: string | null;
          stripe_transfer_id?: string | null;
          status?: PaymentStatus;
          created_at?: string;
        };
        Update: {
          stripe_payment_intent_id?: string | null;
          stripe_transfer_id?: string | null;
          status?: PaymentStatus;
        };
        Relationships: [
          {
            foreignKeyName: "payments_job_id_fkey";
            columns: ["job_id"];
            isOneToOne: false;
            referencedRelation: "jobs";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "payments_bid_id_fkey";
            columns: ["bid_id"];
            isOneToOne: false;
            referencedRelation: "bids";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "payments_payer_id_fkey";
            columns: ["payer_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "payments_payee_id_fkey";
            columns: ["payee_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      postal_codes: {
        Row: {
          postal_code: string;
          city_name: string;
          municipality_code: string;
          municipality: string;
          category: string;
        };
        Insert: {
          postal_code: string;
          city_name: string;
          municipality_code: string;
          municipality: string;
          category: string;
        };
        Update: {
          postal_code?: string;
          city_name?: string;
          municipality_code?: string;
          municipality?: string;
          category?: string;
        };
        Relationships: [];
      };
      job_bookmarks: {
        Row: {
          id: string;
          business_id: string;
          job_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          business_id: string;
          job_id: string;
          created_at?: string;
        };
        Update: {
          business_id?: string;
          job_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "job_bookmarks_business_id_fkey";
            columns: ["business_id"];
            isOneToOne: false;
            referencedRelation: "businesses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "job_bookmarks_job_id_fkey";
            columns: ["job_id"];
            isOneToOne: false;
            referencedRelation: "jobs";
            referencedColumns: ["id"];
          },
        ];
      };
      embedding_queue: {
        Row: {
          id: string;
          target_type: EmbeddingTarget;
          target_id: string;
          status: string;
          attempts: number;
          error: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          target_type: EmbeddingTarget;
          target_id: string;
          status?: string;
          attempts?: number;
          error?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          status?: string;
          attempts?: number;
          error?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      admin_audit_log: {
        Row: {
          id: string;
          admin_id: string | null;
          action: string;
          entity_type: string | null;
          entity_id: string | null;
          details: Record<string, unknown>;
          created_at: string;
        };
        Insert: {
          id?: string;
          admin_id?: string | null;
          action: string;
          entity_type?: string | null;
          entity_id?: string | null;
          details?: Record<string, unknown>;
          created_at?: string;
        };
        Update: {
          admin_id?: string | null;
          action?: string;
          entity_type?: string | null;
          entity_id?: string | null;
          details?: Record<string, unknown>;
        };
        Relationships: [
          {
            foreignKeyName: "admin_audit_log_admin_id_fkey";
            columns: ["admin_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      disputes: {
        Row: {
          id: string;
          job_id: string | null;
          payment_id: string | null;
          opened_by: string | null;
          reason: string;
          description: string | null;
          status: DisputeStatus;
          resolution: string | null;
          resolution_amount: number | null;
          resolved_by: string | null;
          resolved_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          job_id?: string | null;
          payment_id?: string | null;
          opened_by?: string | null;
          reason: string;
          description?: string | null;
          status?: DisputeStatus;
          resolution?: string | null;
          resolution_amount?: number | null;
          resolved_by?: string | null;
          resolved_at?: string | null;
          created_at?: string;
        };
        Update: {
          job_id?: string | null;
          payment_id?: string | null;
          opened_by?: string | null;
          reason?: string;
          description?: string | null;
          status?: DisputeStatus;
          resolution?: string | null;
          resolution_amount?: number | null;
          resolved_by?: string | null;
          resolved_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "disputes_job_id_fkey";
            columns: ["job_id"];
            isOneToOne: false;
            referencedRelation: "jobs";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "disputes_payment_id_fkey";
            columns: ["payment_id"];
            isOneToOne: false;
            referencedRelation: "payments";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "disputes_opened_by_fkey";
            columns: ["opened_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "disputes_resolved_by_fkey";
            columns: ["resolved_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      match_jobs_to_business: {
        Args: {
          p_business_id: string;
          p_limit?: number;
          p_category_id?: string;
          p_city?: string;
        };
        Returns: {
          job_id: string;
          title: string;
          description: string;
          budget_min: number;
          budget_max: number;
          city: string;
          postal_code: string;
          deadline: string;
          status: JobStatus;
          created_at: string;
          consumer_id: string;
          category_id: string;
          category_name: string;
          category_slug: string;
          consumer_name: string;
          consumer_avatar: string;
          bid_count: number;
          is_bookmarked: boolean;
          total_score: number;
        }[];
      };
      get_business_stats: {
        Args: {
          p_business_id: string;
        };
        Returns: {
          jobs_completed: number;
          avg_response_hours: number;
        }[];
      };
      match_businesses_to_job: {
        Args: {
          p_job_id: string;
          p_limit?: number;
        };
        Returns: {
          business_id: string;
          profile_id: string;
          company_name: string;
          city: string;
          avg_rating: number;
          total_score: number;
        }[];
      };
      match_businesses_to_job_part: {
        Args: {
          p_job_part_id: string;
          p_limit?: number;
        };
        Returns: {
          business_id: string;
          profile_id: string;
          company_name: string;
          slug: string;
          city: string;
          avg_rating: number;
          total_reviews: number;
          verification_status: string;
          total_score: number;
        }[];
      };
    };
    Enums: {
      user_role: UserRole;
      job_status: JobStatus;
      bid_status: BidStatus;
      payment_status: PaymentStatus;
      notification_type: NotificationType;
      availability_status: AvailabilityStatus;
      embedding_target: EmbeddingTarget;
      moderation_status: ModerationStatus;
      dispute_status: DisputeStatus;
      verification_status: VerificationStatus;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

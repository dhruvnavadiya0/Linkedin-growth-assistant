export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type WorkspaceRole = 'owner' | 'member';
export type AiProvider = 'ollama' | 'gemini' | 'seed';
export type DraftProvider = 'ollama' | 'gemini' | 'manual' | 'seed';
export type DraftKind =
  | 'post'
  | 'connection_note'
  | 'opening_message'
  | 'follow_up_1'
  | 'follow_up_2';
export type DraftStatus = 'draft' | 'approved' | 'rejected';
export type ProspectStatus =
  | 'new'
  | 'contacted'
  | 'replied'
  | 'meeting_booked'
  | 'closed';
export type ProspectEventType =
  | 'created'
  | 'status_changed'
  | 'status_corrected'
  | 'note_added'
  | 'follow_up_logged';

export interface Database {
  public: {
    Tables: {
      workspaces: {
        Row: {
          id: string;
          name: string;
          timezone: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          timezone?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          timezone?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      workspace_members: {
        Row: {
          id: string;
          workspace_id: string;
          user_id: string;
          role: WorkspaceRole;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          workspace_id: string;
          user_id: string;
          role: WorkspaceRole;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          workspace_id?: string;
          user_id?: string;
          role?: WorkspaceRole;
          created_at?: string;
          updated_at?: string;
        };
      };
      business_profiles: {
        Row: {
          id: string;
          workspace_id: string;
          name: string;
          description: string;
          services: string;
          target_customer: string;
          geography: string | null;
          tone: string;
          cta: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          workspace_id: string;
          name: string;
          description: string;
          services: string;
          target_customer: string;
          geography?: string | null;
          tone?: string;
          cta?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          workspace_id?: string;
          name?: string;
          description?: string;
          services?: string;
          target_customer?: string;
          geography?: string | null;
          tone?: string;
          cta?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      audience_strategies: {
        Row: {
          id: string;
          workspace_id: string;
          business_profile_id: string;
          input_snapshot: Json;
          provider: AiProvider;
          model: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          workspace_id: string;
          business_profile_id: string;
          input_snapshot?: Json;
          provider: AiProvider;
          model: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          workspace_id?: string;
          business_profile_id?: string;
          input_snapshot?: Json;
          provider?: AiProvider;
          model?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      audience_segments: {
        Row: {
          id: string;
          workspace_id: string;
          business_profile_id: string;
          strategy_id: string;
          name: string;
          job_titles: string[];
          industries: string[];
          company_sizes: string[];
          search_keywords: string[];
          search_queries: string[];
          pain_points: string[];
          research_questions: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          workspace_id: string;
          business_profile_id: string;
          strategy_id: string;
          name: string;
          job_titles?: string[];
          industries?: string[];
          company_sizes?: string[];
          search_keywords?: string[];
          search_queries?: string[];
          pain_points?: string[];
          research_questions?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          workspace_id?: string;
          business_profile_id?: string;
          strategy_id?: string;
          name?: string;
          job_titles?: string[];
          industries?: string[];
          company_sizes?: string[];
          search_keywords?: string[];
          search_queries?: string[];
          pain_points?: string[];
          research_questions?: string[];
          created_at?: string;
          updated_at?: string;
        };
      };
      content_ideas: {
        Row: {
          id: string;
          workspace_id: string;
          business_profile_id: string;
          audience_segment_id: string | null;
          title: string;
          hook: string;
          angle: string;
          cta: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          workspace_id: string;
          business_profile_id: string;
          audience_segment_id?: string | null;
          title: string;
          hook: string;
          angle: string;
          cta: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          workspace_id?: string;
          business_profile_id?: string;
          audience_segment_id?: string | null;
          title?: string;
          hook?: string;
          angle?: string;
          cta?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      prospects: {
        Row: {
          id: string;
          workspace_id: string;
          business_profile_id: string;
          audience_segment_id: string | null;
          full_name: string;
          job_title: string;
          company: string;
          profile_url: string | null;
          supplied_notes: string;
          status: ProspectStatus;
          first_contacted_at: string | null;
          first_replied_at: string | null;
          first_meeting_booked_at: string | null;
          archived_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          workspace_id: string;
          business_profile_id: string;
          audience_segment_id?: string | null;
          full_name: string;
          job_title: string;
          company: string;
          profile_url?: string | null;
          supplied_notes?: string;
          status?: ProspectStatus;
          first_contacted_at?: string | null;
          first_replied_at?: string | null;
          first_meeting_booked_at?: string | null;
          archived_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          workspace_id?: string;
          business_profile_id?: string;
          audience_segment_id?: string | null;
          full_name?: string;
          job_title?: string;
          company?: string;
          profile_url?: string | null;
          supplied_notes?: string;
          status?: ProspectStatus;
          first_contacted_at?: string | null;
          first_replied_at?: string | null;
          first_meeting_booked_at?: string | null;
          archived_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      drafts: {
        Row: {
          id: string;
          workspace_id: string;
          business_profile_id: string;
          content_idea_id: string | null;
          prospect_id: string | null;
          kind: DraftKind;
          title: string | null;
          body: string;
          revision: number;
          status: DraftStatus;
          approved_revision: number | null;
          approved_by: string | null;
          approved_at: string | null;
          provider: DraftProvider;
          model: string;
          source_snapshot: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          workspace_id: string;
          business_profile_id: string;
          content_idea_id?: string | null;
          prospect_id?: string | null;
          kind: DraftKind;
          title?: string | null;
          body: string;
          revision?: number;
          status?: DraftStatus;
          approved_revision?: number | null;
          approved_by?: string | null;
          approved_at?: string | null;
          provider: DraftProvider;
          model: string;
          source_snapshot?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          workspace_id?: string;
          business_profile_id?: string;
          content_idea_id?: string | null;
          prospect_id?: string | null;
          kind?: DraftKind;
          title?: string | null;
          body?: string;
          revision?: number;
          status?: DraftStatus;
          approved_revision?: number | null;
          approved_by?: string | null;
          approved_at?: string | null;
          provider?: DraftProvider;
          model?: string;
          source_snapshot?: Json;
          created_at?: string;
          updated_at?: string;
        };
      };
      prospect_events: {
        Row: {
          id: string;
          workspace_id: string;
          prospect_id: string;
          actor_user_id: string;
          event_type: ProspectEventType;
          previous_status: ProspectStatus | null;
          next_status: ProspectStatus | null;
          occurred_at: string;
          note: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          workspace_id: string;
          prospect_id: string;
          actor_user_id: string;
          event_type: ProspectEventType;
          previous_status?: ProspectStatus | null;
          next_status?: ProspectStatus | null;
          occurred_at?: string;
          note?: string | null;
          created_at?: string;
        };
        Update: never;
      };
      follow_up_tasks: {
        Row: {
          id: string;
          workspace_id: string;
          prospect_id: string;
          due_at: string;
          note: string | null;
          completed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          workspace_id: string;
          prospect_id: string;
          due_at: string;
          note?: string | null;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          workspace_id?: string;
          prospect_id?: string;
          due_at?: string;
          note?: string | null;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
    Functions: {
      create_workspace_with_owner: {
        Args: { p_name: string; p_timezone?: string };
        Returns: Database['public']['Tables']['workspaces']['Row'];
      };
      update_draft_body: {
        Args: {
          p_draft_id: string;
          p_expected_revision: number;
          p_title: string | null;
          p_body: string;
        };
        Returns: Database['public']['Tables']['drafts']['Row'];
      };
      approve_draft: {
        Args: { p_draft_id: string; p_expected_revision: number };
        Returns: Database['public']['Tables']['drafts']['Row'];
      };
      reject_draft: {
        Args: { p_draft_id: string; p_expected_revision: number };
        Returns: Database['public']['Tables']['drafts']['Row'];
      };
      transition_prospect_status: {
        Args: {
          p_prospect_id: string;
          p_next_status: ProspectStatus;
          p_note?: string | null;
          p_occurred_at?: string;
          p_is_correction?: boolean;
        };
        Returns: Database['public']['Tables']['prospects']['Row'];
      };
    };
  };
}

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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      achievements: {
        Row: {
          category: string
          created_at: string
          description: string
          icon: string
          id: string
          is_active: boolean
          requirement_type: string
          requirement_value: number
          slug: string
          tier: string | null
          title: string
          xp_reward: number
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          description: string
          icon?: string
          id?: string
          is_active?: boolean
          requirement_type: string
          requirement_value?: number
          slug: string
          tier?: string | null
          title: string
          xp_reward?: number
        }
        Update: {
          category?: string
          created_at?: string
          description?: string
          icon?: string
          id?: string
          is_active?: boolean
          requirement_type?: string
          requirement_value?: number
          slug?: string
          tier?: string | null
          title?: string
          xp_reward?: number
        }
        Relationships: []
      }
      activity_logs: {
        Row: {
          action: string
          created_at: string
          details: Json | null
          id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          details?: Json | null
          id?: string
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          details?: Json | null
          id?: string
          user_id?: string | null
        }
        Relationships: []
      }
      comment_reactions: {
        Row: {
          comment_id: string
          created_at: string
          emoji: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          comment_id: string
          created_at?: string
          emoji: string
          id?: string
          user_id: string
        }
        Update: {
          comment_id?: string
          created_at?: string
          emoji?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "comment_reactions_comment_id_fkey"
            columns: ["comment_id"]
            isOneToOne: false
            referencedRelation: "comments"
            referencedColumns: ["id"]
          },
        ]
      }
      comments: {
        Row: {
          comment_text: string
          content_id: number
          content_type: string
          created_at: string
          id: string
          is_visible: boolean
          parent_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          comment_text: string
          content_id: number
          content_type: string
          created_at?: string
          id?: string
          is_visible?: boolean
          parent_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          comment_text?: string
          content_id?: number
          content_type?: string
          created_at?: string
          id?: string
          is_visible?: boolean
          parent_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "comments"
            referencedColumns: ["id"]
          },
        ]
      }
      content_reports: {
        Row: {
          content_id: string
          content_type: string
          created_at: string
          description: string | null
          id: string
          reason: string
          reporter_id: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string | null
        }
        ComputedFields: never
        Insert: {
          content_id: string
          content_type: string
          created_at?: string
          description?: string | null
          id?: string
          reason: string
          reporter_id?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string | null
        }
        Update: {
          content_id?: string
          content_type?: string
          created_at?: string
          description?: string | null
          id?: string
          reason?: string
          reporter_id?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string | null
        }
        Relationships: []
      }
      daily_quests: {
        Row: {
          active: boolean
          code: string
          created_at: string
          description: string | null
          goal: number
          icon: string | null
          id: string
          title: string
          xp_reward: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          code: string
          created_at?: string
          description?: string | null
          goal?: number
          icon?: string | null
          id?: string
          title: string
          xp_reward?: number
        }
        Update: {
          active?: boolean
          code?: string
          created_at?: string
          description?: string | null
          goal?: number
          icon?: string | null
          id?: string
          title?: string
          xp_reward?: number
        }
        Relationships: []
      }
      featured_content: {
        Row: {
          backdrop_path: string | null
          content_id: number
          content_type: string
          created_at: string
          created_by: string | null
          description: string | null
          end_date: string | null
          id: string
          is_active: boolean | null
          poster_path: string | null
          priority: number | null
          start_date: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          backdrop_path?: string | null
          content_id: number
          content_type: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          end_date?: string | null
          id?: string
          is_active?: boolean | null
          poster_path?: string | null
          priority?: number | null
          start_date?: string | null
          title: string
        }
        Update: {
          backdrop_path?: string | null
          content_id?: number
          content_type?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          end_date?: string | null
          id?: string
          is_active?: boolean | null
          poster_path?: string | null
          priority?: number | null
          start_date?: string | null
          title?: string
        }
        Relationships: []
      }
      ip_bans: {
        Row: {
          banned_at: string
          banned_by: string | null
          created_at: string
          expires_at: string | null
          id: string
          ip_address: string
          is_permanent: boolean | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          banned_at?: string
          banned_by?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          ip_address: string
          is_permanent?: boolean | null
          reason: string
        }
        Update: {
          banned_at?: string
          banned_by?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          ip_address?: string
          is_permanent?: boolean | null
          reason?: string
        }
        Relationships: []
      }
      notification_preferences: {
        Row: {
          created_at: string
          discord_dm_enabled: boolean
          id: string
          in_app_enabled: boolean
          new_releases: boolean
          new_seasons: boolean
          social_activity: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          discord_dm_enabled?: boolean
          id?: string
          in_app_enabled?: boolean
          new_releases?: boolean
          new_seasons?: boolean
          social_activity?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          discord_dm_enabled?: boolean
          id?: string
          in_app_enabled?: boolean
          new_releases?: boolean
          new_seasons?: boolean
          social_activity?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          content_id: number | null
          content_type: string | null
          created_at: string
          id: string
          is_read: boolean
          message: string | null
          poster_path: string | null
          title: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content_id?: number | null
          content_type?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string | null
          poster_path?: string | null
          title: string
          type?: string
          user_id: string
        }
        Update: {
          content_id?: number | null
          content_type?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string | null
          poster_path?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      notified_movies: {
        Row: {
          id: string
          notified_at: string
          title: string
          tmdb_id: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          notified_at?: string
          title: string
          tmdb_id: number
        }
        Update: {
          id?: string
          notified_at?: string
          title?: string
          tmdb_id?: number
        }
        Relationships: []
      }
      notified_tv: {
        Row: {
          id: string
          notified_at: string
          season_number: number
          title: string
          tmdb_id: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          notified_at?: string
          season_number: number
          title: string
          tmdb_id: number
        }
        Update: {
          id?: string
          notified_at?: string
          season_number?: number
          title?: string
          tmdb_id?: number
        }
        Relationships: []
      }
      party_voice_signals: {
        Row: {
          created_at: string
          id: string
          kind: string
          party_id: string
          payload: NonNullable<Json>
          recipient_id: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kind: string
          party_id: string
          payload?: NonNullable<Json>
          recipient_id: string
          sender_id: string
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          party_id?: string
          payload?: NonNullable<Json>
          recipient_id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "party_voice_signals_party_id_fkey"
            columns: ["party_id"]
            isOneToOne: false
            referencedRelation: "watch_parties"
            referencedColumns: ["id"]
          },
        ]
      }
      pending_changelogs: {
        Row: {
          changes: string[]
          created_at: string
          id: string
          is_announcement: boolean
          is_published: boolean
          published_at: string | null
          site_visible: boolean
          type: string
          version: string | null
        }
        ComputedFields: never
        Insert: {
          changes?: string[]
          created_at?: string
          id?: string
          is_announcement?: boolean
          is_published?: boolean
          published_at?: string | null
          site_visible?: boolean
          type?: string
          version?: string | null
        }
        Update: {
          changes?: string[]
          created_at?: string
          id?: string
          is_announcement?: boolean
          is_published?: boolean
          published_at?: string | null
          site_visible?: boolean
          type?: string
          version?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          accent_color: string | null
          avatar_url: string | null
          banner_url: string | null
          bio: string | null
          created_at: string
          discord_user_id: string | null
          display_name: string | null
          email: string | null
          id: string
          theme_preference: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accent_color?: string | null
          avatar_url?: string | null
          banner_url?: string | null
          bio?: string | null
          created_at?: string
          discord_user_id?: string | null
          display_name?: string | null
          email?: string | null
          id: string
          theme_preference?: string | null
          updated_at?: string
        }
        Update: {
          accent_color?: string | null
          avatar_url?: string | null
          banner_url?: string | null
          bio?: string | null
          created_at?: string
          discord_user_id?: string | null
          display_name?: string | null
          email?: string | null
          id?: string
          theme_preference?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      reviews: {
        Row: {
          content_id: number
          content_type: string
          created_at: string
          id: string
          is_approved: boolean | null
          rating: number
          review_text: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content_id: number
          content_type: string
          created_at?: string
          id?: string
          is_approved?: boolean | null
          rating: number
          review_text?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          content_id?: number
          content_type?: string
          created_at?: string
          id?: string
          is_approved?: boolean | null
          rating?: number
          review_text?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      shared_watchlist_items: {
        Row: {
          added_at: string
          added_by: string
          content_id: number
          content_type: string
          id: string
          poster_path: string | null
          title: string
          watchlist_id: string
        }
        ComputedFields: never
        Insert: {
          added_at?: string
          added_by: string
          content_id: number
          content_type: string
          id?: string
          poster_path?: string | null
          title: string
          watchlist_id: string
        }
        Update: {
          added_at?: string
          added_by?: string
          content_id?: number
          content_type?: string
          id?: string
          poster_path?: string | null
          title?: string
          watchlist_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shared_watchlist_items_watchlist_id_fkey"
            columns: ["watchlist_id"]
            isOneToOne: false
            referencedRelation: "shared_watchlists"
            referencedColumns: ["id"]
          },
        ]
      }
      shared_watchlist_members: {
        Row: {
          id: string
          joined_at: string
          role: string
          user_id: string
          watchlist_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          joined_at?: string
          role?: string
          user_id: string
          watchlist_id: string
        }
        Update: {
          id?: string
          joined_at?: string
          role?: string
          user_id?: string
          watchlist_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shared_watchlist_members_watchlist_id_fkey"
            columns: ["watchlist_id"]
            isOneToOne: false
            referencedRelation: "shared_watchlists"
            referencedColumns: ["id"]
          },
        ]
      }
      shared_watchlists: {
        Row: {
          created_at: string
          created_by: string
          description: string | null
          id: string
          is_public: boolean
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          is_public?: boolean
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          is_public?: boolean
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_achievements: {
        Row: {
          achievement_id: string
          id: string
          unlocked_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          achievement_id: string
          id?: string
          unlocked_at?: string
          user_id: string
        }
        Update: {
          achievement_id?: string
          id?: string
          unlocked_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_achievements_achievement_id_fkey"
            columns: ["achievement_id"]
            isOneToOne: false
            referencedRelation: "achievements"
            referencedColumns: ["id"]
          },
        ]
      }
      user_bans: {
        Row: {
          banned_at: string
          banned_by: string | null
          expires_at: string | null
          id: string
          ip_address: string | null
          is_permanent: boolean | null
          reason: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          banned_at?: string
          banned_by?: string | null
          expires_at?: string | null
          id?: string
          ip_address?: string | null
          is_permanent?: boolean | null
          reason: string
          user_id: string
        }
        Update: {
          banned_at?: string
          banned_by?: string | null
          expires_at?: string | null
          id?: string
          ip_address?: string | null
          is_permanent?: boolean | null
          reason?: string
          user_id?: string
        }
        Relationships: []
      }
      user_daily_quests: {
        Row: {
          completed: boolean
          goal: number
          id: string
          progress: number
          quest_code: string
          quest_date: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          goal?: number
          id?: string
          progress?: number
          quest_code: string
          quest_date?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          completed?: boolean
          goal?: number
          id?: string
          progress?: number
          quest_code?: string
          quest_date?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_favorites: {
        Row: {
          content_type: string
          created_at: string
          id: string
          last_known_seasons: number | null
          notified: boolean
          poster_path: string | null
          release_date: string | null
          title: string
          tmdb_id: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content_type?: string
          created_at?: string
          id?: string
          last_known_seasons?: number | null
          notified?: boolean
          poster_path?: string | null
          release_date?: string | null
          title: string
          tmdb_id: number
          user_id: string
        }
        Update: {
          content_type?: string
          created_at?: string
          id?: string
          last_known_seasons?: number | null
          notified?: boolean
          poster_path?: string | null
          release_date?: string | null
          title?: string
          tmdb_id?: number
          user_id?: string
        }
        Relationships: []
      }
      user_follows: {
        Row: {
          created_at: string
          follower_id: string
          following_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          follower_id: string
          following_id: string
          id?: string
        }
        Update: {
          created_at?: string
          follower_id?: string
          following_id?: string
          id?: string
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
        ComputedFields: never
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
      user_statistics: {
        Row: {
          comments_count: number | null
          id: string
          movies_watched: number | null
          reviews_count: number | null
          total_watch_time: number | null
          tv_shows_watched: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          comments_count?: number | null
          id?: string
          movies_watched?: number | null
          reviews_count?: number | null
          total_watch_time?: number | null
          tv_shows_watched?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          comments_count?: number | null
          id?: string
          movies_watched?: number | null
          reviews_count?: number | null
          total_watch_time?: number | null
          tv_shows_watched?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_xp: {
        Row: {
          current_streak: number
          id: string
          last_activity_date: string | null
          level: number
          longest_streak: number
          total_xp: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          current_streak?: number
          id?: string
          last_activity_date?: string | null
          level?: number
          longest_streak?: number
          total_xp?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          current_streak?: number
          id?: string
          last_activity_date?: string | null
          level?: number
          longest_streak?: number
          total_xp?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      viewer_profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          id: string
          is_kids: boolean
          name: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          id?: string
          is_kids?: boolean
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          id?: string
          is_kids?: boolean
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      watch_parties: {
        Row: {
          content_id: number
          content_type: string
          created_at: string
          current_time_seconds: number | null
          ended_at: string | null
          host_id: string
          id: string
          invite_code: string
          is_active: boolean
          is_playing: boolean | null
          max_participants: number | null
          poster_path: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          content_id: number
          content_type?: string
          created_at?: string
          current_time_seconds?: number | null
          ended_at?: string | null
          host_id: string
          id?: string
          invite_code?: string
          is_active?: boolean
          is_playing?: boolean | null
          max_participants?: number | null
          poster_path?: string | null
          title: string
        }
        Update: {
          content_id?: number
          content_type?: string
          created_at?: string
          current_time_seconds?: number | null
          ended_at?: string | null
          host_id?: string
          id?: string
          invite_code?: string
          is_active?: boolean
          is_playing?: boolean | null
          max_participants?: number | null
          poster_path?: string | null
          title?: string
        }
        Relationships: []
      }
      watch_party_messages: {
        Row: {
          created_at: string
          id: string
          message: string
          message_type: string | null
          party_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message: string
          message_type?: string | null
          party_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          message_type?: string | null
          party_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "watch_party_messages_party_id_fkey"
            columns: ["party_id"]
            isOneToOne: false
            referencedRelation: "watch_parties"
            referencedColumns: ["id"]
          },
        ]
      }
      watch_party_participants: {
        Row: {
          id: string
          is_active: boolean | null
          joined_at: string
          party_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          is_active?: boolean | null
          joined_at?: string
          party_id: string
          user_id: string
        }
        Update: {
          id?: string
          is_active?: boolean | null
          joined_at?: string
          party_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "watch_party_participants_party_id_fkey"
            columns: ["party_id"]
            isOneToOne: false
            referencedRelation: "watch_parties"
            referencedColumns: ["id"]
          },
        ]
      }
      watch_progress: {
        Row: {
          duration_seconds: number
          episode: number | null
          id: string
          media_type: string
          poster_path: string | null
          progress_seconds: number
          season: number | null
          title: string | null
          tmdb_id: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          duration_seconds?: number
          episode?: number | null
          id?: string
          media_type: string
          poster_path?: string | null
          progress_seconds?: number
          season?: number | null
          title?: string | null
          tmdb_id: number
          updated_at?: string
          user_id: string
        }
        Update: {
          duration_seconds?: number
          episode?: number | null
          id?: string
          media_type?: string
          poster_path?: string | null
          progress_seconds?: number
          season?: number | null
          title?: string | null
          tmdb_id?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      watchlists: {
        Row: {
          added_at: string
          content_id: number
          content_type: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          added_at?: string
          content_id: number
          content_type: string
          id?: string
          user_id: string
        }
        Update: {
          added_at?: string
          content_id?: number
          content_type?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      my_ban_status: {
        Row: {
          banned_at: string | null
          expires_at: string | null
          id: string | null
          is_permanent: boolean | null
          reason: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          banned_at?: string | null
          expires_at?: string | null
          id?: string | null
          is_permanent?: boolean | null
          reason?: string | null
          user_id?: string | null
        }
        Update: {
          banned_at?: string | null
          expires_at?: string | null
          id?: string | null
          is_permanent?: boolean | null
          reason?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      public_profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          created_at: string | null
          display_name: string | null
          id: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string | null
          display_name?: string | null
          id?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string | null
          display_name?: string | null
          id?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      can_access_party: { Args: { _party_id: string }; Returns: boolean }
      complete_daily_quest: { Args: { _code: string }; Returns: Json }
      get_leaderboard: {
        Args: { _limit?: number; _mode?: string }
        Returns: {
          avatar_url: string
          current_streak: number
          display_name: string
          level: number
          total_xp: number
          user_id: string
        }[]
      }
      get_public_follow_counts: {
        Args: { _user_id: string }
        Returns: {
          followers_count: number
          following_count: number
          user_id: string
        }[]
      }
      get_public_user_achievements: {
        Args: { _user_id: string }
        Returns: {
          achievement_id: string
          unlocked_at: string
        }[]
      }
      get_public_user_statistics: {
        Args: { _user_id: string }
        Returns: {
          comments_count: number
          movies_watched: number
          reviews_count: number
          tv_shows_watched: number
          user_id: string
        }[]
      }
      get_public_user_xp: {
        Args: { _user_id: string }
        Returns: {
          current_streak: number
          level: number
          longest_streak: number
          total_xp: number
          user_id: string
        }[]
      }
      get_user_email: { Args: { _user_id: string }; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      join_watch_party: { Args: { _invite_code: string }; Returns: string }
      progress_daily_quest: {
        Args: { _code: string; _user_id: string }
        Returns: Json
      }
      record_live_tv_visit: { Args: Record<PropertyKey, never>; Returns: Json }
      sync_user_stats_and_achievements: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      track_daily_activity: { Args: Record<PropertyKey, never>; Returns: Json }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user" | "super_admin"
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
      app_role: ["admin", "moderator", "user", "super_admin"],
    },
  },
} as const

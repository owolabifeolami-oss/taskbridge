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
            applications: {
                Row: {
                    bid_amount: number
                    cover_letter: string
                    created_at: string
                    estimated_days: number | null
                    id: string
                    provider_id: string
                    status: Database["public"]["Enums"]["application_status"]
                    task_id: string
                    updated_at: string
                }
                Insert: {
                    bid_amount: number
                    cover_letter: string
                    created_at?: string
                    estimated_days?: number | null
                    id?: string
                    provider_id: string
                    status?: Database["public"]["Enums"]["application_status"]
                    task_id: string
                    updated_at?: string
                }
                Update: {
                    bid_amount?: number
                    cover_letter?: string
                    created_at?: string
                    estimated_days?: number | null
                    id?: string
                    provider_id?: string
                    status?: Database["public"]["Enums"]["application_status"]
                    task_id?: string
                    updated_at?: string
                }
                Relationships: [
                    {
                        foreignKeyName: "applications_task_id_fkey"
                        columns: ["task_id"]
                        isOneToOne: false
                        referencedRelation: "tasks"
                        referencedColumns: ["id"]
                    },
                ]
            }
            milestones: {
                Row: {
                    id: string
                    task_id: string | null
                    title: string | null
                    amount: number | null
                    status: string | null
                    created_at: string
                }
                Insert: {
                    id?: string
                    task_id?: string | null
                    title?: string | null
                    amount?: number | null
                    status?: string | null
                    created_at?: string
                }
                Update: {
                    id?: string
                    task_id?: string | null
                    title?: string | null
                    amount?: number | null
                    status?: string | null
                    created_at?: string
                }
                Relationships: [
                    {
                        foreignKeyName: "milestones_task_id_fkey"
                        columns: ["task_id"]
                        isOneToOne: false
                        referencedRelation: "tasks"
                        referencedColumns: ["id"]
                    },
                ]
            },
            disputes: {
                Row: {
                    id: string
                    task_id: string | null
                    opened_by: string | null
                    reason: string | null
                    status: string | null
                    resolution: string | null
                    created_at: string
                    updated_at: string
                }
                Insert: {
                    id?: string
                    task_id?: string | null
                    opened_by?: string | null
                    reason?: string | null
                    status?: string | null
                    resolution?: string | null
                    created_at?: string
                    updated_at?: string
                }
                Update: {
                    id?: string
                    task_id?: string | null
                    opened_by?: string | null
                    reason?: string | null
                    status?: string | null
                    resolution?: string | null
                    created_at?: string
                    updated_at?: string
                }
                Relationships: [
                    {
                        foreignKeyName: "disputes_task_id_fkey"
                        columns: ["task_id"]
                        isOneToOne: false
                        referencedRelation: "tasks"
                        referencedColumns: ["id"]
                    },
                ]
            },
            badges: {
                Row: {
                    created_at: string
                    description: string
                    icon: string
                    id: string
                    name: string
                    slug: string
                    tier: string
                }
                Insert: {
                    created_at?: string
                    description: string
                    icon: string
                    id?: string
                    name: string
                    slug: string
                    tier?: string
                }
                Update: {
                    created_at?: string
                    description?: string
                    icon?: string
                    id?: string
                    name?: string
                    slug?: string
                    tier?: string
                }
                Relationships: []
            }
            categories: {
                Row: {
                    color: string | null
                    created_at: string
                    description: string | null
                    icon: string | null
                    id: string
                    name: string
                    slug: string
                    sort_order: number
                }
                Insert: {
                    color?: string | null
                    created_at?: string
                    description?: string | null
                    icon?: string | null
                    id?: string
                    name: string
                    slug: string
                    sort_order?: number
                }
                Update: {
                    color?: string | null
                    created_at?: string
                    description?: string | null
                    icon?: string | null
                    id?: string
                    name?: string
                    slug?: string
                    sort_order?: number
                }
                Relationships: []
            }
            escrow_transactions: {
                Row: {
                    amount: number
                    client_id: string
                    created_at: string
                    funded_at: string | null
                    id: string
                    platform_fee: number
                    provider_id: string
                    refunded_at: string | null
                    released_at: string | null
                    status: Database["public"]["Enums"]["escrow_status"]
                    stripe_payment_intent_id: string | null
                    task_id: string
                    updated_at: string
                }
                Insert: {
                    amount: number
                    client_id: string
                    created_at?: string
                    funded_at?: string | null
                    id?: string
                    platform_fee?: number
                    provider_id: string
                    refunded_at?: string | null
                    released_at?: string | null
                    status?: Database["public"]["Enums"]["escrow_status"]
                    stripe_payment_intent_id?: string | null
                    task_id: string
                    updated_at?: string
                }
                Update: {
                    amount?: number
                    client_id?: string
                    created_at?: string
                    funded_at?: string | null
                    id?: string
                    platform_fee?: number
                    provider_id?: string
                    refunded_at?: string | null
                    released_at?: string | null
                    status?: Database["public"]["Enums"]["escrow_status"]
                    stripe_payment_intent_id?: string | null
                    task_id?: string
                    updated_at?: string
                }
                Relationships: [
                    {
                        foreignKeyName: "escrow_transactions_task_id_fkey"
                        columns: ["task_id"]
                        isOneToOne: true
                        referencedRelation: "tasks"
                        referencedColumns: ["id"]
                    },
                ]
            }
            messages: {
                Row: {
                    body: string
                    created_at: string
                    id: string
                    read_at: string | null
                    recipient_id: string
                    sender_id: string
                    task_id: string
                }
                Insert: {
                    body: string
                    created_at?: string
                    id?: string
                    read_at?: string | null
                    recipient_id: string
                    sender_id: string
                    task_id: string
                }
                Update: {
                    body?: string
                    created_at?: string
                    id?: string
                    read_at?: string | null
                    recipient_id?: string
                    sender_id?: string
                    task_id?: string
                }
                Relationships: [
                    {
                        foreignKeyName: "messages_task_id_fkey"
                        columns: ["task_id"]
                        isOneToOne: false
                        referencedRelation: "tasks"
                        referencedColumns: ["id"]
                    },
                ]
            }
            notifications: {
                Row: {
                    body: string | null
                    created_at: string
                    id: string
                    link: string | null
                    read_at: string | null
                    title: string
                    type: Database["public"]["Enums"]["notification_type"]
                    user_id: string
                }
                Insert: {
                    body?: string | null
                    created_at?: string
                    id?: string
                    link?: string | null
                    read_at?: string | null
                    title: string
                    type: Database["public"]["Enums"]["notification_type"]
                    user_id: string
                }
                Update: {
                    body?: string | null
                    created_at?: string
                    id?: string
                    link?: string | null
                    read_at?: string | null
                    title?: string
                    type?: Database["public"]["Enums"]["notification_type"]
                    user_id?: string
                }
                Relationships: []
            }
            tbridge_users: {
                Row: {
                    avatar_url: string | null
                    bio: string | null
                    completed_jobs: number
                    created_at: string
                    full_name: string | null
                    headline: string | null
                    hourly_rate: number | null
                    id: string
                    is_provider: boolean
                    location: string | null
                    portfolio_urls: string[] | null
                    rating_avg: number
                    rating_count: number
                    skills: string[] | null
                    total_earned: number
                    updated_at: string
                    username: string | null
                }
                Insert: {
                    avatar_url?: string | null
                    bio?: string | null
                    completed_jobs?: number
                    created_at?: string
                    full_name?: string | null
                    headline?: string | null
                    hourly_rate?: number | null
                    id: string
                    is_provider?: boolean
                    location?: string | null
                    portfolio_urls?: string[] | null
                    rating_avg?: number
                    rating_count?: number
                    skills?: string[] | null
                    total_earned?: number
                    updated_at?: string
                    username?: string | null
                }
                Update: {
                    avatar_url?: string | null
                    bio?: string | null
                    completed_jobs?: number
                    created_at?: string
                    full_name?: string | null
                    headline?: string | null
                    hourly_rate?: number | null
                    id?: string
                    is_provider?: boolean
                    location?: string | null
                    portfolio_urls?: string[] | null
                    rating_avg?: number
                    rating_count?: number
                    skills?: string[] | null
                    total_earned?: number
                    updated_at?: string
                    username?: string | null
                }
                Relationships: []
            }
            reviews: {
                Row: {
                    author_id: string
                    comment: string | null
                    created_at: string
                    id: string
                    rating: number
                    subject_id: string
                    task_id: string
                }
                Insert: {
                    author_id: string
                    comment?: string | null
                    created_at?: string
                    id?: string
                    rating: number
                    subject_id: string
                    task_id: string
                }
                Update: {
                    author_id?: string
                    comment?: string | null
                    created_at?: string
                    id?: string
                    rating?: number
                    subject_id?: string
                    task_id?: string
                }
                Relationships: [
                    {
                        foreignKeyName: "reviews_task_id_fkey"
                        columns: ["task_id"]
                        isOneToOne: false
                        referencedRelation: "tasks"
                        referencedColumns: ["id"]
                    },
                ]
            }
            tasks: {
                Row: {
                    application_count: number
                    assigned_provider_id: string | null
                    budget_max: number | null
                    budget_min: number | null
                    budget_type: string
                    category_id: string | null
                    cancellation_reason: string | null
                    created_at: string
                    description: string
                    due_date: string | null
                    id: string
                    is_remote: boolean
                    location: string | null
                    media_urls: string[] | null
                    owner_id: string
                    status: Database["public"]["Enums"]["task_status"]
                    title: string
                    updated_at: string
                }
                Insert: {
                    application_count?: number
                    assigned_provider_id?: string | null
                    budget_max?: number | null
                    budget_min?: number | null
                    cancellation_reason?: string | null
                    budget_type?: string
                    category_id?: string | null
                    created_at?: string
                    description: string
                    due_date?: string | null
                    id?: string
                    is_remote?: boolean
                    location?: string | null
                    media_urls?: string[] | null
                    owner_id: string
                    status?: Database["public"]["Enums"]["task_status"]
                    title: string
                    updated_at?: string
                }
                Update: {
                    application_count?: number
                    assigned_provider_id?: string | null
                    budget_max?: number | null
                    budget_min?: number | null
                    budget_type?: string
                    category_id?: string | null
                    created_at?: string
                    description?: string
                    due_date?: string | null
                    id?: string
                    is_remote?: boolean
                    location?: string | null
                    media_urls?: string[] | null
                    cancellation_reason?: string | null
                    owner_id?: string
                    status?: Database["public"]["Enums"]["task_status"]
                    title?: string
                    updated_at?: string
                }
                Relationships: [
                    {
                        foreignKeyName: "tasks_category_id_fkey"
                        columns: ["category_id"]
                        isOneToOne: false
                        referencedRelation: "categories"
                        referencedColumns: ["id"]
                    },
                ]
            }
            user_badges: {
                Row: {
                    awarded_at: string
                    badge_id: string
                    id: string
                    user_id: string
                }
                Insert: {
                    awarded_at?: string
                    badge_id: string
                    id?: string
                    user_id: string
                }
                Update: {
                    awarded_at?: string
                    badge_id?: string
                    id?: string
                    user_id?: string
                }
                Relationships: [
                    {
                        foreignKeyName: "user_badges_badge_id_fkey"
                        columns: ["badge_id"]
                        isOneToOne: false
                        referencedRelation: "badges"
                        referencedColumns: ["id"]
                    },
                ]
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
            [_ in never]: never
        }
        Functions: {
            has_role: {
                Args: {
                    _role: Database["public"]["Enums"]["app_role"]
                    _user_id: string
                }
                Returns: boolean
            }
        }
        Enums: {
            app_role: "admin" | "moderator" | "user"
            application_status:
            | "pending"
            | "shortlisted"
            | "accepted"
            | "rejected"
            | "withdrawn"
            escrow_status: "pending" | "funded" | "released" | "refunded" | "disputed"
            notification_type:
            | "application"
            | "message"
            | "task_update"
            | "payment"
            | "review"
            | "badge"
            task_status:
            | "open"
            | "in_review"
            | "assigned"
            | "funded"
            | "in_progress"
            | "completed"
            | "cancelled"
            | "disputed"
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
            app_role: ["admin", "moderator", "user"],
            application_status: [
                "pending",
                "shortlisted",
                "accepted",
                "rejected",
                "withdrawn",
            ],
            escrow_status: ["pending", "funded", "released", "refunded", "disputed"],
            notification_type: [
                "application",
                "message",
                "task_update",
                "payment",
                "review",
                "badge",
            ],
            task_status: [
                "open",
                "in_review",
                "assigned",
                "funded",
                "in_progress",
                "completed",
                "cancelled",
                "disputed",
            ],
        },
    },
} as const

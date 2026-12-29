export type Language = 'en' | 'te' | 'kn' | 'hi';

export interface Farmer {
  id: number;
  name: string;
  mobile: string;
  state: string;
  district: string;
  village: string;
  land_size_acres: number;
  farming_type: string;
  farmer_category: 'individual' | 'group' | string;
  owns_land: 'yes' | 'no' | 'unsure' | string;
  has_bank_account: 'yes' | 'no' | 'unsure' | string;
  preferred_language: Language;
  is_demo?: number;
  created_at?: string;
  updated_at?: string;
}

export interface EligibilityCriterion {
  id: number;
  scheme_id: number;
  field: string;
  operator: string;
  value: string;
  description: string;
  is_mandatory: number;
  verification_note: string;
}

export interface RequiredDocument {
  id: number;
  scheme_id: number;
  doc_key: string;
  doc_name: string;
  description: string;
  is_mandatory: number;
  localized?: Record<string, { doc_name?: string; description?: string }>;
}

export interface ApplicationStep {
  id: number;
  scheme_id: number;
  step_number: number;
  title: string;
  description: string;
  localized?: Record<string, { title?: string; description?: string }>;
}

export interface Scheme {
  id: number;
  slug: string;
  name: string;
  short_name: string;
  category: string;
  ministry: string;
  level: string;
  states_applicable: string;
  description: string;
  simple_summary: string;
  benefits: string;
  official_url: string;
  source_name: string;
  last_verified_date: string;
  is_verified: boolean;
  is_recently_added: boolean;
  demo_note: string;
  icon: string;
  accent_color: string;
  localized: Record<
    string,
    {
      name?: string;
      simple_summary?: string;
      benefits?: string;
      description?: string;
    }
  >;
  eligibility_criteria: EligibilityCriterion[];
  required_documents: RequiredDocument[];
  application_steps: ApplicationStep[];
}

export interface SavedScheme {
  id: number;
  farmer_id: number;
  scheme_id: number;
  status: 'saved' | 'in_progress' | 'applied';
  checklist: Record<string, boolean>;
  notes: string;
  updated_at: string;
  slug?: string;
  name?: string;
  short_name?: string;
  category?: string;
  official_url?: string;
  simple_summary?: string;
  accent_color?: string;
  icon?: string;
}

export interface NotificationItem {
  id: number;
  title: string;
  message: string;
  type: 'new_scheme' | 'deadline' | 'announcement' | 'reminder';
  scheme_id: number | null;
  state: string;
  is_demo: boolean;
  created_at: string;
  localized: Record<string, { title?: string; message?: string }>;
}

export interface EligibilityResultItem {
  scheme_id: number;
  slug: string;
  name: string;
  short_name: string;
  category: string;
  official_url: string;
  source_name: string;
  last_verified_date: string;
  status: 'potentially_eligible' | 'more_info_required' | 'not_eligible';
  summary_reason: string;
  satisfied_conditions: string[];
  failed_conditions: string[];
  verify_conditions: string[];
  required_documents: RequiredDocument[];
  application_steps: ApplicationStep[];
  disclaimer: string;
}

export interface EligibilityResponse {
  evaluated_at: string;
  farmer_inputs: Record<string, unknown>;
  counts: {
    potentially_eligible: number;
    more_info_required: number;
    not_eligible: number;
    total: number;
  };
  disclaimer: string;
  results: {
    potentially_eligible: EligibilityResultItem[];
    more_info_required: EligibilityResultItem[];
    not_eligible: EligibilityResultItem[];
  };
}

export interface ChatSource {
  title: string;
  url: string;
}

export interface ChatMessage {
  id?: number;
  role: 'user' | 'assistant';
  message: string;
  language?: string;
  sources?: ChatSource[];
  provider?: string;
  created_at?: string;
}

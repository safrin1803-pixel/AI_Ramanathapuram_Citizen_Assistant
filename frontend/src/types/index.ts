export interface UserProfile {
  id?: number;
  user_id?: number;
  state?: string;
  district?: string;
  taluk?: string;
  village_or_town?: string;
  area_type?: 'rural' | 'urban' | string;
  age?: number;
  gender?: 'male' | 'female' | 'transgender' | 'other' | 'prefer_not_to_say' | string;
  occupation?: string;
  is_student?: boolean;
  education_level?: string;
  community?: string;
  social_category?: string;
  annual_income?: number;
  is_disabled?: boolean;
  is_differently_abled?: boolean;
  disability_percentage?: number;
  has_patta_land?: boolean;
  land_area_acres?: number;
  land_holding_acres?: number;
  farmer_type?: string;
  is_farmer?: boolean;
  is_marine_fisherman?: boolean;
  is_fisherman?: boolean;
  has_fishing_vessel?: boolean;
  vessel_type?: string;
  has_biometric_id?: boolean;
  marital_status?: string;
  is_women_head_of_family?: boolean;
}

export interface UserPreference {
  id?: number;
  user_id?: number;
  interface_language?: 'ta' | 'en' | string;
  response_language?: 'match_input' | 'ta' | 'en' | 'interface' | string;
  response_language_mode?: 'match_input' | 'ta' | 'en' | 'interface' | string;
  voice_input_language?: string;
  auto_read_aloud?: boolean;
  hands_free_mode?: boolean;
  speech_voice_rate?: number;
}

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: 'citizen' | 'admin';
  is_active: boolean;
  created_at: string;
  profile?: UserProfile;
  preference?: UserPreference;
}

export interface SchemeRule {
  id: number;
  rule_key: string;
  operator: string;
  value: string;
  is_mandatory: boolean;
  description_en: string;
  description_ta: string;
}

export interface SchemeDocument {
  id: number;
  document_name_en: string;
  document_name_ta: string;
  is_mandatory: boolean;
  issuing_authority_en?: string;
  issuing_authority_ta?: string;
  how_to_obtain_en?: string;
  how_to_obtain_ta?: string;
  digital_availability: 'online' | 'offline' | 'esevai' | 'digilocker';
}

export interface SchemeStep {
  id: number;
  step_number: number;
  title_en: string;
  title_ta: string;
  description_en: string;
  description_ta: string;
  action_url?: string;
}

export interface Scheme {
  id: string;
  slug: string;
  official_name_en: string;
  name_ta: string;
  short_description_en: string;
  short_description_ta: string;
  detailed_description_en?: string;
  detailed_description_ta?: string;
  category: string;
  subcategory?: string;
  government_level?: 'central' | 'state' | 'district' | 'Central' | 'State' | 'District' | string;
  financial_benefit_amount?: number | string;
  financial_benefit_currency?: string;
  benefit_type?: string;
  benefit_frequency?: string;
  financial_benefit_desc_en?: string;
  financial_benefit_desc_ta?: string;
  non_financial_benefit_en?: string;
  non_financial_benefit_ta?: string;
  target_beneficiaries?: string;
  official_application_url?: string;
  application_portal_url?: string;
  offline_application_office_ta?: string;
  offline_application_office_en?: string;
  source_url: string;
  last_verified_date?: string;
  verification_status?: 'verified' | 'pending_review' | 'stale' | string;
  is_active: boolean;
  disclaimer_en?: string;
  disclaimer_ta?: string;
  target_groups_json?: string;
  rules?: SchemeRule[];
  eligibility_rules?: SchemeRule[];
  application_fees?: string;
  source_name?: string;
  geographic_scope?: string;
  districts?: string[];
  documents?: SchemeDocument[];
  steps?: SchemeStep[];
}

export interface CategoryInfo {
  id?: string;
  key?: string;
  title_ta?: string;
  title_en?: string;
  name_ta?: string;
  name_en?: string;
  icon?: string;
  description_ta?: string;
  description_en?: string;
  scheme_count?: number;
  count?: number;
}

export interface EligibilityResult {
  scheme_id: string;
  scheme_title_en: string;
  scheme_title_ta: string;
  status: 'eligible' | 'needs_info' | 'ineligible';
  match_percentage: number;
  reasons: string[];
  missing_fields: string[];
  official_disclaimer_en: string;
  official_disclaimer_ta: string;
}

export interface ChatSource {
  title?: string;
  title_en?: string;
  title_ta?: string;
  source_url?: string;
  url?: string;
  last_verified_date?: string;
  department?: string;
  category?: string;
}

export interface ChatMessage {
  id?: number | string;
  session_id?: string;
  role?: 'user' | 'assistant';
  sender?: 'user' | 'assistant';
  content: string;
  language_detected?: string;
  detected_language?: string;
  response_language?: string;
  sources?: ChatSource[];
  citations?: ChatSource[];
  suggested_questions?: string[];
  speech_text?: string;
  matched_scheme_slugs?: string[];
  timestamp?: string;
  created_at?: string;
  voice_input_used?: boolean;
}

export interface ServiceDocumentItem {
  name_en: string;
  name_ta: string;
  why_needed_en?: string;
  why_needed_ta?: string;
  condition_en?: string;
  condition_ta?: string;
  formats?: string;
  max_size?: string;
  is_mandatory?: boolean;
}

export interface ServiceStepItem {
  step_number: number;
  title_en: string;
  title_ta: string;
  desc_en: string;
  desc_ta: string;
}

export interface GovernmentServiceItem {
  id: string;
  service_code?: string;
  title_en?: string;
  title_ta?: string;
  service_name_en?: string;
  service_name_ta?: string;
  category?: string;
  department_id?: string;
  department_en?: string;
  department_ta?: string;
  description_en?: string;
  description_ta?: string;
  purpose_en?: string;
  purpose_ta?: string;
  online_steps_json?: string;
  mandatory_documents_json?: string;
  conditional_documents_json?: string;
  physical_application_en?: string;
  physical_application_ta?: string;
  required_documents_json?: string;
  required_documents_en?: string[];
  required_documents_ta?: string[];
  processing_time_days?: number;
  turnaround_days?: number;
  official_fee_inr?: number;
  service_fee?: number;
  is_online_available?: boolean;
  online_portal_url?: string;
  official_url?: string;
  offline_office_type?: string;
  validity_period?: string;
  helpline_numbers?: string;
  source_url?: string;
  last_verified_date?: string;
  data_confidence?: string;
  troubleshooting_next_step_en?: string;
  troubleshooting_next_step_ta?: string;
}

export interface DepartmentItem {
  id: string;
  code?: string;
  name_en?: string;
  name_ta?: string;
  department_name_en?: string;
  department_name_ta?: string;
  category?: string;
  head_officer_title_en?: string;
  head_officer_title_ta?: string;
  officer_designation_en?: string;
  officer_designation_ta?: string;
  phone_number?: string;
  phone?: string;
  email?: string;
  helpline?: string;
  address_en?: string;
  address_ta?: string;
  taluk?: string;
  district?: string;
  pincode?: string;
  office_hours?: string;
  latitude?: number;
  longitude?: number;
  maps_query_url?: string;
  official_website?: string;
  services_offered_json?: string;
  source_info?: string;
  last_verified_date?: string;
  is_esevai_centre?: boolean;
  distance_km?: number | null;
}

export interface GrievanceItem {
  id: string;
  channel_name_en: string;
  channel_name_ta: string;
  authority_name_en: string;
  authority_name_ta: string;
  toll_free_number?: string;
  alternate_phone?: string;
  portal_url?: string;
  submission_method: string;
  description_en: string;
  description_ta: string;
  expected_resolution_days: number;
  how_to_submit_en?: string;
  how_to_submit_ta?: string;
  tips_en?: string;
  tips_ta?: string;
  office_location?: string;
  operational_schedule?: string;
}

export interface DisasterAlertItem {
  id: string;
  alert_type?: string;
  title_en: string;
  title_ta: string;
  severity: 'critical' | 'high' | 'moderate' | 'info' | string;
  category: string;
  is_simulation?: boolean;
  description_en: string;
  description_ta: string;
  issuing_authority_en?: string;
  issuing_authority_ta?: string;
  issued_at?: string;
  expires_at?: string;
  valid_until?: string;
  is_active: boolean;
  taluk_affected?: string;
  affected_taluks?: string[];
  affected_zone?: {
    center_lat: number;
    center_lng: number;
    radius_km: number;
  };
  user_inside_hazard_zone?: boolean;
  distance_to_epicenter_km?: number;
  advisory_ta?: string;
  advisory_en?: string;
  affected_areas_json?: string;
  emergency_contact_numbers_json?: string;
  emergency_contact_numbers?: string[];
  instructions_en?: string;
  instructions_ta?: string;
  dos_and_donts_en?: string[];
  dos_and_donts_ta?: string[];
  source_url?: string;
}

export interface SafeShelterItem {
  id: string;
  name_en: string;
  name_ta: string;
  taluk: string;
  address_en: string;
  address_ta: string;
  latitude: number;
  longitude: number;
  capacity: number;
  contact_person: string;
  contact_phone: string;
  facilities_en?: string[];
  facilities_ta?: string[];
  verified_source: string;
  last_verified: string;
  distance_km?: number;
}

export interface EmergencyContactItem {
  id: number;
  service_name_en: string;
  service_name_ta: string;
  department_agency: string;
  phone_number: string;
  toll_free?: string;
  operational_hours: string;
  area_coverage: string;
  priority_order: number;
}

export interface ChecklistItem {
  id: number;
  scheme_id: string;
  item_type?: string;
  item_identifier?: string;
  item_title_en?: string;
  item_title_ta?: string;
  document_name?: string;
  notes?: string;
  is_completed: boolean;
  completed_at?: string;
}

export interface AdminMetrics {
  total_schemes: number;
  active_schemes?: number;
  verified_schemes?: number;
  pending_schemes?: number;
  stale_schemes?: number;
  categories_count?: number;
  total_citizens_registered?: number;
  total_departments?: number;
  total_services?: number;
  total_feedbacks?: number;
  total_import_jobs?: number;
  verified_sources_percentage?: number;
  last_import_timestamp?: string;
  category_distribution?: Record<string, number>;
  data_sources?: string[];
  database_status?: string;
}

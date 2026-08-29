export type VerificationStatus = 'verified' | 'unverified' | 'ocr_warning' | 'uncertain' | 'confirmed_by_user';

export interface Profile {
  id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
  created_at: string;
}

export interface DocumentPage {
  id: string;
  document_id: string;
  page_number: number;
  image_url: string;
  extracted_text?: string;
  created_at: string;
}

export interface ExtractedField {
  id: string;
  document_id: string;
  page_id?: string;
  field_name: string;
  raw_value: string;
  normalized_value: string;
  confidence: number;
  source_text?: string;
  source_page?: number;
  verification_status: VerificationStatus;
  created_at: string;
}

export interface Person {
  id: string;
  document_id: string;
  name: string;
  name_english?: string;
  father_name?: string;
  mother_name?: string;
  husband_name?: string;
  relationship?: 'father' | 'husband' | 'mother' | 'unknown' | 'পিতা' | 'স্বামী' | 'মাতা';
  address?: string;
  village?: string;
  union?: string;
  upazila?: string;
  district?: string;
  verification_status: VerificationStatus;
  user_verified: boolean;
  created_at: string;
}

export interface LandParcel {
  id: string;
  document_id: string;
  dag_number: string;
  khatian_number: string;
  mouza: string;
  jl_number: string;
  land_classification: string;
  total_land: number;
  unit: string;
  normalized_land_decimal: number;
  village?: string;
  union?: string;
  upazila?: string;
  district?: string;
  survey_type?: string; // CS, SA, RS, BS, etc.
  verification_status: VerificationStatus;
  user_verified: boolean;
  created_at: string;
}

export interface OwnershipShare {
  id: string;
  document_id: string;
  person_id: string;
  parcel_id: string;
  share_fraction: string;
  share_percentage: number;
  calculated_land: number;
  unit: string;
  formula: string;
  verification_status: VerificationStatus;
  user_verified: boolean;
  created_at: string;
}

export interface Document {
  id: string;
  user_id: string;
  name: string;
  deed_number?: string;
  registration_number?: string;
  date_of_registration?: string;
  office_name?: string;
  mouza?: string;
  jl_number?: string;
  total_land_decimal: number;
  ocr_confidence: number;
  status: 'processing' | 'completed' | 'failed';
  ai_explanation?: string;
  warnings: string[];
  is_private: boolean;
  created_at: string;
  // UI-only computed fields or nested relations
  pages?: DocumentPage[];
  persons?: Person[];
  parcels?: LandParcel[];
  shares?: OwnershipShare[];
}

export interface SearchHistory {
  id: string;
  user_id: string;
  query: string;
  intent?: string;
  created_at: string;
}

export interface AnalysisWarning {
  id: string;
  document_id: string;
  type: 'ocr_error' | 'calculation_mismatch' | 'missing_info' | 'uncertainty';
  message: string;
  field_ref?: string;
  severity: 'low' | 'medium' | 'high';
  created_at: string;
}

export interface AuditLog {
  id: string;
  user_id?: string;
  action: string;
  entity_type: string;
  entity_id: string;
  metadata: any;
  created_at: string;
}

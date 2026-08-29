-- JOMI ANALYZER BD - SUPABASE POSTGRESQL SCHEMA

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- PROFILES
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- DOCUMENTS
CREATE TABLE documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  deed_number TEXT,
  registration_number TEXT,
  date_of_registration TEXT,
  office_name TEXT,
  mouza TEXT,
  jl_number TEXT,
  total_land_decimal DECIMAL DEFAULT 0,
  ocr_confidence INTEGER DEFAULT 0,
  status TEXT DEFAULT 'processing',
  ai_explanation TEXT,
  warnings TEXT[] DEFAULT '{}',
  is_private BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- DOCUMENT PAGES
CREATE TABLE document_pages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  document_id UUID REFERENCES documents ON DELETE CASCADE NOT NULL,
  page_number INTEGER NOT NULL,
  image_url TEXT NOT NULL,
  extracted_text TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- PERSONS
CREATE TABLE persons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  document_id UUID REFERENCES documents ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  name_english TEXT,
  father_name TEXT,
  mother_name TEXT,
  husband_name TEXT,
  relationship TEXT,
  address TEXT,
  village TEXT,
  union_name TEXT,
  upazila TEXT,
  district TEXT,
  verification_status TEXT DEFAULT 'unverified',
  user_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- LAND PARCELS
CREATE TABLE land_parcels (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  document_id UUID REFERENCES documents ON DELETE CASCADE NOT NULL,
  dag_number TEXT NOT NULL,
  khatian_number TEXT NOT NULL,
  mouza TEXT NOT NULL,
  jl_number TEXT NOT NULL,
  land_classification TEXT,
  total_land DECIMAL NOT NULL,
  unit TEXT NOT NULL,
  normalized_land_decimal DECIMAL NOT NULL,
  village TEXT,
  union_name TEXT,
  upazila TEXT,
  district TEXT,
  survey_type TEXT,
  verification_status TEXT DEFAULT 'unverified',
  user_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- OWNERSHIP SHARES
CREATE TABLE ownership_shares (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  document_id UUID REFERENCES documents ON DELETE CASCADE NOT NULL,
  person_id UUID REFERENCES persons ON DELETE CASCADE NOT NULL,
  parcel_id UUID REFERENCES land_parcels ON DELETE CASCADE NOT NULL,
  share_fraction TEXT NOT NULL,
  share_percentage DECIMAL NOT NULL,
  calculated_land DECIMAL NOT NULL,
  unit TEXT NOT NULL,
  formula TEXT,
  verification_status TEXT DEFAULT 'unverified',
  user_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- SEARCH HISTORY
CREATE TABLE search_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  query TEXT NOT NULL,
  intent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- AUDIT LOGS
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS POLICIES

-- Profiles: Users can only see their own profile
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Documents: Users can only see their own documents
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own documents" ON documents FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own documents" ON documents FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own documents" ON documents FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own documents" ON documents FOR DELETE USING (auth.uid() = user_id);

-- Document Pages, Persons, Land Parcels, Ownership Shares: Cascading RLS via documents
-- (Alternatively, use a function to check document ownership)
ALTER TABLE document_pages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Access pages via document" ON document_pages FOR ALL USING (
  EXISTS (SELECT 1 FROM documents WHERE id = document_pages.document_id AND user_id = auth.uid())
);

ALTER TABLE persons ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Access persons via document" ON persons FOR ALL USING (
  EXISTS (SELECT 1 FROM documents WHERE id = persons.document_id AND user_id = auth.uid())
);

ALTER TABLE land_parcels ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Access parcels via document" ON land_parcels FOR ALL USING (
  EXISTS (SELECT 1 FROM documents WHERE id = land_parcels.document_id AND user_id = auth.uid())
);

ALTER TABLE ownership_shares ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Access shares via document" ON ownership_shares FOR ALL USING (
  EXISTS (SELECT 1 FROM documents WHERE id = ownership_shares.document_id AND user_id = auth.uid())
);

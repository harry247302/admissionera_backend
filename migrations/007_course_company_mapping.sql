-- Links courses to companies (many-to-many).
-- One course can have many companies, and one company can be linked to many courses.
CREATE TABLE IF NOT EXISTS course_company_mapping (
  id SERIAL PRIMARY KEY,
  course_uuid UUID NOT NULL REFERENCES courses(uuid) ON DELETE CASCADE,
  company_uuid UUID NOT NULL REFERENCES university_reference_companies(uuid) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_course_company UNIQUE (course_uuid, company_uuid)
);

CREATE INDEX IF NOT EXISTS idx_course_company_course ON course_company_mapping (course_uuid);
CREATE INDEX IF NOT EXISTS idx_course_company_company ON course_company_mapping (company_uuid);

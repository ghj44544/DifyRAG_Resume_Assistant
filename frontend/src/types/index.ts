export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

export type DocType =
  | "job_requirement"
  | "resume_template"
  | "interview_question"
  | "skill_standard"
  | "other";

export interface Resume {
  id: number;
  file_name: string;
  original_file_name: string;
  file_type: string;
  file_path?: string;
  raw_text?: string;
  raw_text_preview?: string;
  extracted_info?: Record<string, unknown> | null;
  created_at: string;
  updated_at?: string;
}

export interface JobDescription {
  id: number;
  title: string;
  company?: string | null;
  jd_text?: string;
  extracted_info?: Record<string, unknown> | null;
  created_at: string;
  updated_at?: string;
}

export interface KnowledgeDocument {
  id: number;
  title: string;
  file_name?: string | null;
  file_path?: string | null;
  doc_type: DocType | string;
  chunk_count: number;
  vector_status: string;
  raw_text?: string;
  chunks?: KnowledgeChunk[];
  created_at: string;
  updated_at?: string;
}

export interface KnowledgeChunk {
  id: number;
  document_id: number;
  chunk_index: number;
  chunk_text: string;
  vector_id: string;
  metadata_json?: Record<string, unknown> | null;
  created_at: string;
}

export interface KnowledgeSearchResult {
  chunk_text: string;
  score: number;
  metadata: Record<string, unknown>;
}

export interface ResumeJobMatch {
  id?: number;
  match_id?: number;
  resume_id: number;
  job_id: number;
  retrieved_context?: RetrievedContext | string | null;
  match_score?: number | null;
  match_result?: Record<string, unknown> | null;
  missing_skills?: unknown[] | null;
  suggestions?: unknown[] | null;
  optimized_resume?: string | null;
  interview_questions?: unknown[] | null;
  created_at?: string;
  updated_at?: string;
}

export interface MatchAnalyzeResult extends ResumeJobMatch {
  match_id: number;
}

export interface RetrievedContext {
  job_requirement_context?: string;
  resume_template_context?: string;
  interview_question_context?: string;
  all_context?: string;
  [key: string]: unknown;
}

export interface DifyWorkflowStatus {
  workflow_type: string;
  configured: boolean;
}

export interface DifyStatus {
  base_url: string;
  workflows: DifyWorkflowStatus[];
}

export interface DifyWorkflowTestPayload {
  workflow_type: string;
  inputs: Record<string, unknown>;
  user?: string;
}

export interface DifyWorkflowTestResult {
  workflow_type: string;
  outputs: Record<string, unknown>;
}

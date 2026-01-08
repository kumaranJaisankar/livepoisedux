// Request payload for findMentor
export interface FindMentorRequest {
  user_id: number | string | null;
  username: string;
  query: string;
  condition: string;
  preferred_country: string;
  preferred_languages: string[];
  min_experience_years: number;
  top_k: number;
}

// Mentor match object in response
export interface MentorMatch {
  user_id: number;
  username: string;
  profile_id: number;
  full_name: string;
  prefix: string | null;
  suffix: string | null;
  avatarSeed?: string | null;
  availability?: string | null;
  country: string;
  injury_type: string;
  condition_details: string;
  stage_of_recovery: string;
  mentorship_goals: string;
  years_experience: number;
  match_confidence: number;
  badges: string[];
  overall_score: number;
  semantic_similarity: number;
  condition_match_score: number;
  about_me: string;
  personal_story: string;
}

// Metadata about the search
export interface FindMentorSearchMetadata {
  filters_applied: {
    country: string;
    min_exp: number;
  };
  top_match_score: number;
}

// Response from findMentor
export interface FindMentorResponse {
  query: string;
  total_mentors_scanned: number;
  matches: MentorMatch[];
  search_metadata: FindMentorSearchMetadata;
}

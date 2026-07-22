// Tier represents selectivity relative to the applicant's academic profile.
export type CollegeTier = 'Reach' | 'Target' | 'Safety';

// Status tracks where the application sits in the lifecycle.
export type CollegeStatus =
  | 'Considering'
  | 'In Progress'
  | 'Submitted'
  | 'Accepted'
  | 'Rejected';

/** Frontend model for a single college application entry. */
export interface CollegeApplication {
  id: string;           // extracted from DynamoDB SK: COLLEGE#<id>
  collegeName: string;
  tier: CollegeTier;
  status: CollegeStatus;
  portalUrl?: string;   // optional applicant portal link
  notes?: string;
  createdAt: string;    // ISO-8601 UTC
}

/** Input shape for creating a new college entry via the Server Action. */
export interface CreateCollegeInput {
  userId: string;
  collegeName: string;
  tier: CollegeTier;
  status: CollegeStatus;
  portalUrl?: string;
  notes?: string;
}

/** Generic return envelope for Server Actions — avoids throw-on-error patterns in Client Components. */
export interface ActionResult {
  success: boolean;
  error?: string;
}

/** Raw item shape returned by DynamoDB / Lambda — used only inside the actions layer. */
export interface RawCollegeItem {
  PK: string;
  SK: string;
  collegeName: string;
  tier: string;
  status: string;
  portalUrl?: string;
  notes?: string;
  createdAt: string;
}

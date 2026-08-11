export type InteractionType = 
  | 'Site Visit' 
  | 'Advisory Call' 
  | 'Milestone Review' 
  | 'Audit' 
  | 'Workshop';

export type ActionStatus = 'Pending' | 'In-Progress' | 'Completed';

export interface FollowUpEntry {
  id: string;
  sme_id: string;
  officer_name: string;
  interaction_type: InteractionType;
  notes: string;
  action_items: string[];
  status: ActionStatus;
  logged_at: string;
}

export interface NewFollowUpPayload {
  sme_id: string;
  officer_name: string;
  interaction_type: InteractionType;
  notes: string;
  action_items: string[];
  status: ActionStatus;
}

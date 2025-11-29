export enum MessageRole {
  USER = 'user',
  MODEL = 'model',
  SYSTEM = 'system'
}

export interface ChatMessage {
  id: string;
  role: MessageRole;
  text: string;
  timestamp: Date;
}

export enum PlanType {
  INDIVIDUAL_PRIMARY = 'individual_primary',
  PLAYFUL_SOFT_SKILLS = 'playful_soft_skills',
  GENERAL_INQUIRY = 'general_inquiry'
}

export enum AgeGroup {
  AGE_5_6 = '5-6',
  AGE_7_8 = '7-8',
  AGE_9_10 = '9-10',
  PRIMARY = 'primaria'
}

export interface PlanRequest {
  type: PlanType;
  ageGroup: AgeGroup;
  specificNeeds?: string;
}
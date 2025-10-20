export interface Deal {
  id: string;
  source?: string;
  status?: string;
  title: string;
  description?: string;
  one_liner?: string;
  industry: string;
  amount?: number;
  location: string;
  website?: string;
  funding_stage?: string;
  business_model?: string;
  traction_highlights?: string;
  next_steps?: string;
  contact: {
    name: string;
    initials: string;
    avatarColor: string;
  };
  metrics: number[];
  stage: string;
  diligenceStage?: string;
  newColumn?: string;
  createdDate?: Date;
  lastUpdated: Date;
  customFields?: Record<string, any>;
  tags?: string[];
}

export interface Column {
  id: string;
  title: string;
  deals: Deal[];
  totalAmount: number;
}

export interface CalendarEvent {
  id: string;
  title: string;
  privacy: string;
  date: Date;
  type: string;
  description: string;
  attendees: string[];
  startTime: string;
  endTime: string;
}

export interface Message {
  id: string;
  content: string;
  sender: 'user' | 'bot';
  timestamp: string;
}

export interface RecentDeal {
  id: string;
  name: string;
  amount: string;
  stage: string;
  sector: string;
}

// Tag Management Types
export interface TagCategory {
  id: string;
  name: string;
  description?: string;
  color: string;
  tags: Tag[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Tag {
  id: string;
  name: string;
  categoryId: string;
  color?: string;
  description?: string;
  createdAt: Date;
}

export type CustomFieldType = 'text' | 'number' | 'checkbox' | 'dropdown' | 'date' | 'textarea';

export interface CustomFieldDefinition {
  id: string;
  name: string;
  type: CustomFieldType;
  description?: string;
  required: boolean;
  options?: string[]; // For dropdown type
  defaultValue?: any;
  placeholder?: string;
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface PipelineStage {
  id: string;
  name: string;
  description?: string;
  color: string;
  order: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface TagConfig {
  tagCategories: TagCategory[];
  customFields: CustomFieldDefinition[];
  pipelineStages: PipelineStage[];
  industryOptions: string[];
  fundingStages: string[];
}

// User Management Types
export interface Permission {
  id: string;
  name: string;
  description: string;
  category: 'deals' | 'financials' | 'users' | 'settings' | 'export' | 'analytics';
}

export interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[]; // Array of permission IDs
  color: string;
  isSystem: boolean; // Cannot be deleted if true
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  roleId: string;
  status: 'active' | 'inactive' | 'pending';
  lastLogin?: Date;
  invitedAt: Date;
  invitedBy: string;
  department?: string;
  title?: string;
}

export interface ActivityLog {
  id: string;
  userId: string;
  action: string;
  resource: string;
  details: string;
  timestamp: Date;
  ipAddress?: string;
}

// Integration/Plugin Management Types
export interface Integration {
  id: string;
  name: string;
  description: string;
  category: 'productivity' | 'storage' | 'communication' | 'data' | 'custom';
  provider: string;
  logo: string;
  website: string;
  isConnected: boolean;
  isEnabled: boolean;
  requiredPermissions: string[];
  supportedFeatures: string[];
  setupComplexity: 'easy' | 'medium' | 'advanced';
  pricing: 'free' | 'paid' | 'freemium';
  lastConnected?: Date;
  connectionStatus: 'connected' | 'disconnected' | 'error' | 'pending';
}

export interface IntegrationConnection {
  id: string;
  integrationId: string;
  userId: string;
  credentials: {
    apiKey?: string;
    accessToken?: string;
    refreshToken?: string;
    webhookUrl?: string;
    [key: string]: string | undefined;
  };
  settings: {
    syncFrequency?: 'real-time' | 'hourly' | 'daily' | 'manual';
    enabledFeatures: string[];
    customConfig?: Record<string, any>;
  };
  status: 'active' | 'inactive' | 'error';
  connectedAt: Date;
  lastSyncAt?: Date;
  errorMessage?: string;
}

export interface CustomPlugin {
  id: string;
  name: string;
  description: string;
  version: string;
  author: string;
  uploadedBy: string;
  uploadedAt: Date;
  fileUrl: string;
  permissions: string[];
  isActive: boolean;
  isApproved: boolean;
  approvedBy?: string;
  approvedAt?: Date;
}

// Deal Card Editor Types
export interface DealCardTile {
  id: string;
  type: 'text' | 'number' | 'status' | 'progress' | 'tags' | 'image' | 'chart' | 'custom';
  name: string;
  displayName: string;
  description: string;
  category: 'basic' | 'financial' | 'metrics' | 'team' | 'technical' | 'custom';
  icon: string;
  size: 'small' | 'medium' | 'large' | 'full';
  position: { x: number; y: number };
  width: number;
  height: number;
  isRequired?: boolean;
  defaultValue?: any;
  conditionalLogic?: {
    field: string;
    operator: 'equals' | 'not_equals' | 'contains' | 'greater_than' | 'less_than';
    value: any;
  }[];
  styling?: {
    backgroundColor?: string;
    textColor?: string;
    borderColor?: string;
    borderRadius?: string;
  };
}

export interface DealCardTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  tiles: DealCardTile[];
  layout: {
    columns: number;
    rows: number;
    gap: number;
  };
  isDefault: boolean;
  isSystem: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  usageCount: number;
  previewImage?: string;
}

export interface AvailableTile {
  id: string;
  type: 'text' | 'number' | 'status' | 'progress' | 'tags' | 'image' | 'chart' | 'custom';
  name: string;
  displayName: string;
  description: string;
  category: 'basic' | 'financial' | 'metrics' | 'team' | 'technical' | 'custom';
  icon: string;
  defaultSize: 'small' | 'medium' | 'large' | 'full';
  configurable: boolean;
  requiresIntegration?: string;
}


export type ProjectStatus = 'Active' | 'Delayed' | 'Completed' | 'At Risk' | 'Planning';
export type UserRole = 'Stakeholder' | 'ProjectManager' | 'Admin' | 'Evaluator' | 'SystemAdmin';
export type SubscriptionTier = 'Free' | 'Pro' | 'Enterprise';

export interface Currency {
  code: string;
  symbol: string;
  name: string;
  rate: number;
}

export interface User {
  id: string;
  email: string;
  role: UserRole;
  isVerified: boolean;
  tier: SubscriptionTier;
  organization: string;
  currency: string;
  pendingTier?: SubscriptionTier;
}

export interface Evidence {
  id: string;
  type: 'Photo' | 'Receipt' | 'Document';
  url: string; // base64 for simulation
  timestamp: string;
  location: { lat: number, lng: number };
  uploadedBy: string;
  verified: boolean;
  integrityScore?: number; // AI-assigned score (0-100)
}

export interface SecurityEvent {
  id: string;
  type: 'InjectionAttempt' | 'SpoofingDetected' | 'AnomalousAccess' | 'HashMismatch' | 'NeuralScan';
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  description: string;
  timestamp: string;
  sourceIp: string;
  mitigated: boolean;
}

export interface MEMetrics {
  kpiName: string;
  target: number;
  actual: number;
  unit: string;
}

export interface ProjectMessage {
  id: string;
  senderId: string;
  senderRole: UserRole;
  content: string;
  timestamp: string;
  isRead: boolean;
}

export interface Project {
  id: string;
  name: string;
  sector: string;
  totalBudget: number;
  allocated: number;
  disbursed: number;
  utilized: number;
  status: ProjectStatus;
  currency: string;
  location: {
    lat: number;
    lng: number;
    address: string;
  };
  lastVerification: string;
  completionPercentage: number;
  trustScore: number; 
  deliveryRating?: number;
  meMetrics: MEMetrics[];
  evidence: Evidence[];
  integration?: {
    tool: 'Jira' | 'Asana' | 'Trello' | 'Monday' | 'Slack' | 'MS Project';
    externalId: string;
    lastSync: string;
    status: 'Synced' | 'Error' | 'Pending';
  };
  thread?: ProjectMessage[];
  lastSyncedAt?: string;
  isDirty?: boolean;
}

export interface FinancialAlert {
  id: string;
  severity: 'high' | 'medium' | 'low';
  type: 'Discrepancy' | 'Delay' | 'Overrun' | 'Anomaly';
  message: string;
  amountAtRisk: number;
  date: string;
}

export interface Activity {
  id: string;
  type: 'Disbursement' | 'Verification' | 'Milestone' | 'Audit' | 'Sync' | 'EvidenceUpload';
  project: string;
  description: string;
  timestamp: string;
  amount?: number;
  integrityHash?: string;
}

export interface ToolIntegration {
  id: string;
  name: string;
  connected: boolean;
  workspace?: string;
}

export interface GisLayer {
  id: string;
  name: string;
  type: 'Heatmap' | 'Choropleth' | 'Markers';
  color: string;
  visible: boolean;
}

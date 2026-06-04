
import { Project, FinancialAlert, Activity, ToolIntegration, Currency, GisLayer, User } from './types';

export const SUPPORTED_CURRENCIES: Currency[] = [
  { code: 'USD', symbol: '$', name: 'US Dollar', rate: 1.0 },
  { code: 'EUR', symbol: '€', name: 'Euro', rate: 0.92 },
  { code: 'GBP', symbol: '£', name: 'British Pound', rate: 0.79 },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen', rate: 151.0 },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee', rate: 83.3 },
  { code: 'NGN', symbol: '₦', name: 'Nigerian Naira', rate: 1250.0 },
  { code: 'ILS', symbol: '₪', name: 'Israeli Shekel', rate: 3.71 }
];

export const MOCK_USERS: User[] = [
  {
    id: 'USR-001',
    email: 'sarah.jones@globalinfra.org',
    role: 'ProjectManager',
    isVerified: true,
    tier: 'Pro',
    organization: 'Global Infrastructure Corp',
    currency: 'USD'
  },
  {
    id: 'USR-002',
    email: 'ahmed.nour@delta-water.eg',
    role: 'ProjectManager',
    isVerified: true,
    tier: 'Free',
    pendingTier: 'Pro',
    organization: 'Delta Water Management',
    currency: 'EGP'
  },
  {
    id: 'USR-003',
    email: 'elena.rodriguez@un-ops.int',
    role: 'Stakeholder',
    isVerified: true,
    tier: 'Enterprise',
    organization: 'UNOPS Strategic Hub',
    currency: 'EUR'
  },
  {
    id: 'USR-004',
    email: 'kevin.smith@rural-solar.co',
    role: 'ProjectManager',
    isVerified: false,
    tier: 'Free',
    pendingTier: 'Pro',
    organization: 'Rural Solar Initiative',
    currency: 'USD'
  }
];

export const GIS_LAYERS: GisLayer[] = [
  { id: 'l1', name: 'Population Density', type: 'Heatmap', color: 'orange', visible: true },
  { id: 'l2', name: 'Poverty Index', type: 'Choropleth', color: 'red', visible: false },
  { id: 'l3', name: 'Existing Water Infrastructure', type: 'Markers', color: 'blue', visible: true },
];

export const MOCK_PROJECTS: Project[] = [
  {
    id: 'PRJ-001',
    name: 'Metropolitan Water Bridge',
    sector: 'Infrastructure',
    totalBudget: 5000000,
    allocated: 4500000,
    disbursed: 3200000,
    utilized: 2800000,
    status: 'Active',
    currency: 'USD',
    trustScore: 92,
    deliveryRating: 4.8,
    location: { lat: 40.7128, lng: -74.006, address: 'District 4, Riverside' },
    lastVerification: '2023-10-24T10:00:00Z',
    completionPercentage: 65,
    meMetrics: [
      { kpiName: 'Households Connected', target: 5000, actual: 3200, unit: 'Homes' },
      { kpiName: 'Flow Rate Stability', target: 100, actual: 98, unit: '%' }
    ],
    evidence: [],
    integration: {
      tool: 'Jira',
      externalId: 'MWB-101',
      lastSync: '2023-10-25T08:30:00Z',
      status: 'Synced'
    },
    thread: [
      { id: 'm1', senderId: 'pm-1', senderRole: 'ProjectManager', content: "Milestone 3 tranches requested. GPS verification attached.", timestamp: '2023-10-24T10:00:00Z', isRead: true },
      { id: 'm2', senderId: 'st-1', senderRole: 'Stakeholder', content: "Reviewing spatial data now. High-resolution imagery looks good.", timestamp: '2023-10-24T11:30:00Z', isRead: true }
    ]
  },
  {
    id: 'PRJ-002',
    name: 'Rural Solar Grid Expansion',
    sector: 'Energy',
    totalBudget: 1200000,
    allocated: 1200000,
    disbursed: 1100000,
    utilized: 950000,
    status: 'Delayed',
    currency: 'EUR',
    trustScore: 78,
    deliveryRating: 3.5,
    location: { lat: 34.0522, lng: -118.2437, address: 'Northern Valley Plains' },
    lastVerification: '2023-10-20T14:30:00Z',
    completionPercentage: 80,
    meMetrics: [
      { kpiName: 'Off-grid Villages Power', target: 20, actual: 14, unit: 'Villages' },
      { kpiName: 'Avg Up-time', target: 99.9, actual: 94.2, unit: '%' }
    ],
    evidence: [],
    thread: [
      { id: 'm3', senderId: 'st-1', senderRole: 'Stakeholder', content: "Pacing has slowed down. Any supply chain blockers?", timestamp: '2023-10-20T12:00:00Z', isRead: true }
    ]
  }
];

export const MOCK_ALERTS: FinancialAlert[] = [
  { id: 'ALT-001', severity: 'high', type: 'Overrun', message: 'Metropolitan Water Bridge hardware allocation overrun', amountAtRisk: 75000, date: '2023-10-25T08:00:00Z' },
  { id: 'ALT-003', severity: 'high', type: 'Anomaly', message: 'Duplicate vendor ID detected in tranches', amountAtRisk: 15000, date: '2023-10-23T15:30:00Z' }
];

export const MOCK_ACTIVITIES: Activity[] = [
  { id: 'ACT-001', type: 'Disbursement', project: 'PRJ-001', description: 'Funds released', timestamp: '2023-10-25T11:20:00Z', amount: 500000, integrityHash: 'sha256:8f3c...' },
  { id: 'ACT-002', type: 'Verification', project: 'PRJ-002', description: 'GPS verification confirmed', timestamp: '2023-10-25T09:45:00Z', integrityHash: 'sha256:1a2b...' }
];

export const TREND_DATA = [
  { month: 'May', allocated: 1200000, utilized: 800000 },
  { month: 'Jun', allocated: 1500000, utilized: 1100000 },
  { month: 'Oct', allocated: 2500000, utilized: 1900000 },
];

export const SECTOR_DATA = [
  { name: 'Infrastructure', value: 45 },
  { name: 'Energy', value: 25 },
  { name: 'Education', value: 15 },
  { name: 'Environment', value: 15 },
];

export const MOCK_INTEGRATIONS: ToolIntegration[] = [
  { id: 'int-1', name: 'Jira', connected: true, workspace: 'Engineering-Cloud' },
  { id: 'int-3', name: 'Slack', connected: true, workspace: 'GeoVeriFi-Alerts' },
];

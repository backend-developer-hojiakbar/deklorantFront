
export enum DeclarationStatus {
  DRAFT = 'QORALAMA',
  PENDING = 'KUTILMOQDA',
  APPROVED = 'TASDIQLANGAN',
  REJECTED = 'RAD ETILGAN'
}

export enum CustomsMode {
  IM_40 = 'IM-40 (Erkin muomala)',
  IM_70 = 'IM-70 (Bojxona ombori)',
  IM_74 = 'IM-74 (Bojxona hududida qayta ishlash)',
  EK_10 = 'EK-10 (Eksport)'
}

export interface CalculationResult {
  customsDuty: number; // Boj
  vat: number; // QQS
  customsFee: number; // Yig'im (0.2%)
  excise: number; // Aksiz
  total: number;
  currency: string;
}

export interface ValidationIssue {
  type: 'ERROR' | 'WARNING' | 'INFO';
  message: string;
  field?: string;
  suggestion?: string; // AI suggestion to fix
}

export interface ProductItem {
  id: string;
  name: string; // Tovar nomi
  description?: string; // Bojxona uchun to'liq tavsif (31-grafa)
  hsCode: string;
  quantity?: number;
  unit?: string; // kg, m2, dona
  netto: number;
  brutto: number;
  price: number;
  currency: string;
  originCountry?: string; // Kelib chiqish mamlakati
  packageType?: string; // O'rash turi
  manufacturer?: string; // Ishlab chiqaruvchi
  
  // AI Attributes
  confidenceScore?: number;
  riskAlert?: string;
  riskLevel?: 'LOW' | 'MEDIUM' | 'HIGH';
  requiredCertificates?: string[]; // Talab etiladigan sertifikatlar
  calculation?: CalculationResult;
}

export interface AuditResult {
  score: number; // 0-100
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  summary: string;
  issues: ValidationIssue[];
}

export interface DeclarationData {
  id: string;
  contractNumber: string;
  contractDate?: string;
  invoiceNumber?: string;
  invoiceDate: string;
  partnerName: string;
  status: DeclarationStatus;
  mode: CustomsMode; // NEW: Customs Mode
  products: ProductItem[];
  totalValue: number;
  currency: string;
  transportType?: string; // Avto, Avia, Temir yo'l
  transportNumber?: string; // CMR / Truck ID
  validationIssues?: ValidationIssue[];
  audit?: AuditResult; // Deep AI audit result
}

export interface HsCodePrediction {
  code: string;
  description: string; // UZ (TIF TN)
  descriptionRu?: string; // RU (TN VED)
  confidence: number;
  reasoning: string;
  sources?: { title: string; uri: string }[];
}

export interface PriceRiskAnalysis {
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  averagePrice: number;
  message: string;
  requiredDocuments: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'ai' | 'system';
  content: string;
  timestamp: Date;
  attachments?: { type: 'image' | 'file', url: string, name: string }[];
  isThinking?: boolean;
}

export interface DecisionTreeQuestion {
  id: string;
  question: string;
  options: string[];
}

export interface ClassificationRuling {
  id: string;
  date: string;
  summary: string;
  officialDocUrl: string;
  outcomeCode: string;
}

export interface OptimizationTip {
  alternativeCode: string;
  description: string;
  dutyRate: number;
  savingsPotential: string;
  conditions: string; // e.g. "Must be for laptop use"
}

export interface HsCodePassport {
  code: string;
  description: string; // UZ
  descriptionRu?: string; // RU
  hierarchy: string[]; // Section -> Chapter -> Heading
  dutyRate: number; // %
  vatRate: number; // %
  exciseRate: number; // %
  isSanctioned: boolean;
  requiredCerts: string[];
  rulings: ClassificationRuling[];
  optimization: OptimizationTip[];
  history: string; // User's usage history
  cisHint?: string; // CIS Compatibility Warning (e.g. RU vs UZ code difference)
  versionStatus?: 'ACTIVE' | 'DEPRECATED'; // Code lifecycle check (HS 2022)
  sources?: { title: string; uri: string }[];
}

export interface IncotermRecommendation {
  code: string;
  name: string;
  recommendationReason: string;
  riskTransfer: string;
  costResponsibility: string;
  bestFor: string;
}

export interface TradeRouteOption {
  id: string;
  method: string;
  description: string;
  transitTime: string;
  estimatedCost: number;
  savings: number;
  risk: 'LOW' | 'MEDIUM' | 'HIGH';
}

export interface User {
  id: string;
  phone: string;
  firstName: string;
  lastName: string;
  role: 'admin' | 'user';
  plan: 'free' | 'pro_6' | 'pro_9' | 'pro_12';
  planExpiry: string; // ISO Date
  avatar?: string;
}

export interface SubscriptionPlan {
  id: 'pro_6' | 'pro_9' | 'pro_12';
  name: string;
  durationMonths: number;
  monthlyPrice: number;
  totalPrice: number;
  discount?: string;
  features: string[];
}

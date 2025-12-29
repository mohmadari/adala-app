
export enum UserRole {
  GM = 'مدير عام',
  LAWYER = 'محامي'
}

export enum CaseType {
  CIVIL = 'مدني',
  PERSONAL = 'أحوال شخصية',
  CRIMINAL_SERIOUS = 'جنائي جسيم',
  CRIMINAL_NON_SERIOUS = 'جنائي غير جسيم',
  COMMERCIAL = 'تجارية',
  LABOR = 'عمالية',
  ADMINISTRATIVE = 'إدارية',
  EXECUTION = 'تنفيذ'
}

export enum CaseStatus {
  NEW = 'جديدة',
  IN_PROGRESS = 'قيد المعالجة',
  IN_COURT = 'في المحكمة',
  CLOSED = 'منتهية',
  ARCHIVED = 'مؤرشفة',
  EXCLUDED = 'مستبعدة'
}

export enum HearingStatus {
  SCHEDULED = 'مجدولة',
  HELD = 'انعقدت',
  POSTPONED = 'مؤجلة',
  FINAL_DECISION = 'قرار نهائي',
  EXCLUDED = 'شطبت/استبعدت'
}

export enum LawyerSpecialty {
  CRIMINAL = 'جنائي',
  CIVIL = 'مدني',
  COMMERCIAL = 'تجاري',
  LABOR = 'عمالي',
  PERSONAL = 'أحوال شخصية',
  ADMINISTRATIVE = 'إداري',
  EXECUTION = 'تنفيذ'
}

export interface UserAccount {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  password?: string;
  phone?: string;
  lawyerId?: string;
}

export interface Court {
  id: string;
  name: string;
  location: string;
  address: string;
  phone: string;
}

export interface Lawyer {
  id: string;
  userId: string;
  name: string;
  specialty: LawyerSpecialty;
  phone: string;
  status: 'busy' | 'available';
}

export interface Case {
  id: string;
  caseSeqNumber: string; // الرقم في سجلات نوع القضية
  hijriYear: string;    // العام الهجري
  caseNumber: string;   // الرقم المركب (المفهرس): رقم/نوع/سنة
  title: string;
  plaintiff: string;
  defendant: string;
  type: CaseType;
  subject: string;
  totalFees: number;
  receivedAmount: number;
  receiptDate: string;
  assignedLawyerId: string;
  courtId: string;
  status: CaseStatus;
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
}

export interface Hearing {
  id: string;
  caseId: string;
  date: string;
  decision: string;
  status: HearingStatus;
  nextHearingDate?: string;
  plaintiffPresent: boolean;
  defendantPresent: boolean;
  lawyerId: string;
}

export type PaymentCurrency = 'YER' | 'USD' | 'SAR' | 'AED';
export type PaymentMethod = 'cash' | 'transfer' | 'check';

export interface Payment {
  id: string;
  caseId: string;
  amount: number; // المبلغ بالريال اليمني (المعادل)
  date: string;
  note: string;
  
  // حقول السند الجديدة
  payerName: string;
  payerRole: string;
  receiverName: string;
  receiverRole: string;
  paymentMethod: PaymentMethod;
  referenceNumber?: string; // رقم الشيك أو الحوالة
  currency: PaymentCurrency;
  exchangeRate: number;
  amountOriginal: number; // المبلغ بالعملة الأصلية
  remainingAfter: number; // المتبقي بعد هذه الدفعة
}

export interface AIAnalysisResult {
  suggestedSpecialty: string;
  suggestedPriority: 'low' | 'medium' | 'high';
  summary: string;
  recommendedActions: string[];
}

export interface AIDecisionAnalysis {
  summary: string;
  nextStep: string;
  suggestedNextDate?: string;
}

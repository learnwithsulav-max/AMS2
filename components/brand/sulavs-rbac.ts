export type CorporateRoleId =
  | 'ceo'
  | 'ops_manager'
  | 'bd_manager'
  | 'sales_exec'
  | 'accountant'
  | 'hr_admin'
  | 'it_admin'
  | 'support_exec'
  | 'receptionist';

export interface RoleDefinition {
  id: CorporateRoleId;
  label: string;
  userName: string;
  headcount: number;
  canViewPnl: boolean;
  canManageAllCrm: boolean;
  canApproveLiveVendor: boolean;
  canViewPayouts: boolean;
  canInitiatePayout: boolean;
  canApproveHighValuePayout: boolean; // > NPR 50,000 (CEO / MD)
  canManageHr: boolean;
  canManageSystem: boolean;
  canManageOrders: boolean;
  summary: string;
}

export const CORPORATE_ROLES: RoleDefinition[] = [
  {
    id: 'ceo',
    label: 'CEO / MD',
    userName: 'Sulav Sapkota',
    headcount: 1,
    canViewPnl: true,
    canManageAllCrm: true,
    canApproveLiveVendor: true,
    canViewPayouts: true,
    canInitiatePayout: true,
    canApproveHighValuePayout: true,
    canManageHr: true,
    canManageSystem: true,
    canManageOrders: true,
    summary: 'Full access, Executive P&L, High-value Payout Approval (> NPR 50,000).',
  },
  {
    id: 'ops_manager',
    label: 'Operations Manager',
    userName: 'Rohan Shrestha',
    headcount: 1,
    canViewPnl: true,
    canManageAllCrm: true,
    canApproveLiveVendor: true,
    canViewPayouts: true,
    canInitiatePayout: false,
    canApproveHighValuePayout: false,
    canManageHr: true,
    canManageSystem: false,
    canManageOrders: true,
    summary: 'Full operations, Vendor Live Approval, Staff Task EOD monitor, Escalations.',
  },
  {
    id: 'bd_manager',
    label: 'Business Development Manager',
    userName: 'Pradeep Adhikari',
    headcount: 1,
    canViewPnl: false,
    canManageAllCrm: true,
    canApproveLiveVendor: false,
    canViewPayouts: false,
    canInitiatePayout: false,
    canApproveHighValuePayout: false,
    canManageHr: false,
    canManageSystem: false,
    canManageOrders: false,
    summary: 'Full Sales CRM, B2B deals, Sales team targets.',
  },
  {
    id: 'sales_exec',
    label: 'Sales & Marketing Executive',
    userName: 'Pradeep (Sales)',
    headcount: 3,
    canViewPnl: false,
    canManageAllCrm: false,
    canApproveLiveVendor: false,
    canViewPayouts: false,
    canInitiatePayout: false,
    canApproveHighValuePayout: false,
    canManageHr: false,
    canManageSystem: false,
    canManageOrders: false,
    summary: 'Create/Edit own leads & vendor KYC only; financial payouts hidden.',
  },
  {
    id: 'accountant',
    label: 'Accountant / Finance Officer',
    userName: 'Sita Poudel',
    headcount: 1,
    canViewPnl: true,
    canManageAllCrm: false,
    canApproveLiveVendor: false,
    canViewPayouts: true,
    canInitiatePayout: true,
    canApproveHighValuePayout: false,
    canManageHr: false,
    canManageSystem: false,
    canManageOrders: false,
    summary: 'Full Transactions, eSewa/Khalti reconciliation, TDS (1.5% VAT / 15% PAN), Payout initiation.',
  },
  {
    id: 'hr_admin',
    label: 'HR & Admin Officer',
    userName: 'Asmita Gurung',
    headcount: 1,
    canViewPnl: false,
    canManageAllCrm: false,
    canApproveLiveVendor: false,
    canViewPayouts: false,
    canInitiatePayout: false,
    canApproveHighValuePayout: false,
    canManageHr: true,
    canManageSystem: false,
    canManageOrders: false,
    summary: 'Full HRIS, SSF (31%) & Labor Act compliance, Attendance, Leave, Payroll sheet.',
  },
  {
    id: 'it_admin',
    label: 'IT Support & Systems Admin',
    userName: 'Bikash Thapa',
    headcount: 1,
    canViewPnl: false,
    canManageAllCrm: false,
    canApproveLiveVendor: true,
    canViewPayouts: false,
    canInitiatePayout: false,
    canApproveHighValuePayout: false,
    canManageHr: false,
    canManageSystem: true,
    canManageOrders: false,
    summary: 'Vendor account activation, RBAC permissions, System logs & backups.',
  },
  {
    id: 'support_exec',
    label: 'Customer & Vendor Support',
    userName: 'Nisha Karki',
    headcount: 1,
    canViewPnl: false,
    canManageAllCrm: false,
    canApproveLiveVendor: false,
    canViewPayouts: false,
    canInitiatePayout: false,
    canApproveHighValuePayout: false,
    canManageHr: false,
    canManageSystem: false,
    canManageOrders: true,
    summary: 'Live orders tracking, vendor re-assignment, dispute tickets.',
  },
  {
    id: 'receptionist',
    label: 'Receptionist / Front Desk',
    userName: 'Puja Bhandari',
    headcount: 1,
    canViewPnl: false,
    canManageAllCrm: false,
    canApproveLiveVendor: false,
    canViewPayouts: false,
    canInitiatePayout: false,
    canApproveHighValuePayout: false,
    canManageHr: false,
    canManageSystem: false,
    canManageOrders: false,
    summary: 'Walk-in inquiry logging, visitor & dispatch logbook.',
  },
];

export type PipelineStage = 'new_lead' | 'meeting_done' | 'kyc_collected' | 'live';

export interface VendorCard {
  id: string;
  name: string;
  category: string;
  city: 'Kathmandu' | 'Tilottama' | 'Butwal' | 'Bhairahawa';
  stage: PipelineStage;
  salesRep?: string;
  panVat?: string;
  bankDetails?: string;
  note?: string;
}

export interface PayoutRow {
  id: string;
  vendor: string;
  method: 'eSewa' | 'Khalti' | 'Bank Transfer (Nabil)' | 'ConnectIPS';
  amount: number;
  taxType: 'VAT (1.5%)' | 'PAN (15%)';
  status: 'Completed' | 'Maker Initiated' | 'Pending Approval';
  initiatedBy: string;
  approvedBy?: string;
  receiptNo?: string;
}

export interface LiveOrder {
  id: string;
  customer: string;
  service: string;
  city: 'Kathmandu' | 'Tilottama' | 'Butwal' | 'Bhairahawa';
  vendor: string;
  amount: number;
  status: 'In Progress' | 'Dispatched' | 'Dispute' | 'Completed';
  eta: string;
}

export interface TeamTaskItem {
  id: string;
  label: string;
  done: boolean;
  updatedAt: string;
}

export interface TeamChecklist {
  id: string;
  team: string;
  subtitle: string;
  items: TeamTaskItem[];
}

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  department: string;
  hasLogin: boolean;
  basicSalary: number;
  attendance: 'Present' | 'Late' | 'On Leave';
  city: string;
}

export const INITIAL_VENDORS: VendorCard[] = [
  { id: 'v1', name: 'Kathmandu Plumbers Association', category: 'Plumbing', city: 'Kathmandu', stage: 'new_lead', salesRep: 'Pradeep', panVat: '604128901' },
  { id: 'v2', name: 'Nirmal Home Cleaning', category: 'Home Cleaning', city: 'Tilottama', stage: 'new_lead', salesRep: 'Aarav', panVat: '609812345' },
  { id: 'v3', name: 'Express Electricians Ktm', category: 'Electrical', city: 'Kathmandu', stage: 'new_lead', salesRep: 'Pradeep', panVat: '601293847' },
  { id: 'v4', name: 'Quick Repair Services', category: 'Plumbing', city: 'Butwal', stage: 'meeting_done', salesRep: 'Pradeep', panVat: '302198475', bankDetails: 'Nabil Bank · 0191001245' },
  { id: 'v5', name: 'Lalitpur AC Servicing', category: 'AC Servicing', city: 'Kathmandu', stage: 'meeting_done', salesRep: 'Pradeep', panVat: '605432198', bankDetails: 'NIC Asia · 0451009912' },
  { id: 'v6', name: 'Shanti Pest Control', category: 'Pest Control', city: 'Bhairahawa', stage: 'kyc_collected', salesRep: 'Pradeep', panVat: '608771234', bankDetails: 'Global IME · 210400881', note: 'Verification Pending' },
  { id: 'v7', name: 'Asha Beauty Home Care', category: 'Salon & Care', city: 'Tilottama', stage: 'kyc_collected', salesRep: 'Sujan', panVat: '607654321', bankDetails: 'eSewa · 9847011223', note: 'Verification Pending' },
  { id: 'v8', name: 'Metro Delivery Services', category: 'Delivery', city: 'Kathmandu', stage: 'live', salesRep: 'Pradeep', panVat: '600112233', bankDetails: 'Nabil Bank · 0021007788' },
  { id: 'v9', name: 'Eco Clean Nepal', category: 'Home Cleaning', city: 'Butwal', stage: 'live', salesRep: 'Aarav', panVat: '609900112', bankDetails: 'Khalti · 9857044556' },
];

export const INITIAL_PAYOUTS: PayoutRow[] = [
  { id: 'p1', vendor: 'Kathmandu Cleaning Services', method: 'eSewa', amount: 42500, taxType: 'VAT (1.5%)', status: 'Completed', initiatedBy: 'Sita Poudel', approvedBy: 'Rohan Shrestha', receiptNo: 'SV-PAY-8821' },
  { id: 'p2', vendor: 'Raj Electricals Lalitpur', method: 'Khalti', amount: 18200, taxType: 'PAN (15%)', status: 'Completed', initiatedBy: 'Sita Poudel', approvedBy: 'Rohan Shrestha', receiptNo: 'SV-PAY-8822' },
  { id: 'p3', vendor: 'Apex Pest Control', method: 'Bank Transfer (Nabil)', amount: 68000, taxType: 'VAT (1.5%)', status: 'Pending Approval', initiatedBy: 'Sita Poudel' },
  { id: 'p4', vendor: 'Smart Salon On-Demand', method: 'eSewa', amount: 24150, taxType: 'PAN (15%)', status: 'Completed', initiatedBy: 'Sita Poudel', approvedBy: 'Rohan Shrestha', receiptNo: 'SV-PAY-8824' },
  { id: 'p5', vendor: 'Butwal Rapid Logistics', method: 'ConnectIPS', amount: 84500, taxType: 'VAT (1.5%)', status: 'Maker Initiated', initiatedBy: 'Sita Poudel' },
];

export const INITIAL_ORDERS: LiveOrder[] = [
  { id: 'ORD-4091', customer: 'Anil Sharma', service: 'Deep Home Cleaning (3BHK)', city: 'Tilottama', vendor: 'Eco Clean Nepal', amount: 4500, status: 'In Progress', eta: '35 min' },
  { id: 'ORD-4092', customer: 'Manisha KC', service: 'Split AC Gas Refill', city: 'Kathmandu', vendor: 'Lalitpur AC Servicing', amount: 3200, status: 'Dispatched', eta: '15 min' },
  { id: 'ORD-4093', customer: 'Dipesh Tharu', service: 'Emergency Pipe Leak Fix', city: 'Butwal', vendor: 'Quick Repair Services', amount: 1400, status: 'Dispute', eta: 'Escalated' },
  { id: 'ORD-4094', customer: 'Sunita Rai', service: 'Same-Day Parcel Courier', city: 'Kathmandu', vendor: 'Metro Delivery Services', amount: 450, status: 'Completed', eta: 'Delivered' },
  { id: 'ORD-4095', customer: 'Kamal Pandey', service: 'Termite Pest Treatment', city: 'Bhairahawa', vendor: 'Shanti Pest Control', amount: 6800, status: 'In Progress', eta: '1 hr' },
];

export const INITIAL_CHECKLISTS: TeamChecklist[] = [
  {
    id: 't-sales',
    team: 'Sales Team',
    subtitle: '4/5 tasks completed',
    items: [
      { id: 's1', label: 'Call 15 new leads in Butwal & Tilottama', done: true, updatedAt: '10:30 AM' },
      { id: 's2', label: 'Collect PAN/VAT docs from 2 pest control vendors', done: true, updatedAt: '12:15 PM' },
      { id: 's3', label: 'Update Sales CRM pipeline stages', done: true, updatedAt: '02:40 PM' },
      { id: 's4', label: 'Follow up with Bhairahawa salon partners', done: true, updatedAt: '04:10 PM' },
      { id: 's5', label: 'Submit EOD B2B corporate pitch summary', done: false, updatedAt: 'Pending' },
    ],
  },
  {
    id: 't-finance',
    team: 'Finance Team',
    subtitle: 'eSewa/Khalti settlements reconciled',
    items: [
      { id: 'f1', label: 'Reconcile eSewa & Khalti merchant batch', done: true, updatedAt: '11:00 AM' },
      { id: 'f2', label: 'Compute 1.5% VAT / 15% PAN TDS deductions', done: true, updatedAt: '01:30 PM' },
      { id: 'f3', label: 'Queue > NPR 50,000 payouts for CEO approval', done: true, updatedAt: '03:15 PM' },
      { id: 'f4', label: 'Archive ConnectIPS daily ledger PDF', done: false, updatedAt: 'Pending' },
    ],
  },
  {
    id: 't-it',
    team: 'IT & Tech Support',
    subtitle: 'Server & backup verified',
    items: [
      { id: 'i1', label: 'Verify automated Postgres daily snapshot', done: true, updatedAt: '09:15 AM' },
      { id: 'i2', label: 'Audit RBAC permissions for new sales hires', done: true, updatedAt: '01:05 PM' },
      { id: 'i3', label: 'Activate 2 verified vendor portals', done: true, updatedAt: '03:50 PM' },
      { id: 'i4', label: 'Review API webhook latency logs', done: false, updatedAt: 'Pending' },
    ],
  },
  {
    id: 't-hr',
    team: 'HR & Admin',
    subtitle: 'Daily attendance & payroll review',
    items: [
      { id: 'h1', label: 'Mark 12-member attendance (incl. office assistant)', done: true, updatedAt: '10:05 AM' },
      { id: 'h2', label: 'Verify SSF 31% contribution schedule', done: true, updatedAt: '02:00 PM' },
      { id: 'h3', label: 'Approve weekly leave & dispatch log', done: false, updatedAt: 'Pending' },
    ],
  },
];

// Exact 12-Member Corporate Team (11 dashboard roles + 1 Office Assistant/Peon without login)
export const INITIAL_STAFF: StaffMember[] = [
  { id: 'st1', name: 'Sulav Sapkota', role: 'CEO / MD', department: 'Executive', hasLogin: true, basicSalary: 120000, attendance: 'Present', city: 'Tilottama' },
  { id: 'st2', name: 'Rohan Shrestha', role: 'Operations Manager', department: 'Operations', hasLogin: true, basicSalary: 75000, attendance: 'Present', city: 'Kathmandu' },
  { id: 'st3', name: 'Pradeep Adhikari', role: 'Business Development Manager', department: 'Sales', hasLogin: true, basicSalary: 60000, attendance: 'Present', city: 'Butwal' },
  { id: 'st4', name: 'Aarav Acharya', role: 'Sales & Marketing Executive', department: 'Sales', hasLogin: true, basicSalary: 32000, attendance: 'Present', city: 'Tilottama' },
  { id: 'st5', name: 'Sujan Neupane', role: 'Sales & Marketing Executive', department: 'Sales', hasLogin: true, basicSalary: 32000, attendance: 'Present', city: 'Bhairahawa' },
  { id: 'st6', name: 'Ritu Magar', role: 'Sales & Marketing Executive', department: 'Sales', hasLogin: true, basicSalary: 32000, attendance: 'Late', city: 'Kathmandu' },
  { id: 'st7', name: 'Sita Poudel', role: 'Accountant / Finance Officer', department: 'Finance', hasLogin: true, basicSalary: 45000, attendance: 'Present', city: 'Butwal' },
  { id: 'st8', name: 'Asmita Gurung', role: 'HR & Admin Officer', department: 'HR & Admin', hasLogin: true, basicSalary: 42000, attendance: 'Present', city: 'Tilottama' },
  { id: 'st9', name: 'Bikash Thapa', role: 'IT Support & Systems Admin', department: 'IT & Tech', hasLogin: true, basicSalary: 48000, attendance: 'Present', city: 'Kathmandu' },
  { id: 'st10', name: 'Nisha Karki', role: 'Customer & Vendor Support', department: 'Support', hasLogin: true, basicSalary: 30000, attendance: 'Present', city: 'Butwal' },
  { id: 'st11', name: 'Puja Bhandari', role: 'Receptionist / Front Desk', department: 'Admin', hasLogin: true, basicSalary: 25000, attendance: 'Present', city: 'Tilottama' },
  { id: 'st12', name: 'Ram Bahadur Thapa', role: 'Office Assistant / Peon', department: 'Admin', hasLogin: false, basicSalary: 18500, attendance: 'Present', city: 'Tilottama' },
];

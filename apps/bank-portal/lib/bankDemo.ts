export interface BankingDemoStep {
  step: number;
  title: string;
  desc: string;
  status: string;
  case_id: string;
  risk_score: number;
  account_number: string;
  recovered_amount: string;
  npci_hold_status: "NONE" | "PENDING" | "ACTIVE";
}

export const demoStepsData: BankingDemoStep[] = [
  {
    step: 0,
    title: "System Standby",
    desc: "Aegis OS monitoring active. No active citizen emergency filings logged on this node.",
    status: "STANDBY",
    case_id: "",
    risk_score: 0.0,
    account_number: "",
    recovered_amount: "₹0",
    npci_hold_status: "NONE"
  },
  {
    step: 1,
    title: "Citizen Reports Scam",
    desc: "Target files incident report: VoIP customs caller pressure transfer to fake audits vault.",
    status: "INCIDENT_FILED",
    case_id: "7a9b1c2d",
    risk_score: 0.15,
    account_number: "",
    recovered_amount: "₹0",
    npci_hold_status: "NONE"
  },
  {
    step: 2,
    title: "AI Identifies Mule",
    desc: "Cognitive orchestrator matches suspect phone link to active Delhi SBI mule account #3029485761.",
    status: "MULE_IDENTIFIED",
    case_id: "7a9b1c2d",
    risk_score: 0.95,
    account_number: "3029485761",
    recovered_amount: "₹0",
    npci_hold_status: "NONE"
  },
  {
    step: 3,
    title: "Freeze Request Dispatched",
    desc: "Aegis Saga engine routes transaction balance hold command to partner bank ingress.",
    status: "HOLD_DISPATCHED",
    case_id: "7a9b1c2d",
    risk_score: 0.95,
    account_number: "3029485761",
    recovered_amount: "₹0",
    npci_hold_status: "PENDING"
  },
  {
    step: 4,
    title: "Bank Officer Reviewing",
    desc: "Compliance officer auditing forged warrant OCR seals and voice clone classification weights.",
    status: "UNDER_REVIEW",
    case_id: "7a9b1c2d",
    risk_score: 0.95,
    account_number: "3029485761",
    recovered_amount: "₹0",
    npci_hold_status: "PENDING"
  },
  {
    step: 5,
    title: "Freeze Approved",
    desc: "Compliance officer confirms fraud insignia decree. Deploys lock code parameters to database.",
    status: "HOLD_APPROVED",
    case_id: "7a9b1c2d",
    risk_score: 0.95,
    account_number: "3029485761",
    recovered_amount: "₹1,42,000",
    npci_hold_status: "ACTIVE"
  },
  {
    step: 6,
    title: "Funds Secured & Synced",
    desc: "Aegis OS logs balance recovery. Citizen notified of safe transaction hold resolution status.",
    status: "FUNDS_SECURED",
    case_id: "7a9b1c2d",
    risk_score: 0.95,
    account_number: "3029485761",
    recovered_amount: "₹1,42,000",
    npci_hold_status: "ACTIVE"
  }
];

export interface TransactionItem {
  id: string;
  source: string;
  target: string;
  amount: number;
  risk: number;
  time: string;
}

export const mockTransactions: TransactionItem[] = [
  { id: "tx-9901", source: "SBI Target Account", target: "Delhi Mule Account", amount: 142000, risk: 0.95, time: "2 mins ago" },
  { id: "tx-9902", source: "HDFC Acc 1029", target: "HDFC Acc 8891", amount: 25000, risk: 0.12, time: "10 mins ago" },
  { id: "tx-9903", source: "ICICI Acc 9028", target: "Delhi Mule Account", amount: 80000, risk: 0.88, time: "15 mins ago" },
];

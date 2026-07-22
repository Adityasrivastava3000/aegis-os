export interface DemoCase {
  id: string;
  reporter_phone: string;
  suspect_phone: string;
  report_text: string;
  status: string;
  severity_score: number;
  created_at: string;
  investigator: string;
  timeline: { step: string; desc: string; time: string }[];
  evidence: {
    id: string;
    file_name: string;
    file_type: string;
    hash: string;
    verification_status: string;
    ocr_text?: string;
    deepfake_score?: number;
    ai_summary?: string;
  }[];
  graph: {
    nodes: { id: string; label: string; type: string; risk?: number }[];
    edges: { source: string; target: string; label: string }[];
  };
}

export const demoCase: DemoCase = {
  id: "7a9b1c2d-3e4f-4a9b-8c7d-6e5f4a3b2c1d",
  reporter_phone: "+91 98450 12345",
  suspect_phone: "+91 98450 99999",
  report_text: "Target received phone call claiming to be Delhi Customs, alleging an illegal courier parcel with passport details was registered. Pressure applied to transfer Delhi bank holdings to a secure verification account.",
  status: "UNDER_INVESTIGATION",
  severity_score: 0.88,
  created_at: "2026-07-15 10:30 AM",
  investigator: "Insp. Dev Sharma",
  timeline: [
    { step: "Intake Filed", desc: "Citizen filed automated fraud complaint via Portal.", time: "10:30 AM" },
    { step: "Evidence Registered", desc: "Audio call recording and fake warrant screenshot uploaded.", time: "10:32 AM" },
    { step: "OCR Analysis", desc: "AI document scanning verifies fake Court logo.", time: "10:33 AM" },
    { step: "Deepfake Classification", desc: "Synthetic voice match algorithm score hits 98.5%.", time: "10:34 AM" },
    { step: "GNN Risk Score Updated", desc: "Suspect bank account linked to active NCR mule network.", time: "10:35 AM" },
    { step: "Emergency Hold Triggered", desc: "Deployed temporary locks to block target SBI account transactions.", time: "10:37 AM" },
  ],
  evidence: [
    {
      id: "ev-01",
      file_name: "customs_warrant_fake.jpg",
      file_type: "IMAGE",
      hash: "8f7e6d5c4b3a2a190f8e7d6c5b4a3a2a190f8e7d6c5b4a3a2a190f8e7d6c5b4a",
      verification_status: "FORGED_DOCUMENT",
      ocr_text: "DEPARTMENT OF CUSTOMS - WARRANT DECREE OF IMMEDIATE ASSET AUDIT. Case ID: 77a11-NCR. Authorized by Delhi High Court Registrar.",
      ai_summary: "Fake logo matching: seal margins match non-official generative templates. Classification: FORGED DOCUMENT."
    },
    {
      id: "ev-02",
      file_name: "call_recording_voip.mp3",
      file_type: "AUDIO",
      hash: "1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b",
      verification_status: "SYNTHETIC_VOICE",
      deepfake_score: 0.985,
      ai_summary: "Voice Clone Match: voice matches active ElevenLabs cloning waveform markers. Classification: DEEPFAKE CLONE."
    }
  ],
  graph: {
    nodes: [
      { id: "Delhi_Mule_ACC_08", label: "Mule Account (SBI)", type: "Account", risk: 0.95 },
      { id: "Dwarka_IP_Node", label: "VoIP IP Ingress", type: "IPAddress", risk: 0.85 },
      { id: "Suspect_Device_Fingerprint", label: "Suspect Phone", type: "Phone", risk: 0.90 },
      { id: "Citizen_Target_ACC", label: "Citizen Target", type: "Citizen", risk: 0.10 },
      { id: "NCR_Fraud_Ring_Cluster", label: "NCR Courier Scam Ring", type: "FraudRing", risk: 0.99 }
    ],
    edges: [
      { source: "Dwarka_IP_Node", target: "Dwarka_IP_Node", label: "CALLED" }, // self reference check
      { source: "Dwarka_IP_Node", target: "Suspect_Device_Fingerprint", label: "USES_IP" },
      { source: "Suspect_Device_Fingerprint", target: "Citizen_Target_ACC", label: "CALLED" },
      { source: "Citizen_Target_ACC", target: "Delhi_Mule_ACC_08", label: "TRANSFERRED_TO" },
      { source: "Delhi_Mule_ACC_08", target: "NCR_Fraud_Ring_Cluster", label: "PART_OF" }
    ]
  }
};

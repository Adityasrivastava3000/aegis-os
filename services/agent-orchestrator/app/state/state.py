from pydantic import BaseModel, Field

class AgentState(BaseModel):
    case_id: str = Field(..., description="Unique case identifier")
    status: str = Field("INITIATED", description="Current status of the case investigation")
    evidence_list: list[str] = Field(default_factory=list, description="Extracted and verified evidence file hashes")
    neighbor_accounts: list[str] = Field(default_factory=list, description="Linked suspicious mule accounts")
    risk_score: float = Field(0.0, description="Aggregated risk score")
    consensus_verified: bool = Field(False, description="Whether consensus check passed")
    timeline_events: list[str] = Field(default_factory=list, description="Key events chronological log")
    report_url: str = Field("", description="URL to the generated case report brief")

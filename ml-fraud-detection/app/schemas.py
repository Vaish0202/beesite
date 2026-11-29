from pydantic import BaseModel, Field
from typing import List


class FraudScoreRequest(BaseModel):
    """
    Deliberately mirrors fraud-service's FraudScoreRequest DTO field-for-field
    (Day 10), so banking-core-service can call this Python service with the
    exact same JSON shape it already builds today — no changes needed on the
    Java side beyond swapping the target URL.
    """
    userId: int
    paymentRequestId: int | None = None
    amount: float
    newBeneficiary: bool
    deviceChanged: bool
    locationChanged: bool
    failedLoginCount: int = Field(ge=0)
    transactionVelocity: int = Field(ge=0)
    averageUserAmount: float = Field(ge=0)


class FraudScoreResponse(BaseModel):
    score: int
    riskLevel: str
    reasons: List[str]
    modelVersion: str
from fastapi import FastAPI, HTTPException
from app.schemas import FraudScoreRequest, FraudScoreResponse
from app.model_service import score_transaction

app = FastAPI(
    title="Unified Banking Platform — ML Fraud Detection Service",
    description="Scores transactions for fraud risk using a trained ML model, "
                "as a data-driven complement to fraud-service's rule-based engine.",
    version="1.0",
)


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.post("/score", response_model=FraudScoreResponse)
def score(request: FraudScoreRequest):
    try:
        result = score_transaction(request)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Scoring failed: {str(e)}")
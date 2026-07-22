import time
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from app.pipelines.pipelines import OCRPipeline, DeepfakePipeline
from app.models.wrappers import EmbeddingWrapper
from app.metrics import INFERENCE_REQUESTS, INFERENCE_LATENCY

router = APIRouter(prefix="/api/v1/ai")

# 1. Pipelines wrappers references
ocr_pipeline = OCRPipeline()
deepfake_pipeline = DeepfakePipeline()
embedding_wrapper = EmbeddingWrapper()

class TextRequest(BaseModel):
    text: str

class VerificationResponse(BaseModel):
    prediction: str
    confidence: float
    explanation: str
    processing_time: float
    model_version: str

@router.post("/ocr", response_model=VerificationResponse)
async def run_ocr():
    start = time.time()
    try:
        # Mock OCR extraction loop
        text = ocr_pipeline.execute(None)
        res = ocr_pipeline.postprocess(text)
        
        latency = time.time() - start
        INFERENCE_REQUESTS.labels(endpoint="/ocr", status="success").inc()
        INFERENCE_LATENCY.labels(endpoint="/ocr").observe(latency)
        
        return VerificationResponse(
            prediction=res["text"],
            confidence=0.98,
            explanation="Warrant keywords matched successfully.",
            processing_time=latency,
            model_version="DBNet-v2"
        )
    except Exception as e:
        INFERENCE_REQUESTS.labels(endpoint="/ocr", status="error").inc()
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/deepfake", response_model=VerificationResponse)
async def run_deepfake():
    start = time.time()
    try:
        prob = deepfake_pipeline.execute(None)
        res = deepfake_pipeline.postprocess(prob)
        
        latency = time.time() - start
        INFERENCE_REQUESTS.labels(endpoint="/deepfake", status="success").inc()
        INFERENCE_LATENCY.labels(endpoint="/deepfake").observe(latency)
        
        return VerificationResponse(
            prediction=res["classification"],
            confidence=prob,
            explanation=res["explanation"],
            processing_time=latency,
            model_version="EfficientNet-GRU-v1"
        )
    except Exception as e:
        INFERENCE_REQUESTS.labels(endpoint="/deepfake", status="error").inc()
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/embedding")
async def generate_embedding(req: TextRequest):
    start = time.time()
    try:
        emb = embedding_wrapper.generate(req.text)
        latency = time.time() - start
        
        INFERENCE_REQUESTS.labels(endpoint="/embedding", status="success").inc()
        INFERENCE_LATENCY.labels(endpoint="/embedding").observe(latency)
        
        return {
            "embedding": emb,
            "dimensions": len(emb),
            "processing_time": latency,
        }
    except Exception as e:
        INFERENCE_REQUESTS.labels(endpoint="/embedding", status="error").inc()
        raise HTTPException(status_code=500, detail=str(e))

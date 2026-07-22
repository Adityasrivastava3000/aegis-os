import os
import torch
import numpy as np
from transformers import pipeline, AutoModelForSpeechSeq2Seq, AutoProcessor
from sentence_transformers import SentenceTransformer
from app.config import config
from app.utils.logger import log

class WhisperWrapper:
    def __init__(self):
        self.model_id = config.WHISPER_MODEL
        self.device = config.MODEL_DEVICE
        self.pipe = None

    def load(self):
        log.info(f"Loading Whisper model: {self.model_id} on {self.device}")
        try:
            torch_dtype = torch.float16 if self.device == "cuda" else torch.float32
            model = AutoModelForSpeechSeq2Seq.from_pretrained(
                self.model_id, torch_dtype=torch_dtype, low_cpu_mem_usage=True, use_safetensors=True
            )
            model.to(self.device)
            processor = AutoProcessor.from_pretrained(self.model_id)
            self.pipe = pipeline(
                "automatic-speech-recognition",
                model=model,
                tokenizer=processor.tokenizer,
                feature_extractor=processor.feature_extractor,
                max_new_tokens=128,
                chunk_length_s=30,
                batch_size=16,
                torch_dtype=torch_dtype,
                device=self.device,
            )
        except Exception as e:
            log.warn(f"Failed to load full Whisper model, loading fallback: {str(e)}")
            # Fallback mock for light local testing/CI environment
            self.pipe = None

    def transcribe(self, audio_path: str) -> str:
        if self.pipe is None:
            return "Mock transcription payload for local testing."
        result = self.pipe(audio_path)
        return result["text"]

class EmbeddingWrapper:
    def __init__(self):
        self.model_id = config.EMBEDDING_MODEL
        self.model = None

    def load(self):
        log.info(f"Loading Embedding model: {self.model_id}")
        try:
            self.model = SentenceTransformer(self.model_id)
        except Exception as e:
            log.warn(f"Failed to load sentence-transformers: {str(e)}")
            self.model = None

    def generate(self, text: str) -> list[float]:
        if self.model is None:
            # Return static mock embedding vector (512 dimensions)
            return [0.01] * 512
        emb = self.model.encode(text)
        return emb.tolist()

class VisualONNXWrapper:
    def __init__(self, model_path: str):
        self.model_path = model_path
        self.session = None

    def load(self):
        if not os.path.exists(self.model_path):
            log.warn(f"ONNX model file not found at: {self.model_path}, runs mock mode")
            return
        import onnxruntime as ort
        self.session = ort.InferenceSession(self.model_path)

    def run_inference(self, input_tensor: np.ndarray) -> np.ndarray:
        if self.session is None:
            # Mock return output logits
            return np.array([[0.95, 0.05]], dtype=np.float32)
        input_name = self.session.get_inputs()[0].name
        return self.session.run(nil, {input_name: input_tensor})[0]

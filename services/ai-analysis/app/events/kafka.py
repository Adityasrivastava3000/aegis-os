import json
import threading
from kafka import KafkaConsumer, KafkaProducer
from app.config import config
from app.utils.logger import log
from app.pipelines.pipelines import OCRPipeline, DeepfakePipeline

class KafkaSyncManager:
    def __init__(self):
        self.brokers = config.KAFKA_BROKERS
        self.consumer = None
        self.producer = None
        self.ocr_pipeline = OCRPipeline()
        self.deepfake_pipeline = DeepfakePipeline()

    def start(self):
        try:
            self.producer = KafkaProducer(
                bootstrap_servers=self.brokers,
                value_serializer=lambda v: json.dumps(v).encode("utf-8")
            )
            self.consumer = KafkaConsumer(
                "scam.evidence.status",
                bootstrap_servers=self.brokers,
                group_id="aegis-ai-group",
                value_deserializer=lambda x: json.loads(x.decode("utf-8"))
            )
            # Start background thread loop for consumption
            threading.Thread(target=self._consume_loop, daemon=True).start()
            log.info("Kafka Producer and Consumer initialized successfully in AI Service")
        except Exception as e:
            log.warn(f"Failed to connect to Kafka brokers at {self.brokers}: {str(e)}")

    def _consume_loop(self):
        for msg in self.consumer:
            event = msg.value
            event_type = event.get("event_type")
            log.info(f"AI Service consumed event: {event_type}")

            if event_type == "evidence.upload.completed":
                data = event.get("data", {})
                file_name = data.get("file_name", "")
                
                # Check file extension types and run analysis pipelines
                if file_name.endswith((".png", ".jpg", ".pdf")):
                    log.info("Ingesting document target for automated OCR...")
                    ocr_res = self.ocr_pipeline.postprocess(self.ocr_pipeline.execute(None))
                    self._publish_event("ocr.completed", ocr_res)
                
                elif file_name.endswith((".mp4", ".avi")):
                    log.info("Ingesting video target for deepfake classification...")
                    fake_res = self.deepfake_pipeline.postprocess(self.deepfake_pipeline.execute(None))
                    self._publish_event("deepfake.analysis.completed", fake_res)

    def _publish_event(self, event_type: str, data: dict):
        if self.producer is None:
            return
        payload = {
            "event_id": "MOCK_AI_EVENT_ID",
            "event_type": event_type,
            "timestamp": time.time() if "time" not in globals() else 1781489600,
            "data": data,
        }
        self.producer.send("scam.ai.status", value=payload)
        log.info(f"AI Service published event: {event_type}")

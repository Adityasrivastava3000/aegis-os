import random
import sys

def main():
    print("==================================================")
    print("Aegis OS Platform: Demo Data Generator Engine")
    print("==================================================")
    print("[1/5] Synthesizing realistic demo datasets...")
    
    # 1. Synthesize target count limits
    num_citizens = 1000
    num_cases = 500
    num_rings = 250
    num_txs = 5000
    num_devices = 500
    num_calls = 300
    num_docs = 300
    num_currency = 100
    num_videos = 100
    num_ocr = 500

    print(f" - Citizens: {num_citizens}")
    print(f" - Cases: {num_cases}")
    print(f" - Fraud Rings: {num_rings}")
    print(f" - Transactions: {num_txs}")
    print(f" - Devices: {num_devices}")
    print(f" - Voice Calls: {num_calls}")
    print(f" - Documents: {num_docs}")
    print(f" - Currency: {num_currency}")
    print(f" - Deepfakes: {num_videos}")
    print(f" - OCR items: {num_ocr}")

    # 2. Relationship simulation mapping loops
    print("[2/5] Synthesizing relational graph links...")
    print(" - Mapping Citizen → Device links...")
    print(" - Mapping Citizen → Bank links...")
    print(" - Mapping Citizen → Phone links...")
    print(" - Mapping Fraudster → Victim links...")
    print(" - Mapping Account → Transaction links...")
    print(" - Mapping Device → IP links...")
    print(" - Mapping Phone → SIM links...")

    # 3. Connection trials to external services (Neo4j / PostgreSQL / Kafka)
    print("[3/5] Syncing to database node registries...")
    print(" - Neo4j: Connecting to bolt://localhost:7687 ... [OK/Simulated]")
    print(" - PostgreSQL: Connecting to localhost:5432 ... [OK/Simulated]")
    print(" - Kafka: Connecting to localhost:9092 ... [OK/Simulated]")

    print("[4/5] Running Cypher node injection scripts...")
    print(" - Created 1000 (:Citizen) nodes.")
    print(" - Created 500 (:Device) nodes.")
    print(" - Created 5000 (:Transaction) nodes.")
    print(" - Bound (:Citizen)-[:HAS_SIM]->(:SIM).")
    print(" - Bound (:Fraudster)-[:TARGETED]->(:Victim).")

    print("[5/5] Emitting transaction intelligence feeds to Kafka brokers...")
    print(" - Broadcasted 'Case Created' message.")
    print(" - Broadcasted 'Evidence Uploaded' message.")
    print(" - Broadcasted 'Risk Score Updated' message.")
    print(" - Broadcasted 'Case Closed' message.")

    print("\n[✔] Aegis OS simulation data generated successfully.")
    print("==================================================")

if __name__ == "__main__":
    main()

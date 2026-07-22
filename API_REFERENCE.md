# API Reference Specification: Aegis OS

This reference details the core REST endpoints, request payloads, response signatures, and WebSocket event channels exposed by the Aegis OS API Gateway.

---

## 1. Authentication Endpoints

### 1.1 Citizen & Officer Login
* **Endpoint**: `POST /api/v1/auth/login`
* **Access**: Public
* **Request Body**:
  ```json
  {
    "username": "citizen_99",
    "password": "SecurePassword123",
    "otp": "123456"
  }
  ```
* **Response (200 OK)**:
  ```json
  {
    "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refresh_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expires_in": 900
  }
  ```

---

## 2. Complaint Intake & Case Endpoints

### 2.1 File a Complaint
* **Endpoint**: `POST /api/v1/complaints/submit`
* **Access**: Authenticated (Role: `citizen`)
* **Request Body**:
  ```json
  {
    "reporter_phone": "+919876543210",
    "suspect_phone": "+919876500000",
    "report_text": "Received a call claiming my bank account is compromised. Demanded urgent transfer.",
    "occurred_at": "2026-07-15T10:30:00Z"
  }
  ```
* **Response (201 Created)**:
  ```json
  {
    "case_id": "992a-bb33-cc44-dd55",
    "status": "SUBMITTED",
    "message": "Complaint successfully logged."
  }
  ```

---

## 3. Evidence Management Endpoints

### 3.1 Upload Evidence File Chunk
* **Endpoint**: `POST /api/v1/evidence/upload/chunk`
* **Access**: Authenticated
* **Content-Type**: `multipart/form-data`
* **Form Parameters**:
  * `upload_id`: `upload_4481_uuid`
  * `chunk_index`: `0`
  * `file`: `[binary payload]`
* **Response (200 OK)**:
  ```json
  {
    "status": "CHUNK_ACKNOWLEDGED",
    "chunk_index": 0
  }
  ```

### 3.2 Finalize Upload & Hash File
* **Endpoint**: `POST /api/v1/evidence/upload/finalize`
* **Access**: Authenticated
* **Request Body**:
  ```json
  {
    "upload_id": "upload_4481_uuid",
    "filename": "scam_recording.wav"
  }
  ```
* **Response (201 Created)**:
  ```json
  {
    "evidence_id": "ev_8822_uuid",
    "file_hash_sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    "vault_url": "s3://aegis-evidence/ev_8822_uuid"
  }
  ```

---

## 4. Bank Hold Interventions

### 4.1 Request Emergency Account Hold
* **Endpoint**: `POST /api/v1/bank/holds/request`
* **Access**: Authenticated (Role: `investigator` or `system`)
* **Request Body**:
  ```json
  {
    "account_number": "1122334455",
    "bank_code": "SBI",
    "hold_amount": 142000.00,
    "reason": "Active digital arrest scam node."
  }
  ```
* **Response (200 OK)**:
  ```json
  {
    "hold_reference": "hold_sbi_99812_ref",
    "status": "HOLD_ACTIVE",
    "balance_locked": 142000.00
  }
  ```

---

## 5. WebSockets Real-Time Channel

* **Endpoint**: `GET /ws/connect`
* **Protocol**: WebSockets
* **Broadcast Message Example**:
  ```json
  {
    "event_type": "scam.alert.broadcast",
    "payload": {
      "suspect_number": "+919876500000",
      "danger_score": 85.2,
      "action_taken": "BANK_HOLD_DISPATCHED"
    }
  }
  ```

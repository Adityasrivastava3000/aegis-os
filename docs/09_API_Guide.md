# 09. API Guide: REST, gRPC, and WebSockets

This document provides request/response contracts, authentication requirements, and error payloads for all external and internal Aegis OS endpoints.

---

## 1. Authentication & Ingress Endpoints

### 1.1 Citizen / Officer Keycloak Login
*   **Path**: `POST /api/v1/auth/login`
*   **Authentication**: None (Public).
*   **Request Body**:
    ```json
    {
      "username": "citizen_99",
      "password": "SecurePassword123",
      "otp": "123456"
    }
    ```
*   **Response (200 OK)**:
    ```json
    {
      "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refresh_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
      "expires_in": 900
    }
    ```

---

## 2. Complaint & Incident Endpoints

### 2.1 File a Complaint
*   **Path**: `POST /api/v1/complaints/submit`
*   **Authentication**: Bearer JWT.
*   **Request Body**:
    ```json
    {
      "reporter_phone": "+919876543210",
      "suspect_phone": "+919876500000",
      "report_text": "Received a call claiming my bank account is compromised. Demanded urgent transfer.",
      "occurred_at": "2026-07-15T10:30:00Z"
    }
    ```
*   **Response (201 Created)**:
    ```json
    {
      "case_id": "992a-bb33-cc44-dd55",
      "status": "SUBMITTED",
      "message": "Complaint successfully logged."
    }
    ```

---

## 3. Evidence Management Endpoints

### 3.1 Upload File Chunk
*   **Path**: `POST /api/v1/evidence/upload/chunk`
*   **Authentication**: Bearer JWT.
*   **Request Headers**:
    *   `Content-Type`: `multipart/form-data`
*   **Request Parameters (Form Data)**:
    *   `upload_id`: `upload_4481_uuid`
    *   `chunk_index`: `0`
    *   `file`: `[binary payload]`
*   **Response (200 OK)**:
    ```json
    {
      "status": "CHUNK_ACKNOWLEDGED",
      "chunk_index": 0
    }
    ```

### 3.2 Finalize File Upload
*   **Path**: `POST /api/v1/evidence/upload/finalize`
*   **Authentication**: Bearer JWT.
*   **Request Body**:
    ```json
    {
      "upload_id": "upload_4481_uuid",
      "filename": "scam_voice_record.wav"
    }
    ```
*   **Response (201 Created)**:
    ```json
    {
      "evidence_id": "ev_8822_uuid",
      "file_hash_sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      "vault_url": "s3://aegis-evidence/ev_8822_uuid"
    }
    ```

---

## 4. Bank Hold Endpoints

### 4.1 Dispatch Emergency Account Hold
*   **Path**: `POST /api/v1/bank/holds/request`
*   **Authentication**: Bearer JWT (Requires `investigator` or `system` role).
*   **Request Body**:
    ```json
    {
      "account_number": "1122334455",
      "bank_code": "SBI",
      "hold_amount": 142000.00,
      "reason": "Active digital arrest scam node."
    }
    ```
*   **Response (200 OK)**:
    ```json
    {
      "hold_reference": "hold_sbi_99812_ref",
      "status": "HOLD_ACTIVE",
      "balance_locked": 142000.00
    }
    ```

---

## 5. WebSockets Real-Time Channel

### 5.1 Real-Time System Updates
*   **Path**: `GET /ws/connect`
*   **Authentication**: Bearer Token Query Parameter.
*   **Protocol**: WebSocket.
*   **Pushed Alert Example**:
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

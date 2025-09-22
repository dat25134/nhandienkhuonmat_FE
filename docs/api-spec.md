API specification (backend implementation guide)

Notes
- All requests and responses use JSON (Content-Type: application/json).
- Timestamps are ISO 8601 strings in UTC.
- Images are base64-encoded strings (PNG recommended). Max 2.5 MB per image unless stated.
- Standard error format:
  { "error": { "code": "string", "message": "string", "details": object|null } }

Auth (optional, recommended)
- Header Authorization: Bearer <token>

1) Training: submit a person and three images
- Endpoint: POST /api/training
- Purpose: Persist a new/updated identity with three angles to build embeddings.
- Body:
  {
    "delegate": {
      "name": "string",
      "organization": "string",
      "position": "string",
      "email": "string",
      "phone": "string",
      "notes": "string" // optional, free text from Training UI
    },
    "images": [
      { "angle": "front"|"left"|"right", "image": "base64" }
    ],
    "meta": { "clientId": "string", "appVersion": "string" },
    "timestamp": "2025-01-01T00:00:00Z"
  }
- Response 200:
  { "id": "delegateId", "saved": true }
- 400: missing fields/invalid image
- 413: payload too large

2) Training: replace images for an existing person
- Endpoint: PUT /api/training/:delegateId/images
- Body: { "images": [ { "angle": "front|left|right", "image": "base64" } ] }
- Response 200: { "saved": true }

3) Recognition: submit one frame for recognition (check-in)
- Endpoint: POST /api/recognize
- Purpose: Stateless match of a single frame; backend applies dedup/cooldown as needed.
- Body:
  {
    "image": "base64",
    "angle": "front"|"left"|"right",  // informational only
    "deviceId": "string",               // unique per kiosk/camera
    "requestId": "string",              // optional client uuid for tracing
    "timestamp": "2025-01-01T00:00:00Z"
  }
- Response 200 (match):
  {
    "success": true,
    "delegate": { "id": "string", "name": "string", "organization": "string", "position": "string", "avatarUrl": "string|null" },
    "confidence": 0.0-1.0,
    "message": "string"
  }
- Response 200 (no match): { "success": false, "message": "No match" }
- 429: rate limited (see rate limits below)

4) Check-in event logging (optional, server-side can also emit on recognize)
- Endpoint: POST /api/checkin/events
- Body:
  { "delegateId": "string", "deviceId": "string", "timestamp": "…", "confidence": number }
- Response 200: { "logged": true }

5) Delegates: fetch one
- Endpoint: GET /api/delegates/:delegateId
- Response 200: { "id": "…", "name": "…", "organization": "…", "position": "…", "avatarUrl": "string|null" }
  // Optional extended fields if available: { notes: "string" }

6) Health
- Endpoint: GET /api/health
- Response 200: { "status": "ok", "version": "x.y.z", "time": "…" }

7) Optional configuration pull (client thresholds)
- Endpoint: GET /api/config
- Response 200: { "minConfidence": number, "cooldownMs": number, "maxImageBytes": number }

Idempotency and spam protection (recommendations for BE)
- Accept Idempotency-Key header for POST /api/recognize; same key within 5s window → single processing.
- Per-device throttling for /api/recognize: e.g. max 1 request / 1s sustained, burst 3.
- Presence cooldown on server: when a face is “active” for a device, suppress new matches for 3s unless identity changes.

Security & privacy
- Reject images larger than configured max or non-image data.
- Store only embeddings and minimal metadata; raw images optional and should be encrypted at rest.

Examples
- POST /api/recognize request (trimmed):
  {
    "image": "data:image/png;base64,iVBORw0…",
    "angle": "left",
    "deviceId": "KIOSK-01",
    "requestId": "0b2a9c2e-…",
    "timestamp": "2025-09-22T09:00:00Z"
  }
- Response (match):
  {
    "success": true,
    "delegate": { "id": "DEL001", "name": "Nguyễn Văn An", "organization": "Công ty ABC", "position": "Giám đốc", "avatarUrl": null },
    "confidence": 0.95,
    "message": "Welcome"
  }

Error codes (examples)
- invalid_payload, image_too_large, unauthorized, rate_limited, internal_error

Versions
- Include X-API-Version header from client; BE may version responses as needed.


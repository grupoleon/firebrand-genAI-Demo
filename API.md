# API Documentation

## Base URL
```
http://localhost:3000
```

## Authentication
Currently no authentication required (add in production).

---

## Chat Endpoints

### Send Message
Send a message in the conversation.

**Endpoint:** `POST /api/chat/message`

**Request Body:**
```json
{
  "message": "I want to build a landing page",
  "conversationId": "conv_1234567890_abcdef"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Great! What is the main purpose of this landing page?",
  "readyToBuild": false,
  "conversationId": "conv_1234567890_abcdef"
}
```

**Status Codes:**
- 200: Success
- 400: Missing required fields
- 500: Server error

---

### Get Conversation History
Retrieve all messages in a conversation.

**Endpoint:** `GET /api/chat/history/:conversationId`

**Response:**
```json
{
  "success": true,
  "messages": [
    {
      "role": "user",
      "content": "I want to build a landing page",
      "created_at": "2026-01-23T10:30:00Z"
    },
    {
      "role": "assistant",
      "content": "Great! What is the main purpose?",
      "created_at": "2026-01-23T10:30:05Z"
    }
  ],
  "conversationId": "conv_1234567890_abcdef"
}
```

---

### Start New Conversation
Create a new conversation session.

**Endpoint:** `POST /api/chat/new`

**Response:**
```json
{
  "success": true,
  "conversationId": "conv_1234567890_abcdef",
  "initialMessage": "Hello! I'm here to help you build a prototype..."
}
```

---

## Prototype Endpoints

### Generate Prototype
Generate an HTML prototype from conversation history.

**Endpoint:** `POST /api/prototype/generate`

**Request Body:**
```json
{
  "conversationId": "conv_1234567890_abcdef"
}
```

**Response:**
```json
{
  "success": true,
  "html": "<!DOCTYPE html>...",
  "version": 1,
  "conversationId": "conv_1234567890_abcdef"
}
```

**Status Codes:**
- 200: Success
- 400: Missing conversation ID
- 500: Generation error

---

### Get Latest Prototype
Retrieve the most recent prototype version.

**Endpoint:** `GET /api/prototype/latest/:conversationId`

**Response:**
```json
{
  "success": true,
  "prototype": {
    "id": 1,
    "conversation_id": "conv_1234567890_abcdef",
    "type": "html",
    "content": "<!DOCTYPE html>...",
    "version": 1,
    "status": "draft",
    "created_at": "2026-01-23T10:35:00Z"
  }
}
```

---

### Get All Prototype Versions
Retrieve all prototype versions for a conversation.

**Endpoint:** `GET /api/prototype/versions/:conversationId`

**Response:**
```json
{
  "success": true,
  "prototypes": [
    {
      "id": 1,
      "conversation_id": "conv_1234567890_abcdef",
      "type": "html",
      "version": 1,
      "status": "rejected",
      "created_at": "2026-01-23T10:35:00Z"
    },
    {
      "id": 2,
      "conversation_id": "conv_1234567890_abcdef",
      "type": "html",
      "version": 2,
      "status": "approved",
      "created_at": "2026-01-23T10:40:00Z"
    }
  ]
}
```

---

### Approve Prototype
Mark a prototype as approved.

**Endpoint:** `POST /api/prototype/approve`

**Request Body:**
```json
{
  "prototypeId": 1
}
```

**Response:**
```json
{
  "success": true,
  "message": "Prototype approved"
}
```

---

### Request Changes
Submit change requests for a prototype.

**Endpoint:** `POST /api/prototype/changes`

**Request Body:**
```json
{
  "prototypeId": 1,
  "conversationId": "conv_1234567890_abcdef",
  "changes": "Please make the header larger and add a contact form"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Change request submitted",
  "aiResponse": "I understand you want a larger header and a contact form. Let me clarify..."
}
```

---

## ClickUp Endpoints

### Create Task
Create a ClickUp task from an approved prototype.

**Endpoint:** `POST /api/clickup/create-task`

**Request Body:**
```json
{
  "conversationId": "conv_1234567890_abcdef"
}
```

**Response:**
```json
{
  "success": true,
  "taskId": "abc123",
  "taskUrl": "https://app.clickup.com/t/abc123",
  "assignedTo": "John Doe",
  "summary": "Project Summary:\n\nA modern landing page for a coffee shop..."
}
```

**Status Codes:**
- 200: Success
- 400: Missing conversation ID
- 500: ClickUp API error or summary generation failed

---

### Get Project Details
Retrieve project information for a conversation.

**Endpoint:** `GET /api/clickup/project/:conversationId`

**Response:**
```json
{
  "success": true,
  "project": {
    "id": 1,
    "conversation_id": "conv_1234567890_abcdef",
    "clickup_task_id": "abc123",
    "assigned_engineer_id": "eng_001",
    "summary": "Project summary text...",
    "created_at": "2026-01-23T11:00:00Z"
  }
}
```

---

## Error Responses

All endpoints may return error responses in this format:

```json
{
  "success": false,
  "error": "Error message describing what went wrong"
}
```

Common error status codes:
- 400: Bad Request (missing or invalid parameters)
- 404: Not Found (resource doesn't exist)
- 500: Internal Server Error

---

## Data Models

### Conversation
```typescript
{
  id: string,              // Unique identifier
  status: 'active' | 'completed' | 'cancelled',
  created_at: timestamp,
  updated_at: timestamp
}
```

### Message
```typescript
{
  id: number,
  conversation_id: string,
  role: 'user' | 'assistant',
  content: string,
  created_at: timestamp
}
```

### Prototype
```typescript
{
  id: number,
  conversation_id: string,
  type: 'html' | 'image' | 'flow',
  content: string,         // HTML, image URL, or flow text
  version: number,
  status: 'draft' | 'approved' | 'rejected',
  created_at: timestamp
}
```

### Project
```typescript
{
  id: number,
  conversation_id: string,
  clickup_task_id: string,
  assigned_engineer_id: string,
  summary: string,
  created_at: timestamp
}
```

---

## Rate Limiting

No rate limiting currently implemented. Consider adding in production:
- 100 requests per 15 minutes per IP
- 1000 requests per day per conversation

---

## Webhooks

Future implementation could include:
- Conversation status changes
- Prototype generation completion
- ClickUp task updates

---

## Example Flow

```javascript
// 1. Start new conversation
const newConv = await fetch('/api/chat/new', { method: 'POST' });
const { conversationId } = await newConv.json();

// 2. Send messages
await fetch('/api/chat/message', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    message: "I want to build a landing page",
    conversationId
  })
});

// 3. Generate prototype (when ready)
const prototype = await fetch('/api/prototype/generate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ conversationId })
});

// 4. Approve and create task
await fetch('/api/prototype/approve', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ prototypeId: 1 })
});

const task = await fetch('/api/clickup/create-task', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ conversationId })
});
```

# Chitchat API — Testing and Planning Notes

This document is the working guide for testing the Chitchat API and planning the
frontend integration. It is written so each endpoint can be tested step by step
against the live server and so any unusual behavior is recorded before code is
written.

It is not a general introduction. It is a checklist for work.

## Clean API Design

The live API is used directly for this project. The section below is a separate
proposal for how the same functionality could be designed more cleanly. It is a
design deliverable, not a contract the frontend follows against the live server.

### Goals

- Use consistent HTTP status codes.
- Use one response envelope everywhere.
- Use one conversation shape for both direct and group chats.
- Keep resource paths RESTful and predictable.
- Keep socket events small and consistent with the REST resources.

### Conventions

- Base URL: `https://api.chitchat.example.com/api`
- All JSON responses are wrapped in one envelope:

```json
{
  "data": {},
  "error": null
}
```

- Errors use standard status codes:

| Code | Meaning |
| --- | --- |
| `200` | Success |
| `201` | Resource created |
| `400` | Validation error |
| `401` | Missing or invalid token |
| `404` | Resource not found |
| `409` | Conflict, e.g. duplicate group name |
| `500` | Unexpected server error |

- Every protected request sends `Authorization: Bearer <token>`.
- A missing or invalid token always returns `401`, never `400`.

### Auth

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| `POST` | `/auth/login` | none | Log in or register by phone |
| `GET` | `/auth/me` | Bearer | Get the current user |

`POST /auth/login`

Request:

```json
{
  "phone": "+15551234567",
  "name": "Ada Lovelace"
}
```

Response:

```json
{
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "usr_123",
      "name": "Ada Lovelace",
      "phone": "+15551234567",
      "createdAt": "2026-08-21T10:11:52.529Z"
    }
  },
  "error": null
}
```

`GET /auth/me`

Response:

```json
{
  "data": {
    "id": "usr_123",
    "name": "Ada Lovelace",
    "phone": "+15551234567",
    "createdAt": "2026-08-21T10:11:52.529Z"
  },
  "error": null
}
```

### Users

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/users/search?q=` | Bearer | Search users by name or phone |

Response:

```json
{
  "data": [
    {
      "id": "usr_456",
      "name": "Grace Hopper",
      "phone": "+15550002222"
    }
  ],
  "error": null
}
```

### Conversations

A single conversation shape is used for both direct and group chats. Direct
chats have exactly two participants. Group chats have two or more participants
and always have a `name`.

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/conversations` | Bearer | List conversations |
| `POST` | `/conversations` | Bearer | Start a direct conversation |
| `GET` | `/conversations/{id}/messages` | Bearer | Get message history |
| `POST` | `/conversations/{id}/messages` | Bearer | Send a message |
| `POST` | `/conversations/group` | Bearer | Create a group |

`GET /conversations`

Response:

```json
{
  "data": [
    {
      "id": "cnv_123",
      "type": "direct",
      "name": null,
      "participants": [
        { "id": "usr_123", "name": "Ada Lovelace" },
        { "id": "usr_456", "name": "Grace Hopper" }
      ],
      "lastMessage": {
        "text": "Hello!",
        "senderId": "usr_456",
        "createdAt": "2026-08-21T12:05:05.076Z"
      },
      "updatedAt": "2026-08-21T12:05:05.311Z"
    }
  ],
  "error": null
}
```

`POST /conversations`

Request:

```json
{
  "userId": "usr_456"
}
```

Response (full shape, not a shortened one):

```json
{
  "data": {
    "id": "cnv_123",
    "type": "direct",
    "name": null,
    "participants": [
      { "id": "usr_123", "name": "Ada Lovelace" },
      { "id": "usr_456", "name": "Grace Hopper" }
    ],
    "lastMessage": null,
    "updatedAt": "2026-08-21T12:05:05.311Z"
  },
  "error": null
}
```

`GET /conversations/{id}/messages`

Query params: `limit` and `before` for pagination.

Response:

```json
{
  "data": {
    "messages": [
      {
        "id": "msg_123",
        "conversationId": "cnv_123",
        "senderId": "usr_123",
        "text": "Hello!",
        "createdAt": "2026-08-21T16:15:14.007Z"
      }
    ],
    "hasMore": false
  },
  "error": null
}
```

`POST /conversations/{id}/messages`

Request:

```json
{
  "text": "Hello!"
}
```

Response:

```json
{
  "data": {
    "id": "msg_124",
    "conversationId": "cnv_123",
    "senderId": "usr_123",
    "text": "Hello!",
    "createdAt": "2026-08-21T16:57:24.016Z"
  },
  "error": null
}
```

`POST /conversations/group`

Request:

```json
{
  "name": "Project Team",
  "participantIds": ["usr_456", "usr_789"]
}
```

Response:

```json
{
  "data": {
    "id": "cnv_456",
    "type": "group",
    "name": "Project Team",
    "participants": [
      { "id": "usr_123", "name": "Ada Lovelace" },
      { "id": "usr_456", "name": "Grace Hopper" },
      { "id": "usr_789", "name": "Alan Turing" }
    ],
    "createdBy": "usr_123",
    "admins": ["usr_123"],
    "lastMessage": null,
    "createdAt": "2026-08-21T16:57:56.168Z",
    "updatedAt": "2026-08-21T16:57:56.168Z"
  },
  "error": null
}
```

### Socket.io

The socket server lives at the root origin.

```js
const socket = io("https://api.chitchat.example.com", {
  auth: { token },
});
```

Client to server:

```json
{
  "event": "message:send",
  "payload": {
    "conversationId": "cnv_123",
    "text": "Hello!"
  }
}
```

Server to client:

- `message:new` — a new message arrived; payload matches the message object.
- `conversation:updated` — a conversation changed; the client refreshes its list.

### Why this is cleaner

- One envelope means one client-side response handler.
- `401` for missing/invalid token removes special-case status handling.
- One conversation shape removes the `participant` vs `participants` branch.
- Full conversation responses remove the need to refresh after create.
- `POST /conversations/{id}/messages` keeps message actions under the parent
  resource instead of a loose `/messages` route.
- Standard `201` for group creation signals creation explicitly.

---

## Base URLs

| Purpose | URL |
| --- | --- |
| REST API | `https://frontend-task-chatapp.onrender.com/api` |
| Socket.io | `https://frontend-task-chatapp.onrender.com` (root, not `/api`) |
| Health check | `https://frontend-task-chatapp.onrender.com/health` (root, not `/api`) |

## Authentication Setup

The API uses a bearer token. Before testing protected endpoints, a token must be
obtained.

### Steps to get a token in Swagger UI

1. Open `https://frontend-task-chatapp.onrender.com/docs/#/`.
2. Open `POST /auth/login`.
3. Click **Try it out**.
4. Enter a request body:

```json
{
  "phone": "+15551234567",
  "name": "Test User"
}
```

5. Click **Execute**.
6. Copy the `token` value from the response.

### Steps to authorize in Swagger UI

1. Click **Authorize** at the top of the page.
2. Paste the token into the **Value** field. No `Bearer` prefix is added here.
3. Click **Authorize**, then **Close**.

After this, the **Authorize** button shows **Logout**, and Swagger adds
`Authorization: Bearer <token>` to every request automatically.

### Notes

- A new phone number is registered automatically. An existing phone number logs
  in. There is no separate signup flow.
- The token is temporary. If a request fails later, get a fresh token by running
  `POST /auth/login` again.
- The token is stored in the browser only, not in `.env` or code.

## Testing Plan

Each endpoint below is listed with the request, the expected result, and any
notes found while testing.

### 1. `POST /auth/login`

Log in or register.

- **Auth:** none
- **Request body:**

```json
{
  "phone": "+15551234567",
  "name": "Test User"
}
```

- **Expected result:** `200 OK` with `token` and `user`.

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "6a882468e5d6aac97521e25e",
    "name": "Test User",
    "phone": "+15551234567",
    "createdAt": "2026-08-21T10:11:52.529Z"
  }
}
```

- **Checklist:**
  - [x] Call returns a token.
  - [x] A new phone number creates a user.
  - [x] An existing phone number returns a token.

### 2. `GET /auth/me`

Confirm the token works.

- **Auth:** `Bearer <token>`
- **Expected result:** `200 OK` with the current user.

```json
{
  "_id": "6a882468e5d6aac97521e25e",
  "name": "Test User",
  "phone": "+15551234567",
  "createdAt": "2026-08-21T10:11:52.529Z"
}
```

- **Checklist:**
  - [x] Token is accepted and returns the user.

### 3. `GET /users/search`

Find users by name or phone.

- **Auth:** `Bearer <token>`
- **Query param:** `q` (required)
- **Example:** `GET /users/search?q=Ada`
- **Expected result:** `200 OK` with an array of matching users.

```json
[
  {
    "_id": "6a88295ce5d6aac97521e62d",
    "name": "Ada Lovelace",
    "phone": "+8801733586288"
  }
]
```

- **Checklist:**
  - [x] Returns results for a name.
  - [x] Returns results for a phone number.

### 4. `GET /conversations`

List the current user's conversations.

- **Auth:** `Bearer <token>`
- **Expected result:** `200 OK` with an object whose `data` array holds the
  conversations. Direct conversations use `participant` (singular). Groups use
  `participants` (array), `name`, `createdBy`, and `admins`.

```json
{
  "data": [
    {
      "_id": "6a8891dfe5d6aac97523dd48",
      "type": "direct",
      "lastMessage": { "text": "Hello from Swagger!" },
      "updatedAt": "2026-08-21T17:59:40.000Z",
      "participant": {
        "_id": "6a88295ce5d6aac97521e62d",
        "name": "Ada Lovelace",
        "phone": "+8801733586288"
      }
    }
  ]
}
```

- **Checklist:**
  - [x] Returns a list for the current user.

### 5. `POST /conversations`

Start or open a direct conversation.

- **Auth:** `Bearer <token>`
- **Request body:**

```json
{
  "userId": "6a88295ce5d6aac97521e62d"
}
```

- **Expected result:** `200 OK` with the conversation id and participant ids.

```json
{
  "_id": "6a8891dfe5d6aac97523dd48",
  "participants": [
    "6a882468e5d6aac97521e25e",
    "6a88295ce5d6aac97521e62d"
  ],
  "createdAt": "2026-08-21T17:58:55.036Z"
}
```

- **Checklist:**
  - [x] Creates a conversation.
  - [x] Returns a conversation id that is used in later requests.

### 6. `POST /messages`

Send a message.

- **Auth:** `Bearer <token>`
- **Request body:**

```json
{
  "conversationId": "6a8891dfe5d6aac97523dd48",
  "text": "Hello from Swagger!"
}
```

- **Expected result:** `200 OK` with the created message.

```json
{
  "_id": "6a88920be5d6aac97523dedb",
  "conversation": "6a8891dfe5d6aac97523dd48",
  "sender": "6a882468e5d6aac97521e25e",
  "text": "Hello from Swagger!",
  "createdAt": "2026-08-21T17:59:39.976Z"
}
```

- **Checklist:**
  - [x] Message is created.

### 7. `GET /conversations/{id}/messages`

Read message history.

- **Auth:** `Bearer <token>`
- **Path param:** `id` (conversation id)
- **Example:** `GET /conversations/6a8891dfe5d6aac97523dd48/messages`
- **Expected result:** `200 OK` with `messages` and `hasMore`.

```json
{
  "messages": [
    {
      "_id": "6a88920be5d6aac97523dedb",
      "conversation": "6a8891dfe5d6aac97523dd48",
      "sender": "6a882468e5d6aac97521e25e",
      "text": "Hello from Swagger!",
      "createdAt": "2026-08-21T17:59:39.976Z"
    }
  ],
  "hasMore": false
}
```

- **Checklist:**
  - [x] Returns the message sent earlier.

### 8. `POST /conversations/group`

Create a group conversation.

- **Auth:** `Bearer <token>`
- **Request body:**

```json
{
  "name": "Project Team",
  "participantIds": [
    "6a88295ce5d6aac97521e62d",
    "6a882970e5d6aac97521e631"
  ]
}
```

- **Expected result:** `201 Created` with the group conversation.

```json
{
  "_id": "6a8891dfe5d6aac97523dd48",
  "type": "group",
  "name": "Project Team",
  "createdBy": "6a882468e5d6aac97521e25e",
  "admins": ["6a882468e5d6aac97521e25e"],
  "participants": [],
  "createdAt": "2026-08-21T17:57:56.168Z",
  "updatedAt": "2026-08-21T17:57:56.168Z"
}
```

- **Checklist:**
  - [ ] Group is created.

### 9. `GET /health`

Health check.

- **Auth:** none
- **URL:** root, not under `/api`
- **Expected result:** `200 OK` with `{ "status": "ok" }`.

```json
{
  "status": "ok"
}
```

## Socket.io Events

The socket server lives at the root origin, not the `/api` base.

```js
const socket = io("https://frontend-task-chatapp.onrender.com", {
  auth: { token },
});
```

### Client to server

#### `message:send`

```json
{
  "conversationId": "6a8891dfe5d6aac97523dd48",
  "text": "Hello!"
}
```

An optional acknowledgement callback may be provided.

### Server to client

#### `message:new`

A new message arrived. The payload matches the message returned by
`POST /messages`.

#### `conversation:updated`

A group the user is in changed. The client should refresh the conversation list.

## API Issues Found

These are recorded because they change how the frontend must be written.

- **Missing token returns `400`, not `401`.** The server returns `400` with
  `code: NO_TOKEN`. The client cannot rely on status `401` alone to detect a
  missing or expired session.
- **Empty and whitespace-only messages are accepted.** `POST /messages` with
  `"text": "   "` returns `200` and stores the message. The client must reject
  empty messages before sending.
- **The conversations list is wrapped in `data`.** `GET /conversations` returns
  `{ "data": [...] }`. Most other endpoints return the payload directly.
- **Direct and group conversations use different shapes.** Direct uses
  `participant` (singular); group uses `participants` (array) plus `name`,
  `createdBy`, and `admins`.
- **Start conversation response differs from the list item.** `POST
  /conversations` returns only `{ _id, participants, createdAt }`. It cannot be
  used as a full list entry without a refresh.
- **Health check is at the root, not under `/api`.** `GET /health` returns
  `200`, but `GET /api/health` returns `404`.
- **IDs must be pasted without leading spaces.** A leading space causes a
  `500 SERVER_ERROR` with a `Cast to ObjectId failed` message.

## Frontend Integration Plan

These issues map to the frontend work:

- Read the token from `localStorage`, not from environment variables.
- Attach `Authorization: Bearer <token>` only when a token exists.
- Do not treat `401` as the only auth error; also check the `code` field.
- Reject empty and whitespace-only messages before calling the API.
- Unwrap `data` for `GET /conversations`.
- Handle both `participant` and `participants` shapes when rendering the list.
- After `POST /conversations`, refresh the conversation list rather than
  trusting the short response.
- Use the root URL for Socket.io and for the health check.

# Claude API example

A minimal Node.js API that sends chat messages to Claude through the Anthropic SDK.

## Setup

1. Copy `.env.example` to `.env` and set `ANTHROPIC_API_KEY`.
2. Run `npm install`.
3. Start the server with `npm start`.

## Example

```bash
curl -X POST http://localhost:3000/api/chat \
  -H "content-type: application/json" \
  -d '{"message":"Write a short hello in Arabic"}'
```

Endpoints:

- `GET /health`
- `POST /api/chat` with `{ "message": "..." }`

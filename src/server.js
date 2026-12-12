import Anthropic from "@anthropic-ai/sdk";
import { createServer } from "node:http";

const port = Number(process.env.PORT || 3000);
const apiKey = process.env.ANTHROPIC_API_KEY;
const anthropic = apiKey ? new Anthropic({ apiKey }) : null;

function sendJson(response, statusCode, body) {
  response.writeHead(statusCode, {
    "content-type": "application/json",
    "cache-control": "no-store"
  });
  response.end(JSON.stringify(body));
}

async function readJson(request) {
  let body = "";

  for await (const chunk of request) {
    body += chunk;
  }

  try {
    return JSON.parse(body || "{}");
  } catch {
    throw new SyntaxError("Invalid JSON body");
  }
}

const server = createServer(async (request, response) => {
  if (request.method === "GET" && request.url === "/health") {
    sendJson(response, 200, { status: "ok" });
    return;
  }

  if (request.method === "POST" && request.url === "/api/chat") {
    if (!anthropic) {
      sendJson(response, 503, {
        error: "ANTHROPIC_API_KEY is not configured"
      });
      return;
    }

    try {
      const body = await readJson(request);
      const message = typeof body.message === "string" ? body.message.trim() : "";

      if (!message) {
        sendJson(response, 400, { error: "message is required" });
        return;
      }

      const result = await anthropic.messages.create({
        model: body.model || "claude-sonnet-4-5",
        max_tokens: 1024,
        messages: [{ role: "user", content: message }]
      });

      const text = result.content
        .filter((block) => block.type === "text")
        .map((block) => block.text)
        .join("");

      sendJson(response, 200, { text });
    } catch (error) {
      const statusCode = error instanceof SyntaxError ? 400 : 500;
      sendJson(response, statusCode, {
        error: statusCode === 400 ? "Invalid JSON body" : "Claude request failed"
      });
    }
    return;
  }

  sendJson(response, 404, { error: "Not found" });
});

server.listen(port, () => {
  console.log(`Claude API server listening on http://localhost:${port}`);
});

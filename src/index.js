/**
 * user-service
 * ----------------------------------------------------------------------------
 * Owns USER data. It is the single source of truth for whether a user exists.
 *
 * Cross-service rule (see workspace CLAUDE.md): no other service may read this
 * service's storage directly. order-service confirms a user exists by calling
 * GET /users/{id} below — never by sharing a database.
 *
 * Implemented with Node's built-in `http` module only (no dependencies) so the
 * demo runs with `node src/index.js` and nothing to install.
 *
 * Contract: workspace/shared-contracts/api-specs/user-service.openapi.yaml
 * If this code and that spec ever disagree, the SPEC wins and this code is the bug.
 */

const http = require("http");

// PORT is fixed in the architecture doc (:8081). Allow override for flexibility.
const PORT = process.env.PORT || 8081;

// In-memory store. A real service would use a database; the demo keeps it simple.
// Seeded with one user so order-service has something valid to validate against.
const users = new Map([
  ["u_1", { id: "u_1", name: "Ada Lovelace", email: "ada@example.com" }],
]);

// Monotonic id counter for newly created users (u_2, u_3, ...).
let nextId = 2;

/** Small helper: send a JSON response with the given status code. */
function sendJson(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Content-Length": Buffer.byteLength(payload),
  });
  res.end(payload);
}

/** Read and JSON-parse a request body; resolves null on empty/invalid bodies. */
function readJsonBody(req) {
  return new Promise((resolve) => {
    let raw = "";
    req.on("data", (chunk) => (raw += chunk));
    req.on("end", () => {
      if (!raw) return resolve(null);
      try {
        resolve(JSON.parse(raw));
      } catch {
        resolve(null);
      }
    });
  });
}

const server = http.createServer(async (req, res) => {
  const { method, url } = req;

  // --- Liveness probe -------------------------------------------------------
  if (method === "GET" && url === "/health") {
    return sendJson(res, 200, { status: "ok", service: "user-service" });
  }

  // --- List all users -------------------------------------------------------
  if (method === "GET" && url === "/users") {
    return sendJson(res, 200, [...users.values()]);
  }

  // --- Create a user --------------------------------------------------------
  if (method === "POST" && url === "/users") {
    const body = await readJsonBody(req);
    if (!body || !body.name || !body.email) {
      return sendJson(res, 400, { error: "name and email are required" });
    }
    const user = { id: `u_${nextId++}`, name: body.name, email: body.email };
    users.set(user.id, user);
    return sendJson(res, 201, user);
  }

  // --- Fetch one user (THIS is what order-service calls to validate) --------
  const match = url.match(/^\/users\/([^/]+)$/);
  if (method === "GET" && match) {
    const user = users.get(match[1]);
    if (!user) return sendJson(res, 404, { error: "user not found" });
    return sendJson(res, 200, user);
  }

  // --- Fallthrough ----------------------------------------------------------
  sendJson(res, 404, { error: "route not found" });
});

server.listen(PORT, () => {
  console.log(`[user-service] listening on http://localhost:${PORT}`);
});

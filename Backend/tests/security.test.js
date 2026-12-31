const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const { escapeRegex, escapeHtml } = require("../utils/security");
const { createRateLimiter } = require("../utils/rateLimit");
const {
  hasPermission,
  canManageRole,
  getPermissionsForRole,
} = require("../utils/permissions");

test("escapeRegex neutralizes regex metacharacters", () => {
  const malicious = "(a+)+$ [unclosed].*?";
  const escaped = escapeRegex(malicious);
  const re = new RegExp(escaped, "i");
  assert.equal(re.test(malicious), true);
  assert.equal(re.test("unrelated"), false);
});

test("escapeHtml encodes HTML injection characters", () => {
  const payload = `<script>alert("xss'&")</script>`;
  assert.equal(
    escapeHtml(payload),
    "&lt;script&gt;alert(&quot;xss&#39;&amp;&quot;)&lt;/script&gt;"
  );
});

test("RBAC enforces role hierarchy and least privilege", () => {
  assert.equal(hasPermission("owner", "org:audit-logs"), true);
  assert.equal(hasPermission("admin", "org:audit-logs"), true);
  assert.equal(hasPermission("manager", "org:audit-logs"), false);
  assert.equal(hasPermission("member", "task:read-all"), false);
  assert.equal(hasPermission("viewer", "task:read-all"), true);
  assert.equal(hasPermission("viewer", "task:create"), false);

  assert.equal(canManageRole("owner", "owner"), true);
  assert.equal(canManageRole("admin", "owner"), false);
  assert.equal(canManageRole("admin", "admin"), false);
  assert.equal(canManageRole("admin", "manager"), true);
  assert.equal(canManageRole("manager", "member"), false);

  assert.deepEqual(getPermissionsForRole("nonexistent"), []);
});

test("rateLimiter blocks requests past max within window", () => {
  const limiter = createRateLimiter({ windowMs: 60_000, max: 2 });
  const req = { ip: "127.0.0.1" };
  let statusCode = 200;
  let nextCount = 0;

  const res = {
    status(code) {
      statusCode = code;
      return { json: () => {} };
    },
  };
  const next = () => {
    nextCount++;
  };

  limiter(req, res, next);
  limiter(req, res, next);
  limiter(req, res, next);

  assert.equal(nextCount, 2);
  assert.equal(statusCode, 429);
});

test("routes load cleanly and have no removed emitOrgEvent calls", () => {
  const routesDir = path.join(__dirname, "..", "routes");
  for (const file of fs.readdirSync(routesDir)) {
    if (!file.endsWith(".js")) continue;
    const source = fs.readFileSync(path.join(routesDir, file), "utf8");
    assert.equal(
      source.includes("emitOrgEvent"),
      false,
      `${file} still references removed emitOrgEvent helper`
    );
    // Smoke-require every route module to catch top-level import/syntax bugs
    const router = require(path.join(routesDir, file));
    assert.equal(typeof router, "function", `${file} should export an Express router`);
  }
});

// Comprehensive test suite for AYQENIX Chat AI Real API + Database Integration
import http from "http";

const BASE_URL = "http://localhost:3000";

async function request(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const headers = options.headers || {};
  if (options.body && typeof options.body === "object") {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(url, {
    method: options.method || "GET",
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const contentType = response.headers.get("content-type") || "";
  let data = null;
  if (contentType.includes("application/json")) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  return { status: response.status, ok: response.ok, data };
}

async function runTests() {
  console.log("=================================================");
  console.log("AYQENIX Chat AI — Test Suite Execution");
  console.log("=================================================");
  let passedCount = 0;
  let totalCount = 0;

  function assert(condition, message) {
    totalCount++;
    if (condition) {
      console.log(`✅ [PASS] ${message}`);
      passedCount++;
    } else {
      console.error(`❌ [FAIL] ${message}`);
    }
  }

  // ---------------------------------------------------------------------------
  // 1. SYSTEM & AI DIAGNOSTIC STATUS
  // ---------------------------------------------------------------------------
  console.log("\n--- TEST SUITE 1: System & AI Diagnostic Status ---");
  const statusRes = await request("/api/chat/status");
  assert(statusRes.status === 200, "GET /api/chat/status returns 200 OK");
  assert(statusRes.data?.database?.status === "connected", "Database status reports 'connected'");
  assert(
    statusRes.data?.activeProvider === "gemini" || statusRes.data?.activeProvider === "openai",
    `AI Provider identified (${statusRes.data?.activeProvider}) with model ${statusRes.data?.activeModel}`
  );
  assert(!JSON.stringify(statusRes.data).includes("AIza"), "No raw API keys or secrets exposed in status response");

  // ---------------------------------------------------------------------------
  // 2. AUTHENTICATION & SESSION HANDLING
  // ---------------------------------------------------------------------------
  console.log("\n--- TEST SUITE 2: Authentication & Multi-User Handshake ---");
  // Login as Kishu (User A)
  const loginMeRes = await request("/api/auth/login", {
    method: "POST",
    body: {
      credential: "kishukishorsv123@gmail.com",
      password: "aetherPass2026!",
      type: "email",
    },
  });
  assert(loginMeRes.status === 200 && loginMeRes.data?.success, "Login User A (Kishu) succeeded");
  const tokenMe = loginMeRes.data?.token;
  assert(typeof tokenMe === "string" && tokenMe.length > 20, "User A received secure signed session token");

  // Login as Zara (User B)
  const loginZaraRes = await request("/api/auth/login", {
    method: "POST",
    body: {
      credential: "zara.prod@ayqenix.io",
      password: "zaraPass2026!",
      type: "email",
    },
  });
  assert(loginZaraRes.status === 200 && loginZaraRes.data?.success, "Login User B (Zara) succeeded");
  const tokenZara = loginZaraRes.data?.token;

  // Invalid password check
  const badLoginRes = await request("/api/auth/login", {
    method: "POST",
    body: {
      credential: "kishukishorsv123@gmail.com",
      password: "wrongPassword999!",
      type: "email",
    },
  });
  assert(badLoginRes.status === 401, "Invalid password correctly rejected with 401 Unauthorized");

  // ---------------------------------------------------------------------------
  // 3. DATABASE CONVERSATION CRUD OPERATIONS
  // ---------------------------------------------------------------------------
  console.log("\n--- TEST SUITE 3: Database Conversation CRUD Operations ---");
  // Create Conversation for User A
  const createConvRes = await request("/api/conversations", {
    method: "POST",
    headers: { Authorization: `Bearer ${tokenMe}` },
    body: { title: "Automated Integration Test Chat", type: "ai_chat" },
  });
  assert(createConvRes.status === 200 && createConvRes.data?.id, "Created new conversation in persistent database");
  const convId = createConvRes.data?.id;

  // Verify conversation is in User A's list
  const listMeRes = await request("/api/conversations", {
    headers: { Authorization: `Bearer ${tokenMe}` },
  });
  assert(
    listMeRes.data?.some((c) => c.id === convId),
    "New conversation retrieved from database in User A's conversation list"
  );

  // Rename Conversation
  const renameRes = await request(`/api/conversations/${convId}`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${tokenMe}` },
    body: { title: "Renamed AI Test Channel" },
  });
  assert(renameRes.status === 200 && renameRes.data?.conversation?.title === "Renamed AI Test Channel", "Conversation successfully renamed in database");

  // ---------------------------------------------------------------------------
  // 4. SECURITY & CROSS-USER ISOLATION TESTS
  // ---------------------------------------------------------------------------
  console.log("\n--- TEST SUITE 4: Security & Cross-User Isolation ---");
  // User B (Zara) attempts to access User A's (Kishu) private conversation
  const unauthorizedGetRes = await request(`/api/conversations/${convId}`, {
    headers: { Authorization: `Bearer ${tokenZara}` },
  });
  assert(unauthorizedGetRes.status === 403, "User B blocked from accessing User A's conversation (HTTP 403 Forbidden)");

  // User B attempts to rename User A's conversation
  const unauthorizedPatchRes = await request(`/api/conversations/${convId}`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${tokenZara}` },
    body: { title: "Hacked by User B" },
  });
  assert(unauthorizedPatchRes.status === 403, "User B blocked from modifying User A's conversation (HTTP 403 Forbidden)");

  // User B attempts to delete User A's conversation
  const unauthorizedDeleteRes = await request(`/api/conversations/${convId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${tokenZara}` },
  });
  assert(unauthorizedDeleteRes.status === 403, "User B blocked from deleting User A's conversation (HTTP 403 Forbidden)");

  // ---------------------------------------------------------------------------
  // 5. REAL AI API INTEGRATION & VALIDATION (/api/chat)
  // ---------------------------------------------------------------------------
  console.log("\n--- TEST SUITE 5: Real AI Provider Integration & Validation ---");
  // Validation: empty prompt
  const emptyPromptRes = await request("/api/chat", {
    method: "POST",
    headers: { Authorization: `Bearer ${tokenMe}` },
    body: { conversationId: convId, message: "   ", stream: false },
  });
  assert(emptyPromptRes.status === 400, "Empty prompt correctly rejected with HTTP 400 Validation Error");

  // Real AI prompt call (non-streaming verification to assert actual model text)
  console.log("Sending real prompt to live AI model...");
  const aiPromptRes = await request("/api/chat", {
    method: "POST",
    headers: { Authorization: `Bearer ${tokenMe}` },
    body: {
      conversationId: convId,
      message: "Reply in exactly 4 words: Hello from AYQENIX AI",
      stream: false,
    },
  });

  assert(aiPromptRes.status === 200, "POST /api/chat responded with HTTP 200 OK");
  const assistantMsgText = aiPromptRes.data?.assistantMessage?.text || "";
  assert(
    typeof assistantMsgText === "string" && assistantMsgText.length > 0,
    `Genuine AI response generated: "${assistantMsgText.trim()}"`
  );

  // Verify persistence of user and assistant messages in DB
  const getMessagesRes = await request(`/api/conversations/${convId}/messages`, {
    headers: { Authorization: `Bearer ${tokenMe}` },
  });
  assert(
    getMessagesRes.data?.some((m) => m.role === "user" && m.text.includes("Hello from AYQENIX")),
    "User prompt persisted in database"
  );
  assert(
    getMessagesRes.data?.some((m) => m.role === "assistant" && m.text.length > 0),
    "Assistant AI response persisted in database with role 'assistant'"
  );

  // ---------------------------------------------------------------------------
  // 6. DELETE CONVERSATION & CLEANUP
  // ---------------------------------------------------------------------------
  console.log("\n--- TEST SUITE 6: Conversation Deletion & Message Cascade ---");
  const deleteRes = await request(`/api/conversations/${convId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${tokenMe}` },
  });
  assert(deleteRes.status === 200, "DELETE /api/conversations/:id returned 200 OK");

  const verifyDeletedRes = await request(`/api/conversations/${convId}`, {
    headers: { Authorization: `Bearer ${tokenMe}` },
  });
  assert(verifyDeletedRes.status === 404, "Deleted conversation no longer retrievable (HTTP 404 Not Found)");

  // ---------------------------------------------------------------------------
  // SUMMARY
  // ---------------------------------------------------------------------------
  console.log("=================================================");
  console.log(`Results: ${passedCount} / ${totalCount} tests passed (${Math.round((passedCount / totalCount) * 100)}%)`);
  console.log("=================================================");

  if (passedCount === totalCount) {
    process.exit(0);
  } else {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error("Test execution fatal error:", err);
  process.exit(1);
});

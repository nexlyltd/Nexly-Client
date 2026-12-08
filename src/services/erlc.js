const BASE = "https://api.policeroleplay.community/v1";

async function request(endpoint, options = {}) {
  const key = process.env.ERLC_API_KEY;
  if (!key) throw new Error("ERLC_API_KEY is not configured.");

  const response = await fetch(`${BASE}${endpoint}`, {
    method: options.method || "GET",
    headers: { "Server-Key": key, "Content-Type": "application/json" },
    body: options.body ? JSON.stringify(options.body) : undefined,
    signal: AbortSignal.timeout(12_000)
  });

  const raw = await response.text();
  let data;
  try { data = raw ? JSON.parse(raw) : {}; }
  catch { data = { message: raw }; }

  if (!response.ok) {
    throw new Error(data.message || data.error || `ERLC API returned HTTP ${response.status}`);
  }
  return data;
}

module.exports = {
  getServerStatus: () => request("/server"),
  getPlayers: () => request("/server/players"),
  getQueue: () => request("/server/queue"),
  getServerInfo: () => request("/server/info"),
  runCommand: command => request("/server/command", { method: "POST", body: { command } })
};
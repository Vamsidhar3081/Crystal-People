// Thin client for the /api/ai serverless function (which holds the Groq key).
async function post(action, payload) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 30000);
  const startedAt = Date.now();
  let responseReceived = false;
  console.info('[ai-client] request started', { action });
  try {
    const res = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, payload }),
      signal: ctrl.signal,
    });
    responseReceived = true;
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      console.error('[ai-client] API returned an error', { action, status: res.status });
      throw new Error(data.error || 'The AI service is unavailable right now. Please try again.');
    }
    if (typeof data?.source !== 'string') {
      console.error('[ai-client] API returned an unexpected response', { action, status: res.status });
      throw new Error('The AI endpoint returned an unexpected response. Check the server logs.');
    }
    console.info('[ai-client] response received', {
      action,
      status: res.status,
      source: data.source,
      reason: data.reason || null,
      durationMs: Date.now() - startedAt,
    });
    return data;
  } catch (err) {
    if (err.name === 'AbortError') {
      console.error('[ai-client] request timed out', { action, durationMs: Date.now() - startedAt });
      throw new Error('The AI took too long to respond. Please try again.');
    }
    if (!responseReceived) {
      console.error('[ai-client] network request failed', { action, errorName: err.name });
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export const coachReview = (payload) => post('coach', payload);
export const getInsights = (payload) => post('insights', payload);

export const FALLBACK_REASONS = {
  rate_limited: 'The AI is rate-limited right now, so built-in checks were used instead.',
  no_key: 'The AI key is not configured, so built-in checks were used instead.',
  timeout: 'The AI was slow to respond, so built-in checks were used instead.',
  upstream: 'The AI provider rejected or failed the request. Check the server logs for its HTTP status.',
  bad_json: 'The AI provider returned an invalid response. Check the server logs for details.',
  empty: 'The AI provider returned an empty response.',
  default: 'The AI was unavailable, so built-in checks were used instead.',
};

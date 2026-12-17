import axios from 'axios';

// The backend runs on the same machine that serves this page, so use the
// host the browser is already talking to (LAN IP, Tailscale IP, localhost...).
// VITE_API_BASE_URL can still override this if the API lives elsewhere.
const API_BASE =
  import.meta.env.VITE_API_BASE_URL ||
  `http://${window.location.hostname}:8001`;

const API = axios.create({
  baseURL: API_BASE,
  timeout: 120_000, // 2 min — LLM inference can be slow
  headers: { 'Content-Type': 'application/json' },
});

/* ── Conversations ──────────────────────────────────────── */

export const getConversations = () =>
  API.get('/conversations').then((r) => r.data);

export const getConversation = (id) =>
  API.get(`/conversations/${id}`).then((r) => r.data);

export const createConversation = (title = null) =>
  API.post('/conversations', { title }).then((r) => r.data);

export const deleteConversation = (id) =>
  API.delete(`/conversations/${id}`);

/* ── Chat ───────────────────────────────────────────────── */

export const sendMessage = (conversationId, prompt) =>
  API.post('/chat', { conversation_id: conversationId, prompt }).then(
    (r) => r.data
  );

export default API;

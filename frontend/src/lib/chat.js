import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL?.replace(/\/$/, "");

const api = axios.create({
  // Vite proxies /api to the Node backend during local development.
  // Set VITE_API_URL to the backend origin when the frontend and backend are hosted separately.
  baseURL: API_URL
    ? `${API_URL}/api`
    : "/api",
});

function errorMessage(error) {
  let data = error.response?.data;
  if (typeof data === "string") {
    try {
      data = JSON.parse(data);
    } catch {
      // Keep plain text responses available for the fallback below.
    }
  }
  if (typeof data === "object" && data?.error) return data.error;
  if (typeof data === "string" && /<\s*!doctype\s+html/i.test(data)) {
    return "The chat request reached a web page instead of the backend API. Check VITE_API_URL and that the backend is running.";
  }
  if (error.code === "ERR_NETWORK") {
    return "Could not reach the chat backend. Check that it is running and that the API URL is configured.";
  }
  return error.message || "Chat request failed.";
}

export async function streamChat({ message, history, webSearch, signal, getToken, onToken, onDone }) {
  let buffer = "";
  let receivedLength = 0;
  let receivedDone = false;

  function processEvents(text) {
    buffer += text;
    let splitAt = buffer.search(/\r?\n\r?\n/);
    while (splitAt !== -1) {
      const rawEvent = buffer.slice(0, splitAt);
      const separator = buffer.slice(splitAt).match(/^\r?\n\r?\n/)[0];
      buffer = buffer.slice(splitAt + separator.length);
      const line = rawEvent.split(/\r?\n/).find((item) => item.startsWith("data:"));
      if (line) {
        const data = JSON.parse(line.slice(5).trim());
        if (data.error) throw new Error(data.error);
        if (data.token) onToken(data.token);
        if (data.done) {
          receivedDone = true;
          onDone(data.sources || []);
        }
      }
      splitAt = buffer.search(/\r?\n\r?\n/);
    }
  }

  try {
    const token = await getToken();
    if (!token) throw new Error("Your session expired. Sign in again to continue.");
    const response = await api.post("/chat", { message, history, webSearch }, {
      responseType: "text",
      signal,
      headers: { Authorization: `Bearer ${token}` },
      onDownloadProgress: (event) => {
        const responseType = event.event?.target?.getResponseHeader?.("content-type") || "";
        if (responseType && !responseType.includes("text/event-stream")) return;
        const responseText = event.event?.target?.responseText;
        if (typeof responseText !== "string") return;
        const newText = responseText.slice(receivedLength);
        receivedLength = responseText.length;
        processEvents(newText);
      },
    });
    const contentType = response.headers["content-type"] || "";
    if (!contentType.includes("text/event-stream")) {
      if (typeof response.data === "string" && /<\s*!doctype\s+html/i.test(response.data)) {
        throw new Error("The chat request reached a web page instead of the backend API. Check VITE_API_URL and that the backend is running.");
      }
      const data = response.data;
      throw new Error(data?.error || "The backend returned an unexpected response instead of a chat stream.");
    }
  } catch (error) {
    if (error.code === "ERR_CANCELED") throw error;
    throw new Error(error.response || error.code ? errorMessage(error) : error.message);
  }

  if (!receivedDone) {
    throw new Error("The backend closed the chat stream before sending a completion event.");
  }
}

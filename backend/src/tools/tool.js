import { tavily } from "@tavily/core";
import { tool } from "langchain";
import * as z from "zod";

let tavilyTool;

function getTavilyTool() {
  if (!process.env.TAVILY_API_KEY) {
    throw new Error("Web research is enabled, but TAVILY_API_KEY is not configured in backend/.env.");
  }
  tavilyTool ||= tavily({ apiKey: process.env.TAVILY_API_KEY });
  return tavilyTool;
}

export async function retrieveResearchContext(query) {
  const tavilyClient = getTavilyTool();
  const searchResponse = await tavilyClient.search(query, { maxResults: 5 });
  const searchResults = Array.isArray(searchResponse.results) ? searchResponse.results : [];
  const documents = searchResults
    .filter((item) => item?.url)
    .map((item) => ({
      title: item.title || item.url,
      url: item.url,
      content: item.content || item.snippet || "",
    }));

  // Enrich a few search snippets with page text. If extraction fails, keep the
  // search snippets so retrieval can still support the answer.
  const urlsToExtract = documents.slice(0, 3).map((item) => item.url);
  if (urlsToExtract.length) {
    try {
      const extraction = await tavilyClient.extract(urlsToExtract, {
        extractDepth: "advanced",
        format: "markdown",
      });
      const extractedByUrl = new Map(
        (extraction.results || []).map((item) => [item.url, item.rawContent || item.content || ""]),
      );
      for (const document of documents) {
        const extracted = extractedByUrl.get(document.url);
        if (extracted) document.content = extracted;
      }
    } catch {
      // Search snippets remain useful when a source cannot be extracted.
    }
  }

  const maxContextLength = 12_000;
  let remaining = maxContextLength;
  const context = documents.map((document, index) => {
    const excerpt = document.content.slice(0, remaining).trim();
    remaining -= excerpt.length;
    return `Source ${index + 1}: ${document.title}\nURL: ${document.url}\n${excerpt}`;
  }).filter((item) => item.endsWith("\n") || item.trim().length > 0).join("\n\n");

  return {
    context,
    sources: documents.map(({ title, url }) => ({ title, url })),
  };
}

export const webSearch = tool(
  async ({ query }) => JSON.stringify((await getTavilyTool().search(query, { maxResults: 5 })).results ?? []),
  { name: "web_search", description: "Search the web for information.", schema: z.object({ query: z.string().describe("Search query") }) },
);

export const visitPage = tool(
  async ({ url }) => {
    const data = await getTavilyTool().extract([url], { extractDepth: "advanced", format: "markdown" });
    return data.results?.[0]?.rawContent ?? JSON.stringify(data);
  },
  { name: "visit_page", description: "Read and extract content from a URL.", schema: z.object({ url: z.string().describe("URL to read") }) },
);

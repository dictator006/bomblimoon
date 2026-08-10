import "./lib/error-capture";
import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

type ServerEntry = {
  fetch: (
    request: Request,
    env: unknown,
    ctx: unknown,
  ) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }

  return serverEntryPromise;
}

async function normalizeCatastrophicSsrResponse(
  response: Response,
): Promise<Response> {
  if (response.status < 500) return response;

  const contentType = response.headers.get("content-type") ?? "";

  if (!contentType.includes("application/json")) {
    console.error("SSR 500 response:", response.status, contentType);
    return response;
  }

  const body = await response.clone().text();

  console.error("SSR ERROR BODY:", body);

  if (!isH3SwallowedErrorBody(body)) {
    return response;
  }

  const capturedError = consumeLastCapturedError();

  console.error(
    "H3 swallowed SSR error:",
    capturedError ?? new Error(body),
  );

  return new Response(renderErrorPage(), {
    status: 500,
    headers: {
      "content-type": "text/html; charset=utf-8",
    },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as {
      unhandled?: unknown;
      message?: unknown;
    };

    return (
      payload.unhandled === true &&
      payload.message === "HTTPError"
    );
  } catch {
    return false;
  }
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    console.log("REQUEST:", request.method, request.url);

    try {
      const handler = await getServerEntry();

      console.log("SERVER ENTRY LOADED");

      const response = await handler.fetch(request, env, ctx);

      console.log(
        "RESPONSE:",
        response.status,
        response.headers.get("content-type"),
      );

      return await normalizeCatastrophicSsrResponse(response);
    } catch (error) {
      console.error("FATAL SSR ERROR:", error);

      return new Response(renderErrorPage(), {
        status: 500,
        headers: {
          "content-type": "text/html; charset=utf-8",
        },
      });
    }
  },
};

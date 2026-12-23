/**
 * @module
 *
 * Main SDK client for the Seclai API.
 *
 * Exports the {@link Seclai} class which provides typed convenience methods for
 * every API endpoint, plus low-level {@link Seclai.request | request()} and
 * {@link Seclai.requestRaw | requestRaw()} escape hatches, streaming helpers,
 * and automatic pagination.
 */
import {
  SeclaiAPIStatusError,
  SeclaiAPIValidationError,
  SeclaiConfigurationError,
  SeclaiError,
  SeclaiStreamingError,
} from "./errors";
import type { ApiVersion } from "./versions";
import { KNOWN_API_VERSIONS } from "./versions";
import type { AuthState } from "./auth";
import { resolveCredentialChain, resolveAuthHeaders } from "./auth";
import type {
  AgentRunEvent,
  AddEmailDomainInput,
  AgentAttachmentRefsApiResponse,
  AcceptedAttachmentsResponse,
  SetAcceptedAttachmentsInput,
  ContentAttachmentsListResponse,
  ContentAttachmentDetailResponse,
  EmailSourceRejectionListResponse,
  AgentCallerApiResponse,
  AgentDefinitionImportErrorResponse,
  AgentDefinitionResponse,
  AgentEmailOptOutListResponse,
  AgentExportResponse,
  AgentImportPreviewRequest,
  AgentImportPreviewResponse,
  AgentListResponse,
  AgentRunListResponse,
  AgentRunRequest,
  AgentRunResponse,
  AgentRunStreamRequest,
  AgentSummaryResponse,
  AgentUsingCloudDriveResponse,
  CloudDriveProviderResponse,
  CloudDriveRejectionResponse,
  CloudDriveResponse,
  CloudDriveUpdateRequest,
  EmbeddingModelListResponse,
  ListSourceContentsOptions,
  RerankerModelListResponse,
  GenerationTierListResponse,
  SourceContentStatusListResponse,
  SourceContentStatusResponse,
  AgentTraceSearchRequest,
  AgentTraceSearchResponse,
  AiAssistantAcceptRequest,
  AiAssistantAcceptResponse,
  AiAssistantFeedbackRequest,
  AiAssistantFeedbackResponse,
  AiAssistantGenerateRequest,
  AiAssistantGenerateResponse,
  AiConversationHistoryResponse,
  AddCommentRequest,
  AddConversationTurnRequest,
  BlockEmailSenderRequest,
  BlockedEmailSenderListResponse,
  BlockedEmailSenderResponse,
  CancelQueuedRunsResponse,
  ChangeStatusRequest,
  CompatibleRunListResponse,
  CompactionTestResponse,
  ContentDetailResponse,
  ContentEmbeddingsListResponse,
  ContentFileUploadResponse,
  CreateAgentRequest,
  CreateAlertConfigRequest,
  CreateEvaluationCriteriaRequest,
  CreateEvaluationResultRequest,
  CreateExportRequest,
  CreateKnowledgeBaseBody,
  CreateMemoryBankBody,
  CreateSolutionRequest,
  CreateSourceBody,
  DmarcSummaryResponse,
  EmailDomainResponse,
  EmailDomainsListResponse,
  EmailTriggerConfigResponse,
  EstimateExportRequest,
  EstimateExportResponse,
  EvaluationCriteriaResponse,
  EvaluationCriteriaListResponse,
  ApiVersionResponse,
  AlertDetailResponse,
  AlertCommentResponse,
  AlertSubscriberResponse,
  UnreadCountResponse,
  ModelRecommendationsResponse,
  ModelRecommendationResponse,
  ExperimentListResponse,
  ExperimentSummaryResponse,
  ExperimentDetailResponse,
  CreateExperimentResponse,
  CancelExperimentResponse,
  SearchResponse,
  SearchResultResponse,
  OkResponse,
  AlertResponse,
  AlertConfigResponse,
  ModelAlertResponse,
  AlertListResponse,
  AlertConfigListResponse,
  ModelAlertListResponse,
  EvaluationResultListResponse,
  EvaluationResultResponse,
  EvaluationResultSummaryResponse,
  EvaluationResultWithCriteriaListResponse,
  EvaluationRunSummaryListResponse,
  ExportListResponse,
  ExportResponse,
  FileUploadResponse,
  GenerateAgentStepsRequest,
  GenerateAgentStepsResponse,
  GenerateStepConfigRequest,
  GenerateStepConfigResponse,
  GovernanceAiAcceptResponse,
  GovernanceAiAssistantRequest,
  GovernanceAiAssistantResponse,
  GovernanceConversationResponse,
  InboundEmailRejectionResponse,
  InboundEmailStatusResponse,
  InlineTextReplaceRequest,
  InlineTextUploadRequest,
  KnowledgeBaseListResponse,
  KnowledgeBaseResponse,
  LinkResourcesRequest,
  ListOptions,
  MarkAiSuggestionRequest,
  MarkConversationTurnRequest,
  MemoryBankAcceptRequest,
  MemoryBankAiAssistantRequest,
  MemoryBankAiAssistantResponse,
  MemoryBankLastConversationResponse,
  MeResponse,
  MemoryBankListResponse,
  MemoryBankResponse,
  NonManualEvaluationSummaryResponse,
  OrganizationAlertPreferenceListResponse,
  OrganizationAlertPreferenceResponse,
  PlaygroundCreateRequest,
  CreateExperimentInput,
  PromptModelResponse,
  ProviderGroupResponse,
  RemoveEmailDomainResponse,
  ResumeInboundResponse,
  SendTestEmailResponse,
  SetAutoBlockModeRequest,
  SetEmailTriggerConfigRequest,
  SolutionConversationResponse,
  SolutionListResponse,
  SolutionResponse,
  SortableListOptions,
  SourceEmbeddingMigrationResponse,
  SourceListResponse,
  SourceResponse,
  StandaloneTestCompactionRequest,
  StartSourceEmbeddingMigrationRequest,
  TestCompactionRequest,
  TestDraftEvaluationRequest,
  TestDraftEvaluationResponse,
  UnlinkResourcesRequest,
  UpdateAgentDefinitionRequest,
  UpdateAgentRequest,
  AgentVersionListResponse,
  AgentVersionLedgerResponse,
  AgentVersionPromoteResponse,
  AgentVersionTagResponse,
  VersionTagNameListResponse,
  UpdateAlertConfigRequest,
  UpdateEvaluationCriteriaRequest,
  UpdateKnowledgeBaseBody,
  UpdateMemoryBankBody,
  UpdateOrganizationAlertPreferenceRequest,
  UpdateSolutionRequest,
  UpdateSourceBody,
  UploadAgentInputApiResponse,
  AgentExampleListResponse,
  ListAgentExamplesOptions,
  SetSlackTriggerConfigRequest,
  SlackTriggerConfigResponse,
  SetMetadataKeysRequest,
  MetadataKeysResponse,
  KnowledgeBaseMetadataKeyStatsResponse,
  ListSolutionsOptions,
  ListMemoryBanksOptions,
  ListEvaluationResultsOptions,
  ListAgentEvaluationResultsOptions,
  ListEvaluationRunsOptions,
  ListCompatibleRunsOptions,
  DateRangeOptions,
  OffsetPageOptions,
  ListAlertsOptions,
  ListAlertConfigsOptions,
  ListOrganizationAlertPreferencesOptions,
  ListModelAlertsOptions,
  ModelRecommendationsOptions,
} from "./types";

/** Default API base URL (can be overridden with `baseUrl` or `SECLAI_API_URL`). */
export const SECLAI_API_URL = "https://api.seclai.com";

/** A `fetch`-compatible function (e.g. `globalThis.fetch` or `undici.fetch`). */
export type FetchLike = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

/**
 * Token provider: a synchronous or asynchronous function that returns an
 * access token string.  Called on every request to allow automatic refresh.
 */
export type AccessTokenProvider = () => string | Promise<string>;

/** Configuration for the {@link Seclai} client. */
export interface SeclaiOptions {
  /** API key used for authentication. Defaults to `process.env.SECLAI_API_KEY` when available. */
  apiKey?: string;
  /**
   * Static bearer access token **or** a provider function that returns one.
   * Mutually exclusive with `apiKey`.
   */
  accessToken?: string | AccessTokenProvider;
  /** API base URL. Defaults to `process.env.SECLAI_API_URL` when available, else {@link SECLAI_API_URL}. */
  baseUrl?: string;
  /** Header name to use for the API key. Defaults to `x-api-key`. */
  apiKeyHeader?: string;
  /** Extra headers to include on every request. */
  defaultHeaders?: Record<string, string>;
  /** Optional `fetch` implementation for environments without a global `fetch`. */
  fetch?: FetchLike;
  /**
   * SSO profile name to load from `~/.seclai/config`.
   * Defaults to `process.env.SECLAI_PROFILE`, then `"default"`.
   */
  profile?: string;
  /**
   * Override the config directory path (default: `SECLAI_CONFIG_DIR` env var or `~/.seclai/`).
   */
  configDir?: string;
  /**
   * Whether to auto-refresh expired SSO tokens. Defaults to `true`.
   * Set to `false` in environments that should not write to disk.
   */
  autoRefresh?: boolean;
  /**
   * Target organization account ID. Sent as `X-Account-Id` header.
   * Overrides the profile's `sso_account_id` when using SSO auth.
   */
  accountId?: string;
  /**
   * Dated API version (`YYYY-MM-DD`) sent as the `Seclai-Version` header, opting
   * this client into backward-incompatible API changes released on or before
   * that date.
   *
   * Left unset the header is omitted and the account's pinned baseline applies,
   * so responses keep their current shapes and upgrading the SDK alone never
   * changes the wire contract. Pin the account instead with
   * {@link Seclai.updateApiVersion}, and read what a request resolves to with
   * {@link Seclai.getApiVersion}.
   *
   * From `2026-07-27` the API rejects undeclared query parameters with a 422
   * rather than ignoring them, and list endpoints return the canonical
   * `{data, pagination}` envelope.
   */
  apiVersion?: ApiVersion;
  /**
   * Permit an {@link apiVersion} this release was not built against.
   *
   * Off by default. A newer API version can change response shapes, and this
   * client would decode them incorrectly rather than reject them — a
   * request-side mistake answers 422, but a reshaped response just mis-decodes,
   * silently. Prefer upgrading the package.
   */
  allowUnknownApiVersion?: boolean;
}

// ─── Internal Helpers ────────────────────────────────────────────────────────

function getEnv(name: string): string | undefined {
  const p = (globalThis as any)?.process;
  return p?.env?.[name];
}

/**
 * A version tag as one path segment. `URL` resolves `.` and `..` away even when
 * percent-encoded, so `DELETE .../version-tags/..` would address the agent itself.
 */
function versionTagSegment(tag: string): string {
  if (tag === "" || tag === "." || tag === "..") {
    throw new SeclaiConfigurationError(`Invalid version tag: ${JSON.stringify(tag)}.`);
  }
  return encodeURIComponent(tag);
}

function buildURL(baseUrl: string, path: string, query?: Record<string, unknown>): URL {
  // Ensure baseUrl ends with "/" so new URL() preserves its path component.
  const base = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  // Strip leading "/" from path so it's treated as relative to base.
  const relative = path.startsWith("/") ? path.slice(1) : path;
  const url = new URL(relative, base);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value === undefined || value === null) continue;
      if (Array.isArray(value)) {
        // A repeatable parameter: one `key=value` pair per element.
        for (const item of value) url.searchParams.append(key, String(item));
        continue;
      }
      url.searchParams.set(key, String(value));
    }
  }
  return url;
}

/**
 * One page as a fetcher handed to {@link Seclai.paginate} may return it: a list
 * method's `{data, pagination}` envelope or flat `{data, total, page, limit}`,
 * a bare array, or `{items, pagination}` with a `total_pages` count.
 */
export type PaginatedPage<T> =
  | T[]
  | {
      data?: T[] | null;
      pagination?: { pages?: number; has_next?: boolean } | null;
      total?: number;
      limit?: number;
    }
  | { items: T[]; pagination?: { page: number; total_pages: number } };

/**
 * The items of a version-gated list whose method is declared as an array: a
 * bare array by default, under `data` from 2026-07-27.
 */
function listItems<T>(res: unknown): T[] {
  if (Array.isArray(res)) return res as T[];
  if (res !== null && typeof res === "object" && "data" in res) {
    const data = (res as { data: unknown }).data;
    if (Array.isArray(data)) return data as T[];
    if (data === null) return [];
  }
  throw notAList();
}

/** An empty list would read as "no results" for a body that is not a list at all. */
function notAList(): SeclaiError {
  return new SeclaiError(
    "Expected a list response: an array, or an object carrying the items under `data` or the endpoint's own key.",
  );
}

/**
 * A version-gated list as its declared object type. The items are under `key`
 * by default (or the body is a bare array) and under `data` from 2026-07-27,
 * where `flat` counters arrive inside `pagination`; both are restored to where
 * the type declares them, and `data`/`pagination` stay when the API sent them.
 */
function keyedList<T extends object>(
  res: unknown,
  key: keyof T & string,
  flat: readonly ("total" | "page" | "limit")[] = [],
): T {
  if (Array.isArray(res)) return { [key]: res } as T;
  if (res === null || typeof res !== "object") throw notAList();
  const body: Record<string, unknown> = { ...(res as Record<string, unknown>) };
  if (Array.isArray(body.data)) body[key] = body.data;
  else if ("data" in body && body.data === null) body[key] = [];
  else if (!Array.isArray(body[key])) throw notAList();
  const pagination = body.pagination as Record<string, unknown> | null | undefined;
  for (const field of flat) {
    if (body[field] === undefined && pagination?.[field] !== undefined) body[field] = pagination[field];
  }
  return body as T;
}

/** The flat counters of a list type that declares `total`, `page` and `limit`. */
const PAGE_COUNTERS = ["total", "page", "limit"] as const;

/**
 * Merge header layers into one value per header. A later layer wins, and names
 * compare case-insensitively, so an override replaces instead of adding a
 * second spelling for `fetch` to join.
 */
function mergeHeaders(...layers: (Record<string, string> | undefined)[]): Record<string, string> {
  const byName = new Map<string, [string, string]>();
  for (const layer of layers) {
    for (const [name, value] of Object.entries(layer ?? {})) {
      // A nullish value from untyped JavaScript means "not set", not a header.
      if (value === undefined || value === null) continue;
      const lower = name.toLowerCase();
      byName.delete(lower);
      byName.set(lower, [name, value]);
    }
  }
  return Object.fromEntries(byName.values());
}

/** The spelling under which `headers` carries `name` — the last one, which is the one a merge keeps. */
function headerKey(headers: Record<string, string> | undefined, name: string): string | undefined {
  return Object.keys(headers ?? {})
    .filter((key) => key.toLowerCase() === name)
    .pop();
}

/**
 * The `Range` header value for one byte range, or `undefined` when none of the
 * three is set. Throws {@link SeclaiConfigurationError} for any combination
 * other than start, start and end, or suffix alone, so no request is sent.
 */
function byteRangeHeader(
  start: number | undefined,
  end: number | undefined,
  suffix: number | undefined,
): string | undefined {
  // A nullish value from untyped JavaScript means "not set", as for headers.
  const hasStart = start !== undefined && start !== null;
  const hasEnd = end !== undefined && end !== null;
  const hasSuffix = suffix !== undefined && suffix !== null;
  if (!hasStart && !hasEnd && !hasSuffix) return undefined;
  const fail = (why: string): never => {
    throw new SeclaiConfigurationError(`Invalid byte range: ${why}`);
  };
  if (hasSuffix) {
    if (hasStart || hasEnd) fail("rangeSuffix cannot be combined with rangeStart or rangeEnd.");
    if (!Number.isSafeInteger(suffix) || (suffix as number) < 1) {
      fail(`rangeSuffix must be a whole number of at least 1, got ${String(suffix)}.`);
    }
    return `bytes=-${suffix}`;
  }
  if (!hasStart) fail("rangeEnd requires rangeStart; use rangeSuffix for the last bytes of the file.");
  if (!Number.isSafeInteger(start) || (start as number) < 0) {
    fail(`rangeStart must be a whole number of at least 0, got ${String(start)}.`);
  }
  if (!hasEnd) return `bytes=${start}-`;
  if (!Number.isSafeInteger(end) || (end as number) < 0) {
    fail(`rangeEnd must be a whole number of at least 0, got ${String(end)}.`);
  }
  if ((end as number) < (start as number)) {
    fail(`rangeEnd (${end}) must not be less than rangeStart (${start}).`);
  }
  return `bytes=${start}-${end}`;
}

async function safeText(response: Response): Promise<string | undefined> {
  try {
    return await response.clone().text();
  } catch {
    return undefined;
  }
}

async function safeJson(response: Response): Promise<unknown | undefined> {
  try {
    return await response.clone().json();
  } catch {
    return undefined;
  }
}

type SseMessage = { event?: string; data?: string };

function createSseParser(onMessage: (msg: SseMessage) => void) {
  let buffer = "";
  let eventName: string | undefined;
  let dataLines: string[] = [];

  function dispatch() {
    if (!eventName && dataLines.length === 0) return;
    const msg: SseMessage = { data: dataLines.join("\n") };
    if (eventName !== undefined) msg.event = eventName;
    onMessage(msg);
    eventName = undefined;
    dataLines = [];
  }

  function processLine(rawLine: string) {
    let line = rawLine;
    if (line.endsWith("\r")) line = line.slice(0, -1);

    if (line === "") {
      dispatch();
      return;
    }

    if (line.startsWith(":")) return;

    const colon = line.indexOf(":");
    const field = colon === -1 ? line : line.slice(0, colon);
    let value = colon === -1 ? "" : line.slice(colon + 1);
    if (value.startsWith(" ")) value = value.slice(1);

    if (field === "event") {
      eventName = value;
    } else if (field === "data") {
      dataLines.push(value);
    }
  }

  function feed(textChunk: string) {
    buffer += textChunk;
    while (true) {
      const newlineIdx = buffer.indexOf("\n");
      if (newlineIdx === -1) return;
      const line = buffer.slice(0, newlineIdx);
      buffer = buffer.slice(newlineIdx + 1);
      processLine(line);
    }
  }

  /**
   * The stream closed: parse a final line that has no trailing newline, then
   * dispatch the event its lines make up.
   */
  function end() {
    if (buffer !== "") {
      const line = buffer;
      buffer = "";
      processLine(line);
    }
    dispatch();
  }

  /**
   * The stream broke: dispatch the event whose complete lines were read. Text
   * after the last newline may be cut mid-line, so it is not parsed.
   */
  function abandon() {
    buffer = "";
    dispatch();
  }

  return { feed, end, abandon };
}

/**
 * A signal that aborts when any of `signals` does, and a `cleanup` that removes
 * the listeners it added, so a caller's long-lived signal does not collect one
 * per call.
 */
function anySignal(signals: Array<AbortSignal | undefined>): { signal: AbortSignal | undefined; cleanup: () => void } {
  const present = signals.filter(Boolean) as AbortSignal[];
  if (present.length === 0) return { signal: undefined, cleanup: () => {} };
  if (present.length === 1) return { signal: present[0], cleanup: () => {} };
  const controller = new AbortController();
  // Each listener closes over its signal: a polyfill may dispatch an event with no target.
  const listening: Array<[AbortSignal, () => void]> = [];
  const cleanup = () => {
    for (const [s, onAbort] of listening) s.removeEventListener("abort", onAbort);
    listening.length = 0;
  };
  for (const s of present) {
    if (s.aborted) {
      cleanup();
      controller.abort(s.reason);
      break;
    }
    const onAbort = () => controller.abort(s.reason);
    s.addEventListener("abort", onAbort, { once: true });
    listening.push([s, onAbort]);
  }
  return { signal: controller.signal, cleanup };
}

/**
 * What an aborted `signal` throws: its `reason`, or an `AbortError` for a
 * signal that carries none (a polyfill or an older runtime).
 */
function abortReason(signal: AbortSignal): unknown {
  return signal.reason !== undefined ? signal.reason : new DOMException("This operation was aborted", "AbortError");
}

/** `signal.throwIfAborted()`, for signals that lack it too. */
function throwIfAborted(signal: AbortSignal | undefined): void {
  if (signal?.aborted) throw abortReason(signal);
}

/** The longest delay `setTimeout` takes; a longer one fires at once. */
const MAX_TIMER_MS = 2_147_483_647;

/** Wait `ms`, or reject with `signal.reason` once `signal` aborts. Leaves no listener behind. */
function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(abortReason(signal));
      return;
    }
    // setTimeout fires at once for a delay over MAX_TIMER_MS, so wait in steps
    // of at most that until the whole delay has passed (Infinity: until aborted).
    let remaining = Math.max(ms, 0);
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onAbort = () => {
      clearTimeout(timer);
      reject(abortReason(signal!));
    };
    const arm = () => {
      const step = Math.min(remaining, MAX_TIMER_MS);
      remaining -= step;
      timer = setTimeout(() => {
        if (remaining > 0) return arm();
        signal?.removeEventListener("abort", onAbort);
        resolve();
      }, step);
    };
    signal?.addEventListener("abort", onAbort, { once: true });
    arm();
  });
}

function isTerminalStatus(status: unknown): boolean {
  return status === "completed" || status === "failed" || status === "cancelled";
}

function isRunSnapshot(data: unknown): data is AgentRunResponse {
  return data !== null && typeof data === "object" && !Array.isArray(data);
}

/** The message of the timeout {@link Seclai.runStreamingAgent} and {@link Seclai.runStreamingAgentAndWait} throw. */
function streamTimeoutMessage(timeoutMs: number): string {
  return `Timed out after ${timeoutMs}ms waiting for streaming agent run to complete.`;
}

/**
 * The error a wait helper throws when it gives up on a run that has not
 * finished: `reason`, then whether `run` carries a reported answer.
 */
function incompleteRunError(reason: string, run: AgentRunResponse | undefined, runId?: string): SeclaiStreamingError {
  const state = run?.result_reported_at ? "A result had been reported; see `run`." : "No result had been reported.";
  return new SeclaiStreamingError(`${reason} ${state}`, runId ?? run?.run_id, run);
}

/**
 * Set `cause` on `error` the way `new Error(message, { cause })` does: an own
 * property that is not enumerable, so loggers and `JSON.stringify` skip it.
 */
function withCause<E extends Error>(error: E, cause: unknown): E {
  Object.defineProperty(error, "cause", { value: cause, enumerable: false, writable: true, configurable: true });
  return error;
}

/** Timeout errors thrown by the stream iterator, so the wait helper can attach its snapshot. */
const streamTimeouts = new WeakSet<object>();

/** What the stream iterator reports to the wait helper built on it. */
type StreamProgress = {
  /** The server answered with plain JSON; the single `done` event carries it. */
  jsonReply: boolean;
  /** The SSE body is being read, so a failure from here on is a broken stream. */
  reading: boolean;
  /** `timeoutMs` elapsed, though the body may have ended without an error. */
  timedOut: boolean;
};

function toBlob(
  file: Blob | Uint8Array | ArrayBuffer | BufferSource,
  mimeType?: string,
): Blob {
  if (file instanceof Blob) return file;
  const opts = mimeType ? { type: mimeType } : undefined;
  if (file instanceof ArrayBuffer) return new Blob([new Uint8Array(file)], opts);
  return new Blob([file as unknown as BlobPart], opts);
}

const MIME_TYPES: Record<string, string> = {
  txt: "text/plain", html: "text/html", htm: "text/html", md: "text/markdown",
  csv: "text/csv", xml: "text/xml", json: "application/json",
  pdf: "application/pdf", doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ppt: "application/vnd.ms-powerpoint",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  msg: "application/vnd.ms-outlook", zip: "application/zip",
  epub: "application/epub+zip",
  png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif",
  bmp: "image/bmp", tiff: "image/tiff", webp: "image/webp",
  mp3: "audio/mpeg", wav: "audio/wav", m4a: "audio/mp4", flac: "audio/flac",
  ogg: "audio/ogg", mp4: "video/mp4", mov: "video/quicktime", avi: "video/x-msvideo",
};

function inferMimeType(fileName: string | undefined): string | undefined {
  if (!fileName) return undefined;
  const ext = fileName.split(".").pop()?.toLowerCase();
  return ext ? MIME_TYPES[ext] : undefined;
}

// ─── Client ──────────────────────────────────────────────────────────────────

/**
 * Seclai JavaScript/TypeScript client.
 *
 * Provides typed methods for every Seclai API endpoint, plus higher-level
 * abstractions for streaming, polling, and pagination.
 *
 * @example
 * ```ts
 * import { Seclai } from "@seclai/sdk";
 *
 * const client = new Seclai({ apiKey: "sk-..." });
 *
 * // List agents
 * const { data: agents } = await client.listAgents();
 *
 * // Run an agent
 * const run = await client.runAgent("agent-id", { input: "Hello!" });
 *
 * // Stream an agent run
 * for await (const event of client.runStreamingAgent("agent-id", { input: "Hello!" })) {
 *   console.log(event.event, event.data);
 * }
 * ```
 */
export class Seclai {
  private readonly baseUrl: string;
  private readonly defaultHeaders: Record<string, string>;
  private readonly allowUnknownApiVersion: boolean;
  private readonly fetcher: FetchLike;
  private _authState: AuthState | null = null;
  private _authInitPromise: Promise<void> | null = null;
  private _authInitError: SeclaiConfigurationError | null = null;

  /**
   * Create a new Seclai client.
   *
   * Credentials are resolved via a chain (first match wins):
   * 1. Explicit `apiKey` option
   * 2. Explicit `accessToken` option (static string or provider function)
   * 3. `SECLAI_API_KEY` environment variable
   * 4. SSO profile from `~/.seclai/config` + cached tokens in `~/.seclai/sso/cache/`
   *
   * @param opts - Client configuration.
   * @throws {@link SeclaiConfigurationError} If no `fetch` implementation is available.
   * @throws {@link SeclaiConfigurationError} If both `apiKey` and `accessToken` are provided.
   */
  constructor(opts: SeclaiOptions = {}) {
    // Validate mutual exclusion
    if (opts.apiKey && opts.accessToken) {
      throw new SeclaiConfigurationError(
        "Provide either apiKey or accessToken, not both."
      );
    }

    const fetcher = opts.fetch ?? (globalThis.fetch as FetchLike | undefined);
    if (!fetcher) {
      throw new SeclaiConfigurationError(
        "No fetch implementation available. Provide opts.fetch or run in an environment with global fetch."
      );
    }

    this.baseUrl = opts.baseUrl ?? getEnv("SECLAI_API_URL") ?? SECLAI_API_URL;

    // `defaultHeaders` is applied last so an explicit header wins, which means
    // it can carry its own Seclai-Version; the guard reads the merged result,
    // the value the client will send.
    this.allowUnknownApiVersion = opts.allowUnknownApiVersion ?? false;
    const merged = mergeHeaders(
      opts.apiVersion ? { "Seclai-Version": opts.apiVersion } : undefined,
      opts.defaultHeaders,
    );
    const defaultKey = headerKey(opts.defaultHeaders, "seclai-version");
    this.assertKnownApiVersion(merged, defaultKey ? `defaultHeaders['${defaultKey}']` : "apiVersion");
    this.defaultHeaders = merged;
    this.fetcher = fetcher;

    // Resolve credential chain (may be async for SSO profile loading)
    const accessTokenProvider =
      typeof opts.accessToken === "function" ? opts.accessToken : undefined;
    const accessTokenStatic =
      typeof opts.accessToken === "string" ? opts.accessToken : undefined;

    this._authInitPromise = resolveCredentialChain({
      apiKey: opts.apiKey,
      accessToken: accessTokenStatic,
      accessTokenProvider,
      profile: opts.profile,
      configDir: opts.configDir,
      autoRefresh: opts.autoRefresh,
      accountId: opts.accountId,
      apiKeyHeader: opts.apiKeyHeader,
      fetch: fetcher,
    }).then((state) => {
      this._authState = state;
    }).catch((err) => {
      this._authInitError = new SeclaiConfigurationError(
        err instanceof Error ? err.message : String(err)
      );
    });
  }

  /** Ensure the credential chain has been resolved. */
  private async ensureAuth(): Promise<AuthState> {
    if (this._authInitPromise) {
      await this._authInitPromise;
      this._authInitPromise = null;
    }
    if (this._authInitError) {
      throw this._authInitError;
    }
    if (!this._authState) {
      throw new SeclaiConfigurationError(
        "Missing credentials. Provide apiKey, accessToken, set SECLAI_API_KEY, or run `seclai auth login`."
      );
    }
    return this._authState;
  }

  /** Throw unless the `Seclai-Version` in `headers` is one this release was built against. */
  private assertKnownApiVersion(headers: Record<string, string>, via: string): void {
    const key = headerKey(headers, "seclai-version");
    if (key === undefined || this.allowUnknownApiVersion) return;
    const version = headers[key] ?? "";
    if (KNOWN_API_VERSIONS.includes(version)) return;
    throw new SeclaiConfigurationError(
      `Unknown API version '${version}' (via ${via}). This release was ` +
        `built against ${KNOWN_API_VERSIONS.join(", ")}. A newer API version can ` +
        `change response shapes, which this client would decode incorrectly rather ` +
        `than reject. Upgrade the package, or set allowUnknownApiVersion to ` +
        `proceed anyway.`,
    );
  }

  /**
   * The headers one request sends: `layers` merged in order, later winning,
   * with the resulting `Seclai-Version` checked against the known versions.
   */
  private requestHeaders(
    layers: (Record<string, string> | undefined)[],
    perRequest?: Record<string, string>,
  ): Record<string, string> {
    const headers = mergeHeaders(...layers);
    const requestKey = headerKey(perRequest, "seclai-version");
    this.assertKnownApiVersion(headers, requestKey ? `headers['${requestKey}']` : "defaultHeaders");
    return headers;
  }

  /** Resolve auth headers for the current request. */
  private async authHeaders(): Promise<Record<string, string>> {
    const state = await this.ensureAuth();
    return resolveAuthHeaders(state);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Low-level request
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Make a raw HTTP request to the Seclai API.
   *
   * This is a low-level escape hatch. For most operations, prefer the typed convenience methods.
   *
   * @param method - HTTP method (e.g. `"GET"`, `"POST"`).
   * @param path - Request path relative to `baseUrl` (e.g. `"/sources/"`).
   * @param opts - Query params, JSON body, per-request headers, and optional AbortSignal.
   * @returns Parsed JSON for JSON responses, raw text for non-JSON responses, or `null` for empty bodies.
   * @throws {@link SeclaiAPIValidationError} For validation errors (typically HTTP 422).
   * @throws {@link SeclaiAPIStatusError} For other non-success HTTP status codes.
   */
  async request(
    method: string,
    path: string,
    opts?: {
      query?: Record<string, unknown>;
      json?: unknown;
      headers?: Record<string, string>;
      signal?: AbortSignal;
    }
  ): Promise<unknown | string | null> {
    const url = buildURL(this.baseUrl, path, opts?.query);

    const authHeaders = await this.authHeaders();
    let body: BodyInit | undefined;
    if (opts?.json !== undefined) body = JSON.stringify(opts.json);
    // A caller's content type, default or per-request, replaces the JSON one.
    const headers = this.requestHeaders(
      [
        body === undefined ? undefined : { "content-type": "application/json" },
        this.defaultHeaders,
        opts?.headers,
        authHeaders,
      ],
      opts?.headers,
    );

    const init: RequestInit = { method, headers };
    if (body !== undefined) {
      init.body = body;
    }
    if (opts?.signal) {
      init.signal = opts.signal;
    }
    const response = await this.fetcher(url, init);

    if (response.status === 204) return null;

    const contentType = response.headers.get("content-type") ?? "";
    const isJson = contentType.includes("application/json");

    if (!response.ok) {
      const responseText = await safeText(response);
      if (response.status === 422) {
        const validation = await safeJson(response);
        throw new SeclaiAPIValidationError({
          message: "Validation error",
          statusCode: response.status,
          method,
          url: url.toString(),
          responseText,
          headers: new Headers(response.headers),
          validationError: validation,
        });
      }
      throw new SeclaiAPIStatusError({
        message: `Request failed with status ${response.status}`,
        statusCode: response.status,
        method,
        url: url.toString(),
        responseText,
        headers: new Headers(response.headers),
      });
    }

    if (!response.body) return null;

    if (isJson) {
      return (await response.json()) as unknown;
    }
    return await response.text();
  }

  /**
   * Make a raw HTTP request and return the raw `Response` object (for binary downloads, etc.).
   *
   * @param method - HTTP method.
   * @param path - Request path relative to `baseUrl`.
   * @param opts - Query params, JSON body, per-request headers, and optional AbortSignal.
   * @returns The raw `Response` object.
   * @throws {SeclaiAPIValidationError} On HTTP 422 responses.
   * @throws {SeclaiAPIStatusError} On other non-2xx responses.
   */
  async requestRaw(
    method: string,
    path: string,
    opts?: {
      query?: Record<string, unknown>;
      json?: unknown;
      headers?: Record<string, string>;
      signal?: AbortSignal | undefined;
    }
  ): Promise<Response> {
    const url = buildURL(this.baseUrl, path, opts?.query);

    const authHeaders = await this.authHeaders();
    let body: BodyInit | undefined;
    if (opts?.json !== undefined) body = JSON.stringify(opts.json);
    // A caller's content type, default or per-request, replaces the JSON one.
    const headers = this.requestHeaders(
      [
        body === undefined ? undefined : { "content-type": "application/json" },
        this.defaultHeaders,
        opts?.headers,
        authHeaders,
      ],
      opts?.headers,
    );

    const init: RequestInit = { method, headers };
    if (body !== undefined) init.body = body;
    if (opts?.signal) init.signal = opts.signal;

    const response = await this.fetcher(url, init);

    if (!response.ok) {
      const responseText = await safeText(response);
      if (response.status === 422) {
        const validation = await safeJson(response);
        throw new SeclaiAPIValidationError({
          message: "Validation error",
          statusCode: response.status,
          method,
          url: url.toString(),
          responseText,
          headers: new Headers(response.headers),
          validationError: validation,
        });
      }
      throw new SeclaiAPIStatusError({
        message: `Request failed with status ${response.status}`,
        statusCode: response.status,
        method,
        url: url.toString(),
        responseText,
        headers: new Headers(response.headers),
      });
    }

    return response;
  }

  /** Shared multipart upload helper. */
  private async uploadFile(
    path: string,
    opts: {
      file: Blob | Uint8Array | ArrayBuffer | BufferSource;
      title?: string;
      metadata?: Record<string, unknown>;
      fileName?: string;
      mimeType?: string;
      signal?: AbortSignal;
    },
  ): Promise<unknown> {
    const url = buildURL(this.baseUrl, path);

    const authHeaders = await this.authHeaders();
    const headers = this.requestHeaders([this.defaultHeaders, authHeaders]);
    // Let fetch set the multipart Content-Type with its boundary.
    const contentType = headerKey(headers, "content-type");
    if (contentType !== undefined) delete headers[contentType];

    const form = new FormData();
    const mimeType = opts.mimeType ?? inferMimeType(opts.fileName);
    const blob = toBlob(opts.file, mimeType);
    form.set("file", blob, opts.fileName ?? "upload");

    if (opts.title !== undefined) form.set("title", opts.title);
    if (opts.metadata !== undefined) form.set("metadata", JSON.stringify(opts.metadata));

    const init: RequestInit = { method: "POST", headers, body: form };
    if (opts.signal) init.signal = opts.signal;

    const response = await this.fetcher(url, init);

    if (!response.ok) {
      const responseText = await safeText(response);
      if (response.status === 422) {
        const validation = await safeJson(response);
        throw new SeclaiAPIValidationError({
          message: "Validation error",
          statusCode: response.status,
          method: "POST",
          url: url.toString(),
          responseText,
          headers: new Headers(response.headers),
          validationError: validation,
        });
      }
      throw new SeclaiAPIStatusError({
        message: `Request failed with status ${response.status}`,
        statusCode: response.status,
        method: "POST",
        url: url.toString(),
        responseText,
        headers: new Headers(response.headers),
      });
    }

    return await response.json();
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Identity
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Get the authenticated user's identity.
   *
   * Returns the personal `account_id` plus every organization the user belongs
   * to — each with its own `id`, display `name`, and `account_id`. Use it to
   * discover the account IDs that can be passed as the client's `accountId`
   * option (sent as the `X-Account-Id` header) to target an org context.
   *
   * @returns The current user's account ID and organization memberships.
   */
  async getMe(): Promise<MeResponse> {
    return (await this.request("GET", "/me")) as MeResponse;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // API Version
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Read the API version this request resolved to, and the versions available.
   *
   * Resolution order is the `Seclai-Version` header, then the account pin, then
   * the default — so `effective_version` reflects the client's `apiVersion`
   * option when that is set.
   *
   * @returns The pinned, effective, default and latest versions.
   */
  async getApiVersion(): Promise<ApiVersionResponse> {
    return (await this.request("GET", "/version")) as ApiVersionResponse;
  }

  /**
   * Pin the account to a dated API version, or clear the pin.
   *
   * Owner/admin only. The pin applies to later header-less requests; a
   * `Seclai-Version` header still overrides it, so `effective_version` in the
   * response describes this request rather than the pin just written.
   *
   * @param version - A `YYYY-MM-DD` date to pin to, or `null` to clear the pin.
   * @returns The updated version state.
   */
  async updateApiVersion(version: string | null): Promise<ApiVersionResponse> {
    return (await this.request("PUT", "/version", { json: { version } })) as ApiVersionResponse;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Agents — CRUD
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * List agents.
   *
   * @param opts - Pagination options.
   * @returns Paginated list of agents.
   */
  async listAgents(opts: ListOptions = {}): Promise<AgentListResponse> {
    return (await this.request("GET", "/agents", {
      query: { page: opts.page, limit: opts.limit },
    })) as AgentListResponse;
  }

  /**
   * List the agent gallery: example agents to start from.
   *
   * From `apiVersion` `2026-11-09`, `query` describes what the agent should do
   * and entries come back ranked by how well they match it, best first. Before
   * it, only entries containing every word of `query` are returned.
   *
   * Pass an entry's `key` as `agent_template` to {@link createAgent}, with
   * `resource_bindings` for the resources it needs.
   *
   * @param opts - Text search, use-case filter and pagination.
   * @returns A page of gallery entries.
   */
  async listAgentExamples(opts: ListAgentExamplesOptions = {}): Promise<AgentExampleListResponse> {
    return (await this.request("GET", "/agents/examples", {
      query: { query: opts.query, use_case: opts.useCase, page: opts.page, limit: opts.limit },
    })) as AgentExampleListResponse;
  }

  /**
   * Create a new agent.
   *
   * @param body - Agent creation payload (name, trigger type, template, etc.).
   * @returns Summary of the created agent.
   */
  async createAgent(body: CreateAgentRequest): Promise<AgentSummaryResponse> {
    return (await this.request("POST", "/agents", { json: body })) as AgentSummaryResponse;
  }

  /**
   * Get agent details including its definition.
   *
   * @param agentId - Agent identifier.
   * @returns Full agent metadata.
   */
  async getAgent(agentId: string): Promise<AgentSummaryResponse> {
    return (await this.request("GET", `/agents/${agentId}`)) as AgentSummaryResponse;
  }

  /**
   * Update an agent.
   *
   * A change to the workflow (`agent_definition`) or to the `prompt_model_auto_*`
   * settings saves a new version, which `auto_promote: false`, with an
   * `expected_change_id`, keeps from going live. The name, description,
   * evaluation settings and run limits take effect at once whatever
   * `auto_promote` says.
   *
   * @param agentId - Agent identifier.
   * @param body - Fields to update.
   * @returns Updated agent summary.
   */
  async updateAgent(agentId: string, body: UpdateAgentRequest): Promise<AgentSummaryResponse> {
    return (await this.request("PUT", `/agents/${agentId}`, { json: body })) as AgentSummaryResponse;
  }

  /**
   * Delete an agent.
   *
   * @param agentId - Agent identifier.
   */
  async deleteAgent(agentId: string): Promise<void> {
    await this.request("DELETE", `/agents/${agentId}`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Agents — Enable / Disable
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Pause (disable) an agent so it stops firing from every trigger path.
   *
   * API runs return HTTP 409, inbound email is turned away, and scheduled /
   * content triggers are skipped.
   *
   * Fails with HTTP 409 when other live agents still call this one via a
   * `call_agent` step — use {@link getAgentCallers} to list them, and disable
   * those first.
   *
   * @param agentId - Agent identifier.
   * @returns The updated agent summary.
   */
  async disableAgent(agentId: string): Promise<AgentSummaryResponse> {
    return (await this.request("POST", `/agents/${agentId}/disable`)) as AgentSummaryResponse;
  }

  /**
   * Resume (enable) a paused agent.
   *
   * Clears the disable state whether the agent was paused manually or
   * auto-paused by the inbound-email overload safeguard.
   *
   * @param agentId - Agent identifier.
   * @returns The updated agent summary.
   */
  async enableAgent(agentId: string): Promise<AgentSummaryResponse> {
    return (await this.request("POST", `/agents/${agentId}/enable`)) as AgentSummaryResponse;
  }

  /**
   * List the live agents that call this agent via a `call_agent` step.
   *
   * These must be disabled before this agent can be paused.
   *
   * @param agentId - Agent identifier.
   * @returns The calling agents.
   */
  async getAgentCallers(agentId: string): Promise<AgentCallerApiResponse[]> {
    return listItems<AgentCallerApiResponse>(await this.request("GET", `/agents/${agentId}/callers`));
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Agent Export / Import
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Export an agent definition as a portable JSON snapshot.
   *
   * @param agentId - Agent identifier.
   * @param download - When true (default), the server sets Content-Disposition: attachment.
   * @returns The exported agent snapshot.
   */
  async exportAgent(agentId: string, download = true): Promise<AgentExportResponse> {
    return (await this.request("GET", `/agents/${agentId}/export`, {
      query: { download },
    })) as AgentExportResponse;
  }

  /**
   * Validate an `agent_definition` payload (same shape as {@link exportAgent})
   * without creating or modifying any agent.
   *
   * Use this before {@link createAgent} or {@link updateAgent} with an
   * `agent_definition` to surface `unresolved_refs` — workflow references to
   * knowledge bases, memory banks, source connections, or sub-agents that
   * don't exist in the target account. Pass the returned ids back in
   * `entity_remap` on the commit call to substitute them.
   *
   * @param body - The preview payload (`{ agent_definition: ... }`).
   * @returns Summary of the validated payload (step counts, schedules,
   *   alert configs, evaluation criteria, governance policies, and any
   *   `unresolved_refs`).
   * @throws {SeclaiAPIValidationError} On HTTP 422 — the body is an
   *   {@link AgentDefinitionImportErrorResponse} with 1-indexed
   *   line/column-anchored errors against a canonical `source` echo.
   */
  async previewImportAgent(body: AgentImportPreviewRequest): Promise<AgentImportPreviewResponse> {
    return (await this.request("POST", "/agents/preview-import", { json: body })) as AgentImportPreviewResponse;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Agent Definitions
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Get an agent's full definition (steps, model config, etc.).
   *
   * @param agentId - Agent identifier.
   * @param opts - Which version to read.
   * @param opts.versionId - A version to read instead of the latest: a version
   *   ID, a version tag, `live` or `latest`. Anything but `live` requires a plan
   *   with agent versioning.
   * @returns The agent definition. `change_id` is the version returned and
   *   `latest_change_id` the newest one, which an update is based on.
   */
  async getAgentDefinition(agentId: string, opts: { versionId?: string } = {}): Promise<AgentDefinitionResponse> {
    return (await this.request("GET", `/agents/${agentId}/definition`, {
      query: { version_id: opts.versionId },
    })) as AgentDefinitionResponse;
  }

  /**
   * Update an agent's definition, saving a new version.
   *
   * Pass the `latest_change_id` from {@link getAgentDefinition} as
   * `expected_change_id`. The API answers 409 when a newer version was saved
   * since, including one that changed only a trigger's settings.
   *
   * @param agentId - Agent identifier.
   * @param body - Updated definition payload. `auto_promote: false` saves the
   *   version without making it live, and requires a plan with agent versioning.
   * @returns Updated agent definition.
   */
  async updateAgentDefinition(agentId: string, body: UpdateAgentDefinitionRequest): Promise<AgentDefinitionResponse> {
    return (await this.request("PUT", `/agents/${agentId}/definition`, { json: body })) as AgentDefinitionResponse;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Agent Versions
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * List an agent's versions, newest first. A version holds the workflow, the
   * trigger settings a run reads and the model upgrade and rollback settings;
   * saving a change to any of them makes one. `is_live` marks the one that runs
   * when a caller names none, and `is_latest` the one an update is based on.
   *
   * Requires a plan with agent versioning (403 otherwise), as do the other
   * version methods.
   *
   * @param agentId - Agent identifier.
   * @param opts - Pagination options (server default 20 per page, at most 100).
   * @returns A page of versions, with how the live one went live.
   */
  async listAgentVersions(agentId: string, opts: ListOptions = {}): Promise<AgentVersionListResponse> {
    return (await this.request("GET", `/agents/${agentId}/versions`, {
      query: { page: opts.page, limit: opts.limit },
    })) as AgentVersionListResponse;
  }

  /**
   * List every recorded move of an agent's live version and of its version
   * tags, newest first. `tag` is `null` on a move of the live version.
   *
   * @param agentId - Agent identifier.
   * @param opts - Pagination options (server default 20 per page, at most 100).
   * @returns A page of moves.
   */
  async listAgentVersionHistory(agentId: string, opts: ListOptions = {}): Promise<AgentVersionLedgerResponse> {
    return (await this.request("GET", `/agents/${agentId}/version-history`, {
      query: { page: opts.page, limit: opts.limit },
    })) as AgentVersionLedgerResponse;
  }

  /**
   * Make a version live: runs that name no version then run it, from every
   * trigger. Runs already in flight keep their version.
   *
   * @param agentId - Agent identifier.
   * @param versionId - The version's ID (not a tag).
   * @returns The live and latest versions, and `warnings` for what the promoted
   *   version leaves uncovered or broken; the promotion is not refused for those.
   */
  async promoteAgentVersion(agentId: string, versionId: string): Promise<AgentVersionPromoteResponse> {
    return (await this.request(
      "POST",
      `/agents/${agentId}/versions/${versionId}/promote`,
    )) as AgentVersionPromoteResponse;
  }

  /**
   * Put a version tag on a version, moving it there if it is on another version
   * of the agent. Callers that run by the tag then run this version; the live
   * version does not change.
   *
   * @param agentId - Agent identifier.
   * @param tag - 1-64 letters, digits, `.`, `_` and `-`, starting with a letter
   *   or digit. The API stores it lowercase, and answers 422 for any other name,
   *   for `live` and `latest`, and for a version ID.
   * @param versionId - The version's ID.
   * @returns Where the tag is now and was before, and `warnings` for what a run
   *   by the tag would find broken.
   * @throws {@link SeclaiConfigurationError} If `tag` is empty, `.` or `..`.
   */
  async setAgentVersionTag(agentId: string, tag: string, versionId: string): Promise<AgentVersionTagResponse> {
    return (await this.request("PUT", `/agents/${agentId}/version-tags/${versionTagSegment(tag)}`, {
      json: { version_id: versionId },
    })) as AgentVersionTagResponse;
  }

  /**
   * Remove a version tag from an agent. A run that names the tag is then
   * refused as not found.
   *
   * @param agentId - Agent identifier.
   * @param tag - The tag to remove.
   * @returns The version the tag was on, and `warnings` naming the agents whose
   *   `call_agent` steps name the tag.
   * @throws {@link SeclaiConfigurationError} If `tag` is empty, `.` or `..`.
   */
  async removeAgentVersionTag(agentId: string, tag: string): Promise<AgentVersionTagResponse> {
    return (await this.request(
      "DELETE",
      `/agents/${agentId}/version-tags/${versionTagSegment(tag)}`,
    )) as AgentVersionTagResponse;
  }

  /**
   * List the version tag names used on the account's agents, by name. `live` and
   * `latest` are not listed.
   *
   * @param opts - Pagination options (server default 50 per page, at most 100).
   * @returns A page of tag names.
   */
  async listVersionTagNames(opts: ListOptions = {}): Promise<VersionTagNameListResponse> {
    return (await this.request("GET", "/agents/version-tags", {
      query: { page: opts.page, limit: opts.limit },
    })) as VersionTagNameListResponse;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Agent Runs
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Start an agent run.
   *
   * From `apiVersion` `2026-11-14`, an agent whose definition fails to validate
   * is refused with HTTP 409 ({@link SeclaiAPIStatusError}) and no run is
   * created; earlier versions return the run, already failed with the
   * validation error as its cause.
   *
   * @param agentId - Agent identifier.
   * @param body - Run request payload (`input`, `metadata`, `priority`, etc.).
   *   `version_id` runs a version other than the live one: a version ID, a
   *   version tag or `latest`.
   * @returns The created agent run.
   */
  async runAgent(agentId: string, body: AgentRunRequest): Promise<AgentRunResponse> {
    return (await this.request("POST", `/agents/${agentId}/runs`, { json: body })) as AgentRunResponse;
  }

  /**
   * List runs for a specific agent.
   *
   * @param agentId - Agent identifier.
   * @param opts - Pagination and filter options.
   * @param opts.versionId - Only runs that started on this version: a version
   *   ID, not a tag.
   * @returns Paginated list of runs.
   */
  async listAgentRuns(
    agentId: string,
    opts: ListOptions & { status?: string; versionId?: string } = {},
  ): Promise<AgentRunListResponse> {
    return (await this.request("GET", `/agents/${agentId}/runs`, {
      query: { page: opts.page, limit: opts.limit, status: opts.status, version_id: opts.versionId },
    })) as AgentRunListResponse;
  }

  /**
   * Search agent runs (traces) across all agents.
   *
   * @param body - Search query and filters.
   * @returns Search results with matching runs.
   */
  async searchAgentRuns(body: AgentTraceSearchRequest): Promise<AgentTraceSearchResponse> {
    return (await this.request("POST", "/agents/runs/search", { json: body })) as AgentTraceSearchResponse;
  }

  /**
   * Get details of a specific agent run.
   *
   * @param runId - Run identifier.
   * @param opts - Optional flags.
   * @returns Agent run details.
   */
  async getAgentRun(
    runId: string,
    opts?: { includeStepOutputs?: boolean },
  ): Promise<AgentRunResponse> {
    return (await this.request("GET", `/agents/runs/${runId}`, opts?.includeStepOutputs ? {
      query: { include_step_outputs: true },
    } : undefined)) as AgentRunResponse;
  }

  /**
   * Cancel an agent run.
   *
   * @deprecated This never deleted anything — the endpoint it calls is documented
   * as "Cancel an agent run", and the API has no delete-a-run operation. It also
   * discards the returned run state. Use {@link cancelAgentRun} instead.
   *
   * @param runId - Run identifier.
   */
  async deleteAgentRun(runId: string): Promise<void> {
    await this.cancelAgentRun(runId);
  }

  /**
   * Cancel an agent run that has not ended: `queued`, `pending`, `processing`,
   * `waiting_human` or `waiting_scheduled`.
   *
   * Cancellation is `DELETE` on the run resource — the API exposes no
   * `POST .../cancel` route, and no operation that deletes a run. Rejected when
   * the run has already ended (`completed`, `failed` or `cancelled`). From
   * `apiVersion` `2026-11-08` the cancelled run ends with status `cancelled`;
   * on earlier versions it ends `failed`.
   *
   * A key whose user is not an owner or administrator of the account can cancel
   * only the runs that user started; another is refused with a 403.
   *
   * @param runId - Run identifier.
   * @returns The updated run.
   */
  async cancelAgentRun(runId: string): Promise<AgentRunResponse> {
    return (await this.request("DELETE", `/agents/runs/${runId}`)) as AgentRunResponse;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Agent Runs — Streaming
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Run an agent in streaming mode (SSE) and wait for the final result.
   *
   * Reads the events of {@link runStreamingAgent} and returns the run from the
   * terminal `done` event. For real-time event access, use
   * {@link runStreamingAgent} instead. The body takes no `include_reasoning`
   * or `include_commentary`, and one passed anyway is not sent: this method
   * returns no `stream_reasoning` or `stream_commentary` events.
   *
   * A `result` event carries the run's answer in `output` once
   * `result_reported_at` is set, and can arrive while later steps still run.
   * Pass `returnOnResult: true` to return that `result` snapshot as soon as it
   * arrives, without waiting for `done`. Such a run may still be in progress:
   * its `status` is not terminal and the run can still fail, so check
   * `result_reported_at`, not `status`.
   *
   * The latest snapshot is the `result` event's run if one arrived, else the
   * `init` event's run. When the server sends an `error`
   * event, this throws {@link SeclaiStreamingError} with the server's error
   * text in its message; when the server sends a `timeout` event, or
   * `timeoutMs` elapses (unless an HTTP error status arrives as it elapses),
   * it throws {@link SeclaiStreamingError} too. Each
   * carries the latest snapshot in `run`. An abort from `signal` rethrows the
   * abort error. Every way out of this method closes the response body.
   *
   * By default, a stream that ends before `done` returns the latest snapshot
   * when its status is not `pending`, so the run returned may
   * not have finished: check `status` and `result_reported_at`. A stream that
   * breaks throws the fetch error, unless a `done` event, or with
   * `returnOnResult` a `result` event, was read in full before it
   * broke. Pass `throwOnIncomplete: true` to throw
   * {@link SeclaiStreamingError} with the latest snapshot in `run` in both
   * cases instead; it is recommended, and becomes the default in the next
   * major version.
   *
   * @param agentId - Agent identifier.
   * @param body - Streaming run request payload, without `include_reasoning`
   *   or `include_commentary`.
   * @param opts - Timeout, abort signal and `returnOnResult` options.
   * @returns The run from the `done` event; with `returnOnResult`, the
   *   `result` snapshot; without `throwOnIncomplete`, possibly an unfinished
   *   snapshot (see above).
   * @throws {@link SeclaiStreamingError} If the server sends an `error` or
   *   `timeout` event, `timeoutMs` elapses (unless an HTTP error status
   *   arrives as it elapses), or, with `throwOnIncomplete`, the
   *   stream ends or breaks, before the run finished. Its `run` holds the
   *   latest snapshot. On `timeoutMs`, when the request or read was cut off,
   *   its `cause` is the error it ended with.
   * @throws {@link SeclaiAPIStatusError} For an HTTP error status, also one
   *   that arrives as `timeoutMs` elapses.
   *
   * @example
   * ```ts
   * try {
   *   const run = await client.runStreamingAgentAndWait("agent-id", { input: "Hello" }, { throwOnIncomplete: true });
   *   console.log(run.output);
   * } catch (err) {
   *   if (err instanceof SeclaiStreamingError && err.run?.result_reported_at) {
   *     console.log("Answer (run not finished):", err.run.output);
   *   } else throw err;
   * }
   * ```
   */
  async runStreamingAgentAndWait(
    agentId: string,
    body: Omit<AgentRunStreamRequest, "include_reasoning" | "include_commentary">,
    opts?: {
      timeoutMs?: number;
      signal?: AbortSignal;
      /**
       * Return the `result` snapshot as soon as a `result` event arrives (its
       * answer is in `output`), without waiting for `done` (default: false).
       */
      returnOnResult?: boolean;
      /**
       * Throw {@link SeclaiStreamingError}, with the latest snapshot in `run`,
       * whenever the stream ends or breaks before `done`, or the server answers
       * with plain JSON for a run that has not finished, instead of returning
       * an unfinished run or throwing the fetch error (default: false). This
       * becomes the default in the next major version.
       */
      throwOnIncomplete?: boolean;
    },
  ): Promise<AgentRunResponse> {
    // Not sent even from untyped callers: the reasoning and commentary events
    // are discarded here.
    const {
      include_reasoning: _reasoning,
      include_commentary: _commentary,
      ...runBody
    } = body as AgentRunStreamRequest;
    const timeoutMs = opts?.timeoutMs ?? 60_000;
    const streamOpts: { timeoutMs: number; signal?: AbortSignal } = { timeoutMs };
    if (opts?.signal) streamOpts.signal = opts.signal;
    const progress: StreamProgress = { jsonReply: false, reading: false, timedOut: false };

    // The latest snapshot, as released: the result event's run, else the init
    // event's, else none. Update events do not count.
    let initial: AgentRunResponse | undefined;
    let reported: AgentRunResponse | undefined;
    const snapshot = () => reported ?? initial;

    try {
      // Returning or throwing inside the loop closes the iterator, which
      // cancels the reader.
      for await (const { event, data } of this.streamRunEvents(agentId, runBody, streamOpts, progress)) {
        if (event === "error" || event === "timeout") {
          const info = isRunSnapshot(data) ? (data as { run_id?: unknown; error?: unknown }) : {};
          const runId = typeof info.run_id === "string" ? info.run_id : undefined;
          if (event === "timeout") {
            throw incompleteRunError("The server timed out the streaming agent run before it finished.", snapshot(), runId);
          }
          const text = typeof info.error === "string" ? info.error : typeof data === "string" ? data : undefined;
          const reason = text
            ? `The streaming agent run failed on the server: ${text}${/[.!?]$/.test(text) ? "" : "."}`
            : "The streaming agent run failed on the server.";
          throw incompleteRunError(reason, snapshot(), runId);
        }
        if (!isRunSnapshot(data)) continue;
        if (event === "init") {
          initial = data;
        } else if (event === "result") {
          reported = data;
          if (opts?.returnOnResult) return data;
        } else if (event === "done") {
          const finished = isTerminalStatus(data.status) || Boolean(opts?.returnOnResult && data.result_reported_at);
          if (progress.jsonReply && opts?.throwOnIncomplete && !finished) {
            throw incompleteRunError("The server answered with JSON for a run that has not finished.", data);
          }
          return data;
        }
      }
    } catch (err) {
      // The caller asked to stop: keep the abort error.
      if (opts?.signal?.aborted) throw err;
      if (streamTimeouts.has(err as object)) {
        throw withCause(incompleteRunError(streamTimeoutMessage(timeoutMs), snapshot()), (err as Error).cause);
      }
      // A failure after the body was being read is a broken stream. Without
      // throwOnIncomplete it throws the fetch error, as released.
      if (opts?.throwOnIncomplete && progress.reading && !(err instanceof SeclaiStreamingError)) {
        const message = err instanceof Error ? err.message : String(err);
        throw incompleteRunError(`Stream failed before the run finished: ${message}.`, snapshot());
      }
      throw err;
    }

    // A body the timeout did not cut ended after it: still a timeout, as released.
    if (progress.timedOut) throw incompleteRunError(streamTimeoutMessage(timeoutMs), snapshot());
    // Released behaviour without throwOnIncomplete: the stream ended early.
    const latest = snapshot();
    if (!opts?.throwOnIncomplete && latest?.status && latest.status !== "pending") {
      return latest;
    }
    throw incompleteRunError("Stream ended before receiving a 'done' event.", snapshot());
  }

  /**
   * Run an agent in streaming mode and yield each SSE event as it arrives.
   *
   * This is an `AsyncGenerator` suitable for real-time UIs that want to render
   * step progress as it happens. Set `include_reasoning` or
   * `include_commentary` in `body` to also receive `stream_reasoning` or
   * `stream_commentary` events.
   *
   * The server ends the stream after `done`, after `error` (data
   * `{ run_id, error }`, the stream failed on the server) or after `timeout`
   * (data `{ run_id }`); all three are yielded like any other event. When the
   * server answers with plain JSON instead of SSE, its run is yielded as one
   * `done` event. Leaving the loop early (`break`, `return` or a throw)
   * closes the response body.
   *
   * From `apiVersion` `2026-11-14`, an agent whose definition fails to validate
   * is refused with HTTP 409 ({@link SeclaiAPIStatusError}) before any event,
   * and no run is created.
   *
   * @param agentId - Agent identifier.
   * @param body - Streaming run request payload.
   * @param opts - Timeout and abort signal options.
   * @yields {@link AgentRunEvent} for each SSE message.
   * @throws {@link SeclaiStreamingError} If `timeoutMs` elapses, with the
   *   error the request or read ended with as its `cause`. An HTTP error
   *   status that arrives as it elapses is thrown as itself. An event read
   *   in full before the stream broke or timed out is yielded first, unless
   *   `signal` was aborted.
   *
   * @example
   * ```ts
   * for await (const event of client.runStreamingAgent("agent-id", { input: "Hello!" })) {
   *   // `result` carries the answer in `output`, possibly before later steps finish.
   *   if (event.event === "result") {
   *     console.log("Answer:", (event.data as AgentRunResponse).output);
   *   }
   *   if (event.event === "done") {
   *     console.log("Final:", event.data);
   *   }
   * }
   * ```
   */
  async *runStreamingAgent(
    agentId: string,
    body: AgentRunStreamRequest,
    opts?: { timeoutMs?: number; signal?: AbortSignal },
  ): AsyncGenerator<AgentRunEvent, void, undefined> {
    yield* this.streamRunEvents(agentId, body, opts);
  }

  /**
   * The stream behind {@link runStreamingAgent} and
   * {@link runStreamingAgentAndWait}: one request, reader and parser for both.
   * `progress` tells the wait helper what the events alone do not.
   */
  private async *streamRunEvents(
    agentId: string,
    body: AgentRunStreamRequest,
    opts: { timeoutMs?: number; signal?: AbortSignal } | undefined,
    progress?: StreamProgress,
  ): AsyncGenerator<AgentRunEvent, void, undefined> {
    const url = buildURL(this.baseUrl, `/agents/${agentId}/runs/stream`);

    const authHdrs = await this.authHeaders();
    const headers = this.requestHeaders([
      this.defaultHeaders,
      authHdrs,
      { accept: "text/event-stream", "content-type": "application/json" },
    ]);

    const timeoutMs = opts?.timeoutMs ?? 60_000;
    const timeoutController = new AbortController();
    let timedOut = false;
    const timeoutId = setTimeout(() => {
      timedOut = true;
      if (progress) progress.timedOut = true;
      timeoutController.abort();
    }, timeoutMs);

    const { signal, cleanup } = anySignal([opts?.signal, timeoutController.signal]);
    let reader: ReadableStreamDefaultReader<Uint8Array> | undefined;

    try {
      const init: RequestInit = { method: "POST", headers, body: JSON.stringify(body) };
      if (signal) init.signal = signal;

      const response = await this.fetcher(url, init);

      const contentType = response.headers.get("content-type") ?? "";
      const isJson = contentType.includes("application/json");

      if (!response.ok) {
        const responseText = await safeText(response);
        if (response.status === 422) {
          const validation = await safeJson(response);
          throw new SeclaiAPIValidationError({
            message: "Validation error",
            statusCode: response.status,
            method: "POST",
            url: url.toString(),
            responseText,
            headers: new Headers(response.headers),
            validationError: validation,
          });
        }
        throw new SeclaiAPIStatusError({
          message: `Request failed with status ${response.status}`,
          statusCode: response.status,
          method: "POST",
          url: url.toString(),
          responseText,
          headers: new Headers(response.headers),
        });
      }

      // If server returned JSON instead of SSE, yield it as a single "done" event
      if (isJson) {
        const data = (await response.json()) as AgentRunResponse;
        if (progress) progress.jsonReply = true;
        yield { event: "done", data };
        return;
      }

      if (!response.body) {
        throw new SeclaiConfigurationError(
          "Streaming response body is not available in this environment. Provide a fetch implementation that supports ReadableStream bodies."
        );
      }

      reader = response.body.getReader();
      if (progress) progress.reading = true;
      const decoder = new TextDecoder();
      const events: AgentRunEvent[] = [];

      const parser = createSseParser((msg) => {
        if (!msg.data) return;
        let data: unknown;
        try {
          data = JSON.parse(msg.data);
        } catch {
          data = msg.data;
        }
        events.push({ event: msg.event ?? "message", data });
      });

      while (true) {
        let chunk: ReadableStreamReadResult<Uint8Array>;
        try {
          chunk = await reader.read();
        } catch (err) {
          // Keep an event whose lines were read in full before the failure,
          // unless the caller aborted: then only the abort error is thrown.
          if (!opts?.signal?.aborted) {
            parser.feed(decoder.decode());
            parser.abandon();
            while (events.length > 0) yield events.shift()!;
          }
          throw err;
        }
        const { value, done } = chunk;
        if (value) parser.feed(decoder.decode(value, { stream: true }));
        if (done) {
          parser.feed(decoder.decode());
          parser.end();
        }

        // Yield all events that were parsed from this chunk
        while (events.length > 0) {
          yield events.shift()!;
        }

        if (done) break;
      }
    } catch (err) {
      // An HTTP error status that arrived is thrown as itself.
      if (timedOut && !(err instanceof SeclaiAPIStatusError)) {
        // The error the fetch or read ended with is its cause.
        const timeout = withCause(new SeclaiStreamingError(streamTimeoutMessage(timeoutMs)), err);
        streamTimeouts.add(timeout);
        throw timeout;
      }
      throw err;
    } finally {
      clearTimeout(timeoutId);
      cleanup();
      reader?.cancel().catch(() => {});
    }
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Agent Runs — Polling
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Run an agent and poll until it reaches a terminal status.
   *
   * This is useful in environments where SSE streaming is unavailable.
   *
   * A run's answer can be ready before its last step finishes: once
   * `result_reported_at` is set, `output` holds the answer. Pass
   * `returnOnResult: true` to return as soon as a run has it set, the run
   * `runAgent()` returns included. With `includeStepOutputs`, when that run
   * would end the poll, it is fetched again at once for its step outputs.
   * Such a run may still be in progress: its `status` is not terminal and the
   * run can still fail, so check `result_reported_at`, not `status`.
   *
   * When `timeoutMs` elapses first, this throws {@link SeclaiStreamingError}
   * with the latest run it has (the `runAgent()` response if no poll answered)
   * in `run`. If that run has `result_reported_at` set, its `output` is the
   * answer. No poll is sent at or after the deadline: a wait between polls that
   * reaches it ends the call with the timeout, so a `timeoutMs` no greater than
   * `pollIntervalMs` sends no poll. With a `fetch` that honours `signal`, a
   * poll still in flight at the deadline is aborted and the timeout is thrown.
   * Any error but an HTTP error status that a poll ends with once the deadline
   * has passed is the timeout's `cause`; an HTTP error status a poll gets after
   * the deadline is thrown as itself, and a caller abort throws `signal.reason`
   * instead. `timeoutMs` does not cut off the start request (the server may
   * already have created the run) or the fetch for an ended start run's step
   * outputs; only `signal` does. A request is not cut off while more than
   * 2^31-1 ms remain.
   *
   * `signal` is passed to every request and to the wait between polls. An
   * abort throws `signal.reason`, as `signal.throwIfAborted()` does (by
   * default an `AbortError`), or an `AbortError` for a signal that has no
   * `reason`: an already-aborted signal starts no run. A run
   * that has ended the poll is returned even after an abort. When the start
   * run has ended it and `includeStepOutputs` is set, an abort during the
   * fetch for its step outputs (with a `fetch` that honours `signal`) returns
   * the start run without step outputs.
   *
   * @param agentId - Agent identifier.
   * @param body - Run request payload.
   * @param opts - Polling configuration and abort signal.
   * @returns The terminal agent run, or, with `returnOnResult`, the first run
   *   with `result_reported_at` set.
   * @throws {@link SeclaiStreamingError} If `timeoutMs` elapses before the run
   *   finished. Its `run` holds the latest run it has (the `runAgent()`
   *   response if no poll answered), and its `cause` the error a poll ended
   *   with at the deadline, if one did (a caller abort throws `signal.reason`
   *   instead).
   * @throws `signal.reason` If `signal` is aborted before the run has ended
   *   the poll.
   */
  async runAgentAndPoll(
    agentId: string,
    body: AgentRunRequest,
    opts?: {
      /** Polling interval in ms (default: 2000). */
      pollIntervalMs?: number;
      /** Maximum time to wait in ms (default: 300000 = 5 min). */
      timeoutMs?: number;
      /** Include per-step outputs in the final result. */
      includeStepOutputs?: boolean;
      /**
       * Return as soon as a run, the `runAgent()` response included, has
       * `result_reported_at` set (its answer is in `output`), without waiting
       * for later steps to finish (default: false).
       */
      returnOnResult?: boolean;
      signal?: AbortSignal;
    },
  ): Promise<AgentRunResponse> {
    const pollInterval = opts?.pollIntervalMs ?? 2_000;
    const timeout = opts?.timeoutMs ?? 300_000;
    const signal = opts?.signal;
    const deadline = Date.now() + timeout;

    throwIfAborted(signal);
    let current: AgentRunResponse | undefined;
    let runId: string | undefined;
    const timedOut = () => incompleteRunError(`Polling timed out after ${timeout}ms.`, current, runId);
    // Each request gets its own signal, linked to the caller's and unlinked
    // when it settles, so a fetch that leaves its listener on the signal it was
    // given leaves none on the caller's. A caller abort throws the abort error,
    // whatever the fetch rejects with. With `bounded`, the request is also cut
    // off at the deadline, which throws the timeout, unless an HTTP error
    // status arrived anyway: that is thrown as itself. No timer is set while more than
    // MAX_TIMER_MS remain (setTimeout would fire at once).
    const abortable = async <T>(bounded: boolean, send: (s: AbortSignal | undefined) => Promise<T>): Promise<T> => {
      const limit = new AbortController();
      const left = deadline - Date.now();
      // A wait that ran late must not send a poll past the deadline.
      if (bounded && left <= 0) throw timedOut();
      const timer = bounded && Number.isFinite(left) && left <= MAX_TIMER_MS
        ? setTimeout(() => limit.abort(), Math.max(left, 0))
        : undefined;
      const linked = anySignal([signal, limit.signal]);
      try {
        return await send(linked.signal);
      } catch (err) {
        throwIfAborted(signal);
        // A status that arrived is thrown as itself; anything else once the
        // deadline has fired is the cut-off, whatever the fetch turned it into.
        if (limit.signal.aborted && !(err instanceof SeclaiAPIStatusError)) {
          // Keep what the request ended with, which may not be the abort.
          throw withCause(timedOut(), err);
        }
        throw err;
      } finally {
        clearTimeout(timer);
        linked.cleanup();
      }
    };
    const pollOpts = (s: AbortSignal | undefined) => {
      const o: { query?: Record<string, unknown>; signal?: AbortSignal } = {};
      if (opts?.includeStepOutputs) o.query = { include_step_outputs: true };
      if (s) o.signal = s;
      return o;
    };
    const endsPoll = (r: AgentRunResponse) =>
      isTerminalStatus(r.status) || Boolean(opts?.returnOnResult && r.result_reported_at);

    // runAgent(), with the signal. timeoutMs does not cut it off: the server may
    // already have created the run, and there would be no runId to find it by.
    const run = (await abortable(false, (s) => {
      const startOpts: { json: unknown; signal?: AbortSignal } = { json: body };
      if (s) startOpts.signal = s;
      return this.request("POST", `/agents/${agentId}/runs`, startOpts);
    })) as AgentRunResponse;
    runId = (run as any).id ?? (run as any).run_id;
    if (!runId) throw new SeclaiError("Agent run response did not contain an id.");

    // The initial response is checked too: a fast run can already be done. It
    // carries no step outputs, so when they are asked for and it would end the
    // poll, fetch the run first. This is not waiting for the run, so timeoutMs
    // does not cut it off. After an abort, the start run is returned without them.
    current = run;
    if (opts?.includeStepOutputs && endsPoll(run) && !signal?.aborted) {
      try {
        current = (await abortable(false, (s) => this.request("GET", `/agents/runs/${runId}`, pollOpts(s)))) as AgentRunResponse;
      } catch (err) {
        if (!signal?.aborted) throw err;
      }
    }
    while (true) {
      if (endsPoll(current)) return current;

      throwIfAborted(signal);
      const left = deadline - Date.now();
      if (left <= pollInterval) {
        // The wait reaches the deadline: no poll is sent at or after it.
        if (left > 0) await sleep(left, signal);
        throw timedOut();
      }
      await sleep(pollInterval, signal);

      current = (await abortable(true, (s) => this.request("GET", `/agents/runs/${runId}`, pollOpts(s)))) as AgentRunResponse;
    }
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Agent Run Evaluation Results
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * List evaluation results for a specific agent run.
   *
   * @param agentId - Agent identifier.
   * @param runId - Run identifier.
   * @param opts - Pagination options.
   * @returns Paginated list of evaluation results.
   */
  async listRunEvaluationResults(
    agentId: string,
    runId: string,
    opts: ListOptions = {},
  ): Promise<EvaluationResultWithCriteriaListResponse> {
    return keyedList<EvaluationResultWithCriteriaListResponse>(
      await this.request("GET", `/agents/${agentId}/runs/${runId}/evaluation-results`, {
        query: { page: opts.page, limit: opts.limit },
      }),
      "data",
      PAGE_COUNTERS,
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Agent Input Uploads
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Upload a file to use as input for a `dynamic_input` agent run. Any other
   * agent rejects the upload with HTTP 400. Files are limited to 200 MB.
   *
   * From API version `2026-10-16` a file of any type is accepted and is `ready`
   * at once: pass its `id` as `input_upload_id` to {@link runAgent}.
   * Earlier versions accept only a fixed list of extensions and write each
   * file's extracted text into the run's `input`, so poll
   * {@link getAgentInputUploadStatus} until `status` is `ready` before running.
   *
   * @param agentId - Agent identifier.
   * @param opts - File payload and optional metadata.
   * @returns Upload response with the upload ID and status.
   */
  async uploadAgentInput(
    agentId: string,
    opts: {
      file: Blob | Uint8Array | ArrayBuffer | BufferSource;
      fileName?: string;
      mimeType?: string;
    },
  ): Promise<UploadAgentInputApiResponse> {
    return (await this.uploadFile(`/agents/${agentId}/upload-input`, opts)) as UploadAgentInputApiResponse;
  }

  /**
   * Get the status of an agent input upload.
   *
   * @param agentId - Agent identifier.
   * @param uploadId - Upload identifier.
   * @returns Upload status and metadata.
   */
  async getAgentInputUploadStatus(agentId: string, uploadId: string): Promise<UploadAgentInputApiResponse> {
    return (await this.request("GET", `/agents/${agentId}/input-uploads/${uploadId}`)) as UploadAgentInputApiResponse;
  }

  /**
   * Get the static attachment-reference contract for an agent — what files (if
   * any) its definition expects on a run.
   *
   * Call this before staging uploads to learn whether the agent accepts files
   * at all (`requires_uploads`) and which specific filenames, indexes, or glob
   * patterns its templates reference. A run-time upload batch that doesn't
   * satisfy every declared selector is rejected with HTTP 400.
   *
   * @param agentId - Agent identifier.
   * @returns The agent's attachment-reference contract.
   */
  async getAgentAttachmentReferences(agentId: string): Promise<AgentAttachmentRefsApiResponse> {
    return (await this.request("GET", `/agents/${agentId}/attachment-references`)) as AgentAttachmentRefsApiResponse;
  }

  /**
   * Download a file of an agent run (one a step emitted or one the run started
   * with), or one byte range of it.
   *
   * Returns the raw `Response` so you can stream or save the binary data.
   *
   * To fetch part of the file, set a byte range. Offsets are zero-based and
   * `rangeEnd` is inclusive:
   *
   * - `rangeStart` alone sends `Range: bytes=<rangeStart>-`, from that byte to the end.
   * - `rangeStart` and `rangeEnd` send `Range: bytes=<rangeStart>-<rangeEnd>`.
   * - `rangeSuffix` alone sends `Range: bytes=-<rangeSuffix>`, the last that many bytes.
   *
   * With none of them set, the SDK adds no `Range` header. The server answers a range
   * with status 206 and a `Content-Range` header, so check `resp.status` before
   * treating the body as the whole file. A range of an empty file is answered with
   * 200 and the whole (empty) file. A range that starts at or past the end of a
   * non-empty file throws {@link SeclaiAPIStatusError} with `statusCode` 416,
   * and its `headers.get("content-range")` ends in `/<size>`, the file's size in
   * bytes.
   *
   * @param runId - Run identifier.
   * @param attachmentId - The `id` of an entry in the run's or a step's
   *   `attachments`, or the URL-safe-base64-encoded storage key that webhook and
   *   email links carry.
   * @param opts - Optional `downloadName` filename hint for the download
   *   disposition; `rangeStart`, `rangeEnd` and `rangeSuffix`, the byte range
   *   described above; and `signal`, which cancels the request; with a standard `fetch` this
   *   includes reading the body, so `AbortSignal.timeout(ms)` bounds the whole
   *   transfer.
   * @returns Raw response with the attachment bytes: status 200 with the whole
   *   file, or 206 with the requested range.
   * @throws {@link SeclaiConfigurationError} Before any request, when the range
   *   options are not one of the three forms above: `rangeEnd` without
   *   `rangeStart`, `rangeSuffix` with either of them, `rangeEnd` less than
   *   `rangeStart`, a negative `rangeStart` or `rangeEnd`, a `rangeSuffix` below
   *   1, or a value that is not a safe integer (`Number.isSafeInteger`).
   * @throws {@link SeclaiAPIStatusError} On a non-2xx response, including 416
   *   when the range cannot be satisfied.
   */
  async downloadAgentRunAttachment(
    runId: string,
    attachmentId: string,
    opts: {
      downloadName?: string;
      rangeStart?: number;
      rangeEnd?: number;
      rangeSuffix?: number;
      signal?: AbortSignal;
    } = {},
  ): Promise<Response> {
    const range = byteRangeHeader(opts.rangeStart, opts.rangeEnd, opts.rangeSuffix);
    return await this.requestRaw("GET", `/v2/agent-runs/${runId}/attachments/${attachmentId}`, {
      query: { download_name: opts.downloadName },
      ...(range === undefined ? {} : { headers: { Range: range } }),
      signal: opts.signal,
    });
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Agent AI Assistant (Steps Generation)
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Generate agent workflow steps from natural language using AI.
   *
   * @param agentId - Agent identifier.
   * @param body - Generation request with user instructions.
   * @returns AI-generated step configuration.
   */
  async generateAgentSteps(agentId: string, body: GenerateAgentStepsRequest): Promise<GenerateAgentStepsResponse> {
    return (await this.request("POST", `/agents/${agentId}/ai-assistant/generate-steps`, { json: body })) as GenerateAgentStepsResponse;
  }

  /**
   * Generate a single step configuration using AI.
   *
   * @param agentId - Agent identifier.
   * @param body - Step config generation request.
   * @returns AI-generated step config.
   */
  async generateStepConfig(agentId: string, body: GenerateStepConfigRequest): Promise<GenerateStepConfigResponse> {
    return (await this.request("POST", `/agents/${agentId}/ai-assistant/step-config`, { json: body })) as GenerateStepConfigResponse;
  }

  /**
   * Get AI conversation history for an agent.
   *
   * @param agentId - Agent identifier.
   * @returns Conversation history.
   */
  async getAgentAiConversationHistory(
    agentId: string,
    opts: { stepType?: string; stepId?: string; limit?: number; offset?: number } = {},
  ): Promise<AiConversationHistoryResponse> {
    // `step_type` is required by the API. It stays optional in the type so the
    // released one-argument call still compiles, but leaving it undefined only
    // means buildURL drops it and the server answers 422 naming the wire
    // parameter — so fail here instead, naming the option.
    if (!opts.stepType) {
      throw new SeclaiConfigurationError(
        "getAgentAiConversationHistory requires opts.stepType; the API rejects the " +
          "request without it. Pass e.g. { stepType: \"llm\" }.",
      );
    }
    return (await this.request("GET", `/agents/${agentId}/ai-assistant/conversations`, {
      query: {
        step_type: opts.stepType,
        step_id: opts.stepId,
        limit: opts.limit,
        offset: opts.offset,
      },
    })) as AiConversationHistoryResponse;
  }

  /**
   * Mark an AI suggestion as accepted or rejected.
   *
   * @param agentId - Agent identifier.
   * @param conversationId - Conversation turn identifier.
   * @param body - Mark request payload.
   */
  async markAgentAiSuggestion(agentId: string, conversationId: string, body: MarkAiSuggestionRequest): Promise<void> {
    await this.request("PATCH", `/agents/${agentId}/ai-assistant/${conversationId}`, { json: body });
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Agent Evaluation Criteria
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * List evaluation criteria for an agent.
   *
   * @param agentId - Agent identifier.
   * @param opts - Pagination options.
   */
  async listEvaluationCriteria(agentId: string, opts: ListOptions = {}): Promise<EvaluationCriteriaResponse[]> {
    return (await this.listEvaluationCriteriaPage(agentId, opts)).data ?? [];
  }

  /**
   * List evaluation criteria for an agent, with pagination metadata.
   *
   * The endpoint answers with a bare array by default and with `{data,
   * pagination}` once `apiVersion` is 2026-07-27 or later; `pagination` is
   * absent on the bare array.
   *
   * @param agentId - Agent identifier.
   * @param opts - Pagination options.
   * @returns The criteria under `data`, plus the page metadata when present.
   */
  async listEvaluationCriteriaPage(
    agentId: string,
    opts: ListOptions = {},
  ): Promise<EvaluationCriteriaListResponse> {
    return keyedList<EvaluationCriteriaListResponse>(
      await this.request("GET", `/agents/${agentId}/evaluation-criteria`, {
        query: { page: opts.page, limit: opts.limit },
      }),
      "data",
    );
  }

  /**
   * Create evaluation criteria for an agent.
   *
   * @param agentId - Agent identifier.
   * @param body - Criteria definition.
   * @returns Created evaluation criteria.
   */
  async createEvaluationCriteria(agentId: string, body: CreateEvaluationCriteriaRequest): Promise<EvaluationCriteriaResponse> {
    return (await this.request("POST", `/agents/${agentId}/evaluation-criteria`, { json: body })) as EvaluationCriteriaResponse;
  }

  /**
   * Get a single evaluation criteria by ID.
   *
   * @param criteriaId - Criteria identifier.
   * @returns Evaluation criteria details.
   */
  async getEvaluationCriteria(criteriaId: string): Promise<EvaluationCriteriaResponse> {
    return (await this.request("GET", `/agents/evaluation-criteria/${criteriaId}`)) as EvaluationCriteriaResponse;
  }

  /**
   * Update an evaluation criteria.
   *
   * @param criteriaId - Criteria identifier.
   * @param body - Fields to update.
   * @returns Updated evaluation criteria.
   */
  async updateEvaluationCriteria(criteriaId: string, body: UpdateEvaluationCriteriaRequest): Promise<EvaluationCriteriaResponse> {
    return (await this.request("PATCH", `/agents/evaluation-criteria/${criteriaId}`, { json: body })) as EvaluationCriteriaResponse;
  }

  /**
   * Delete an evaluation criteria and all associated results.
   *
   * @param criteriaId - Criteria identifier.
   */
  async deleteEvaluationCriteria(criteriaId: string): Promise<void> {
    await this.request("DELETE", `/agents/evaluation-criteria/${criteriaId}`);
  }

  /**
   * Get the evaluation summary for a specific criteria.
   *
   * @param criteriaId - Criteria identifier.
   * @returns Evaluation result summary.
   */
  async getEvaluationCriteriaSummary(criteriaId: string): Promise<EvaluationResultSummaryResponse> {
    return (await this.request("GET", `/agents/evaluation-criteria/${criteriaId}/summary`)) as EvaluationResultSummaryResponse;
  }

  /**
   * List evaluation results for a specific criteria.
   *
   * @param criteriaId - Criteria identifier.
   * @param opts - Pagination, status, flag and time-range filters.
   */
  async listEvaluationResults(
    criteriaId: string,
    opts: ListEvaluationResultsOptions = {},
  ): Promise<EvaluationResultListResponse> {
    return keyedList<EvaluationResultListResponse>(
      await this.request("GET", `/agents/evaluation-criteria/${criteriaId}/results`, {
        query: {
          page: opts.page,
          limit: opts.limit,
          status: opts.status,
          flagged_only: opts.flaggedOnly,
          time_from: opts.timeFrom,
          time_to: opts.timeTo,
          version_id: opts.versionId,
        },
      }),
      "data",
      PAGE_COUNTERS,
    );
  }

  /**
   * Create a manual evaluation result for a criteria.
   *
   * @param criteriaId - Criteria identifier.
   * @param body - Evaluation result payload.
   * @returns Created evaluation result.
   */
  async createEvaluationResult(criteriaId: string, body: CreateEvaluationResultRequest): Promise<EvaluationResultResponse> {
    return (await this.request("POST", `/agents/evaluation-criteria/${criteriaId}/results`, { json: body })) as EvaluationResultResponse;
  }

  /**
   * List runs compatible with a specific evaluation criteria.
   *
   * @param criteriaId - Criteria identifier.
   * @param opts - Pagination and a `startedAfter` filter.
   */
  async listCompatibleRuns(criteriaId: string, opts: ListCompatibleRunsOptions = {}): Promise<CompatibleRunListResponse> {
    return keyedList<CompatibleRunListResponse>(
      await this.request("GET", `/agents/evaluation-criteria/${criteriaId}/compatible-runs`, {
        query: { page: opts.page, limit: opts.limit, started_after: opts.startedAfter },
      }),
      "data",
      PAGE_COUNTERS,
    );
  }

  /**
   * Test a draft evaluation criteria without persisting it.
   *
   * @param agentId - Agent identifier.
   * @param body - Draft evaluation to test.
   * @returns Test evaluation response.
   */
  async testDraftEvaluation(agentId: string, body: TestDraftEvaluationRequest): Promise<TestDraftEvaluationResponse> {
    return (await this.request("POST", `/agents/${agentId}/evaluation-criteria/test-draft`, { json: body })) as TestDraftEvaluationResponse;
  }

  /**
   * List all evaluation results for an agent.
   *
   * @param agentId - Agent identifier.
   * @param opts - Pagination, status, step, flag and time-range filters.
   */
  async listAgentEvaluationResults(
    agentId: string,
    opts: ListAgentEvaluationResultsOptions = {},
  ): Promise<EvaluationResultWithCriteriaListResponse> {
    return keyedList<EvaluationResultWithCriteriaListResponse>(
      await this.request("GET", `/agents/${agentId}/evaluation-results`, {
        query: {
          page: opts.page,
          limit: opts.limit,
          status: opts.status,
          step: opts.step,
          flagged_only: opts.flaggedOnly,
          time_from: opts.timeFrom,
          time_to: opts.timeTo,
          version_id: opts.versionId,
        },
      }),
      "data",
      PAGE_COUNTERS,
    );
  }

  /**
   * List evaluation run summaries for an agent.
   *
   * @param agentId - Agent identifier.
   * @param opts - Pagination, status, step and time-range filters.
   */
  async listEvaluationRuns(agentId: string, opts: ListEvaluationRunsOptions = {}): Promise<EvaluationRunSummaryListResponse> {
    return keyedList<EvaluationRunSummaryListResponse>(
      await this.request("GET", `/agents/${agentId}/evaluation-runs`, {
        query: {
          page: opts.page,
          limit: opts.limit,
          status: opts.status,
          step: opts.step,
          time_from: opts.timeFrom,
          time_to: opts.timeTo,
          version_id: opts.versionId,
        },
      }),
      "data",
      PAGE_COUNTERS,
    );
  }

  /**
   * Get a summary of non-manual evaluations, for one agent or the whole account.
   *
   * @param agentId - Agent identifier. Omit (pass `undefined`) for the account-wide summary.
   * @param opts - Date range. `startDate` and `endDate` together set the range;
   *   `startDate` alone runs from it through today; otherwise the last `days`
   *   days apply (server default 30), and an `endDate` without `startDate` is ignored.
   *   From `apiVersion` `2026-12-04` a `startDate` after `endDate`, or after today
   *   (UTC) when `endDate` is omitted, is refused with a 400; earlier versions
   *   return an all-zero summary.
   */
  async getNonManualEvaluationSummary(
    agentId?: string,
    opts: DateRangeOptions = {},
  ): Promise<NonManualEvaluationSummaryResponse> {
    return (await this.request("GET", "/agents/evaluation-results/non-manual-summary", {
      query: { agent_id: agentId, days: opts.days, start_date: opts.startDate, end_date: opts.endDate },
    })) as NonManualEvaluationSummaryResponse;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Agent Email Triggers
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Configure an agent's `EMAIL_RECEIVED` trigger and return its computed
   * email address(es).
   *
   * Sets the custom alias, the sender allowlist, and the inbound-handling flags
   * (`ignore_auto_generated`, `require_sender_auth`, `queue_on_quota`). Omitted
   * fields are left unchanged; passing `null` (or `""` for `alias`) clears them.
   *
   * @param agentId - Agent identifier.
   * @param triggerId - Trigger identifier.
   * @param body - The fields to set.
   * @returns The trigger's resolved addresses and config.
   */
  async setEmailTriggerConfig(
    agentId: string,
    triggerId: string,
    body: SetEmailTriggerConfigRequest,
  ): Promise<EmailTriggerConfigResponse> {
    return (await this.request("PUT", `/agents/${agentId}/triggers/${triggerId}/email-config`, {
      json: body,
    })) as EmailTriggerConfigResponse;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Agent Slack Triggers
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Configure an agent's `SLACK_COMMAND` trigger, which people run from Slack
   * with `/seclai` or the message shortcut.
   *
   * Sets the Slack connection, `alias` (the name people type after `/seclai`),
   * form, channels, reply visibility and conversation settings. Omitted fields
   * are left unchanged. `input` is deprecated and ignored by the API.
   *
   * A change to `form`, `visibility`, `include_invoker_email` or
   * `notify_failure_after_answer` saves a new version, which
   * `auto_promote: false`, with an `expected_change_id`, keeps from going live.
   * The other fields take effect at once whatever `auto_promote` says.
   *
   * @param agentId - Agent identifier.
   * @param triggerId - Trigger identifier.
   * @param body - The fields to set.
   * @returns The trigger's full Slack config, including any `missing_scopes`.
   */
  async setSlackTriggerConfig(
    agentId: string,
    triggerId: string,
    body: SetSlackTriggerConfigRequest,
  ): Promise<SlackTriggerConfigResponse> {
    return (await this.request("PUT", `/agents/${agentId}/triggers/${triggerId}/slack-config`, {
      json: body,
    })) as SlackTriggerConfigResponse;
  }

  /**
   * Replace the input attachments a trigger accepts.
   *
   * A run's files are each assigned to one declared attachment before any step
   * runs, and steps reference one as `{{agent.attachments.<name>}}`. The API
   * answers 400 when the agent references an attachment the new declaration
   * leaves out.
   *
   * @param agentId - Agent identifier.
   * @param triggerId - Trigger identifier, as `getAgent()` returns it.
   * @param body - The full list of accepted attachments; a slot's `min` defaults to 0.
   * @returns The trigger's accepted attachments.
   */
  async setAcceptedAttachments(
    agentId: string,
    triggerId: string,
    body: SetAcceptedAttachmentsInput,
  ): Promise<AcceptedAttachmentsResponse> {
    return (await this.request("PUT", `/agents/${agentId}/triggers/${triggerId}/accepted-attachments`, {
      json: body,
    })) as AcceptedAttachmentsResponse;
  }

  /**
   * Get the run metadata keys a trigger declares.
   *
   * Steps may reference a declared key as `{{metadata.<key>}}`. The response
   * also lists the system and source keys the trigger's type can declare.
   *
   * @param agentId - Agent identifier.
   * @param triggerId - Trigger identifier, as `getAgent()` returns it.
   * @returns The trigger's declared and declarable metadata keys.
   */
  async getMetadataKeys(agentId: string, triggerId: string): Promise<MetadataKeysResponse> {
    return (await this.request(
      "GET",
      `/agents/${agentId}/triggers/${triggerId}/metadata-keys`,
    )) as MetadataKeysResponse;
  }

  /**
   * Replace the run metadata keys a trigger declares.
   *
   * The body is the whole declaration and replaces the current one. The API
   * answers 400 when the agent references a key that no trigger of its branch
   * declares.
   *
   * @param agentId - Agent identifier.
   * @param triggerId - Trigger identifier, as `getAgent()` returns it.
   * @param body - The full declaration; each key's `required` defaults to `false`.
   * @returns The trigger's metadata keys, with `warnings` naming agents whose
   *   `call_agent` mapping no longer fits.
   */
  async setMetadataKeys(
    agentId: string,
    triggerId: string,
    body: SetMetadataKeysRequest,
  ): Promise<MetadataKeysResponse> {
    return (await this.request("PUT", `/agents/${agentId}/triggers/${triggerId}/metadata-keys`, {
      json: body,
    })) as MetadataKeysResponse;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Agent Email Governance
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * List recipients who have opted out of this account's agent emails.
   *
   * @param opts - Optional agent filter and `limit`/`offset` pagination.
   * @param opts.agentId - Filter to one agent (account-wide opt-outs still apply).
   * @param opts.limit - Page size (1-200, default 50).
   * @param opts.offset - Rows to skip (default 0).
   * @returns The page of opt-outs plus the total count.
   */
  async listAgentEmailOptOuts(
    opts: { agentId?: string; limit?: number; offset?: number } = {},
  ): Promise<AgentEmailOptOutListResponse> {
    return keyedList<AgentEmailOptOutListResponse>(
      await this.request("GET", "/agents/agent-email-optouts", {
        query: { agent_id: opts.agentId, limit: opts.limit, offset: opts.offset },
      }),
      "items",
      ["total"],
    );
  }

  /**
   * Revoke an opt-out, opting the recipient back in to agent emails.
   *
   * @param optoutId - Opt-out identifier.
   */
  async removeAgentEmailOptOut(optoutId: string): Promise<void> {
    await this.request("DELETE", `/agents/agent-email-optouts/${optoutId}`);
  }

  /**
   * List the account's blocked inbound email senders (newest first), plus the
   * governance `auto_block_mode`.
   *
   * @param opts - Optional `limit`/`offset` pagination.
   * @param opts.limit - Page size (1-200, default 50).
   * @param opts.offset - Rows to skip (default 0).
   */
  async listBlockedEmailSenders(
    opts: OffsetPageOptions = {},
  ): Promise<BlockedEmailSenderListResponse> {
    return keyedList<BlockedEmailSenderListResponse>(
      await this.request("GET", "/agents/blocked-email-senders", {
        query: { limit: opts.limit, offset: opts.offset },
      }),
      "items",
      ["total"],
    );
  }

  /**
   * Add a sender address or a whole domain to the account blocklist.
   *
   * Idempotent. `match_type` is `"address"` (default) or `"domain"`.
   * Requires an account owner/admin.
   *
   * @param body - The sender or domain to block.
   * @returns The blocked-sender entry.
   */
  async blockEmailSender(body: BlockEmailSenderRequest): Promise<BlockedEmailSenderResponse> {
    return (await this.request("POST", "/agents/blocked-email-senders", {
      json: body,
    })) as BlockedEmailSenderResponse;
  }

  /**
   * Remove a blocked sender by id. Requires an account owner/admin.
   *
   * @param blockedId - Blocked-sender identifier.
   */
  async unblockEmailSender(blockedId: string): Promise<void> {
    await this.request("DELETE", `/agents/blocked-email-senders/${blockedId}`);
  }

  /**
   * Set whether a governance BLOCK on an authenticated inbound sender
   * auto-adds them to the blocklist.
   *
   * `mode` is `"disabled"`, `"input"`, or `"input_and_output"`.
   * Requires an account owner/admin.
   *
   * @param body - The mode to set.
   * @returns The updated blocked-sender list.
   */
  async setAutoBlockMode(body: SetAutoBlockModeRequest): Promise<BlockedEmailSenderListResponse> {
    return keyedList<BlockedEmailSenderListResponse>(
      await this.request("PUT", "/agents/blocked-email-senders/mode", { json: body }),
      "items",
      ["total"],
    );
  }

  /**
   * List recent inbound emails that were quietly discarded before running an
   * agent (unauthorized sender, unknown alias, spam/virus, flood-shed).
   *
   * @param opts - Optional agent filter and result limit.
   * @param opts.agentId - Filter to a single agent's rejections.
   * @param opts.limit - Maximum results (1-200, default 50).
   */
  async listInboundEmailRejections(
    opts: { agentId?: string; limit?: number } = {},
  ): Promise<InboundEmailRejectionResponse[]> {
    return listItems<InboundEmailRejectionResponse>(
      await this.request("GET", "/agents/inbound-email-rejections", {
        query: { agent_id: opts.agentId, limit: opts.limit },
      }),
    );
  }

  /**
   * Get the account's inbound-email overload status — whether the circuit
   * breaker has paused new inbound email, and the size of the QUEUED
   * (over-quota parked) run backlog.
   */
  async getInboundEmailStatus(): Promise<InboundEmailStatusResponse> {
    return (await this.request("GET", "/agents/inbound-email-status")) as InboundEmailStatusResponse;
  }

  /**
   * Cancel all of the account's QUEUED (over-quota parked) inbound-email runs
   * at once.
   *
   * A queued run consumed no quota or credits at queue time. Each ends
   * `cancelled`, or `failed` with an `apiVersion` before `2026-11-08`.
   * Requires an account owner/admin.
   *
   * @returns The count cancelled.
   */
  async cancelQueuedEmailRuns(): Promise<CancelQueuedRunsResponse> {
    return (await this.request("POST", "/agents/inbound-email-status/cancel-queued")) as CancelQueuedRunsResponse;
  }

  /**
   * Manually lift the account-wide inbound-email pause.
   *
   * If the queued backlog is still above the ceiling the breaker re-arms on the
   * next evaluation — this is a one-shot override, not a permanent disable.
   * Requires an account owner/admin.
   */
  async resumeInboundEmail(): Promise<ResumeInboundResponse> {
    return (await this.request("POST", "/agents/inbound-email-status/resume")) as ResumeInboundResponse;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Knowledge Bases
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * List knowledge bases.
   *
   * @param opts - Pagination and sorting options.
   * @returns Paginated list of knowledge bases.
   */
  async listKnowledgeBases(opts: SortableListOptions = {}): Promise<KnowledgeBaseListResponse> {
    return keyedList<KnowledgeBaseListResponse>(
      await this.request("GET", "/knowledge_bases", {
        query: { page: opts.page, limit: opts.limit, sort: opts.sort, order: opts.order },
      }),
      "knowledge_bases",
      PAGE_COUNTERS,
    );
  }

  /**
   * Create a new knowledge base.
   *
   * @param body - Knowledge base configuration.
   * @returns The created knowledge base.
   */
  async createKnowledgeBase(body: CreateKnowledgeBaseBody): Promise<KnowledgeBaseResponse> {
    return (await this.request("POST", "/knowledge_bases", { json: body })) as KnowledgeBaseResponse;
  }

  /**
   * Get a knowledge base by ID.
   *
   * @param knowledgeBaseId - Knowledge base identifier.
   * @returns Knowledge base details.
   */
  async getKnowledgeBase(knowledgeBaseId: string): Promise<KnowledgeBaseResponse> {
    return (await this.request("GET", `/knowledge_bases/${knowledgeBaseId}`)) as KnowledgeBaseResponse;
  }

  /**
   * Get the item-metadata keys seen in a knowledge base's content.
   *
   * Reports, for all time and the last 30 and 7 days, each key's item count,
   * number of distinct values and five most frequent values.
   *
   * @param knowledgeBaseId - Knowledge base identifier.
   * @returns The key statistics per window.
   */
  async getKnowledgeBaseMetadataKeyStats(knowledgeBaseId: string): Promise<KnowledgeBaseMetadataKeyStatsResponse> {
    return (await this.request(
      "GET",
      `/knowledge_bases/${knowledgeBaseId}/metadata-key-stats`,
    )) as KnowledgeBaseMetadataKeyStatsResponse;
  }

  /**
   * Update a knowledge base.
   *
   * @param knowledgeBaseId - Knowledge base identifier.
   * @param body - Fields to update.
   * @returns Updated knowledge base.
   */
  async updateKnowledgeBase(knowledgeBaseId: string, body: UpdateKnowledgeBaseBody): Promise<KnowledgeBaseResponse> {
    return (await this.request("PUT", `/knowledge_bases/${knowledgeBaseId}`, { json: body })) as KnowledgeBaseResponse;
  }

  /**
   * Delete a knowledge base.
   *
   * @param knowledgeBaseId - Knowledge base identifier.
   */
  async deleteKnowledgeBase(knowledgeBaseId: string): Promise<void> {
    await this.request("DELETE", `/knowledge_bases/${knowledgeBaseId}`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Memory Banks
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * List memory banks.
   *
   * @param opts - Pagination, sorting and a `type` filter.
   * @returns Paginated list of memory banks.
   */
  async listMemoryBanks(opts: ListMemoryBanksOptions = {}): Promise<MemoryBankListResponse> {
    return keyedList<MemoryBankListResponse>(
      await this.request("GET", "/memory_banks", {
        query: { page: opts.page, limit: opts.limit, sort: opts.sort, order: opts.order, type: opts.type },
      }),
      "memory_banks",
      PAGE_COUNTERS,
    );
  }

  /**
   * Create a new memory bank.
   *
   * Memory banks give agents persistent memory across conversations.
   * Types: `conversation` (chat-style history) or `general` (flat factual entries).
   *
   * @param body - Memory bank configuration.
   * @returns The created memory bank.
   */
  async createMemoryBank(body: CreateMemoryBankBody): Promise<MemoryBankResponse> {
    return (await this.request("POST", "/memory_banks", { json: body })) as MemoryBankResponse;
  }

  /**
   * Get a memory bank by ID.
   *
   * @param memoryBankId - Memory bank identifier.
   * @returns Memory bank details.
   */
  async getMemoryBank(memoryBankId: string): Promise<MemoryBankResponse> {
    return (await this.request("GET", `/memory_banks/${memoryBankId}`)) as MemoryBankResponse;
  }

  /**
   * Update a memory bank.
   *
   * @param memoryBankId - Memory bank identifier.
   * @param body - Fields to update.
   * @returns Updated memory bank.
   */
  async updateMemoryBank(memoryBankId: string, body: UpdateMemoryBankBody): Promise<MemoryBankResponse> {
    return (await this.request("PUT", `/memory_banks/${memoryBankId}`, { json: body })) as MemoryBankResponse;
  }

  /**
   * Delete a memory bank.
   *
   * @param memoryBankId - Memory bank identifier.
   */
  async deleteMemoryBank(memoryBankId: string): Promise<void> {
    await this.request("DELETE", `/memory_banks/${memoryBankId}`);
  }

  /**
   * Get agents that are using a specific memory bank.
   *
   * @param memoryBankId - Memory bank identifier.
   */
  async getAgentsUsingMemoryBank(memoryBankId: string): Promise<unknown> {
    return listItems<unknown>(await this.request("GET", `/memory_banks/${memoryBankId}/agents`));
  }

  /**
   * Get stats for a memory bank.
   *
   * @param memoryBankId - Memory bank identifier.
   * @param opts - Date range. Only `startDate` and `endDate` together replace
   *   `days`; either one alone is ignored and the last `days` days apply (server default 30).
   */
  async getMemoryBankStats(memoryBankId: string, opts: DateRangeOptions = {}): Promise<unknown> {
    return await this.request("GET", `/memory_banks/${memoryBankId}/stats`, {
      query: { days: opts.days, start_date: opts.startDate, end_date: opts.endDate },
    });
  }

  /**
   * Compact a memory bank (trigger compaction).
   *
   * @param memoryBankId - Memory bank identifier.
   */
  async compactMemoryBank(memoryBankId: string): Promise<void> {
    await this.request("POST", `/memory_banks/${memoryBankId}/compact`);
  }

  /**
   * Delete a memory bank source.
   *
   * @param memoryBankId - Memory bank identifier.
   */
  async deleteMemoryBankSource(memoryBankId: string): Promise<void> {
    await this.request("DELETE", `/memory_banks/${memoryBankId}/source`);
  }

  /**
   * Test compaction for a specific memory bank.
   *
   * @param memoryBankId - Memory bank identifier.
   * @param body - Test compaction request.
   */
  async testMemoryBankCompaction(memoryBankId: string, body: TestCompactionRequest): Promise<CompactionTestResponse> {
    return (await this.request("POST", `/memory_banks/${memoryBankId}/test-compaction`, { json: body })) as CompactionTestResponse;
  }

  /**
   * Test compaction prompt standalone (not tied to a specific memory bank).
   *
   * @param body - Standalone compaction test request.
   */
  async testCompactionPromptStandalone(body: StandaloneTestCompactionRequest): Promise<CompactionTestResponse> {
    return (await this.request("POST", "/memory_banks/test-compaction", { json: body })) as CompactionTestResponse;
  }

  /**
   * List available memory bank templates.
   */
  async listMemoryBankTemplates(): Promise<unknown> {
    return listItems<unknown>(await this.request("GET", "/memory_banks/templates"));
  }

  // ─── Memory Bank AI Assistant ──────────────────────────────────────────────

  /**
   * Generate memory bank configuration using AI.
   *
   * @param body - AI assistant request with user instructions.
   * @returns AI-generated memory bank config.
   */
  async generateMemoryBankConfig(body: MemoryBankAiAssistantRequest): Promise<MemoryBankAiAssistantResponse> {
    return (await this.request("POST", "/memory_banks/ai-assistant", { json: body })) as MemoryBankAiAssistantResponse;
  }

  /**
   * Get the last AI conversation for memory banks.
   *
   * @param opts - Turns to return (server default 5) and most-recent turns to skip (default 0).
   */
  async getMemoryBankAiLastConversation(opts: OffsetPageOptions = {}): Promise<MemoryBankLastConversationResponse> {
    return (await this.request("GET", "/memory_banks/ai-assistant/last-conversation", {
      query: { limit: opts.limit, offset: opts.offset },
    })) as MemoryBankLastConversationResponse;
  }

  /**
   * Accept a memory bank AI suggestion.
   *
   * @param conversationId - Conversation identifier.
   * @param body - Accept request payload.
   */
  async acceptMemoryBankAiSuggestion(conversationId: string, body: MemoryBankAcceptRequest): Promise<OkResponse> {
    return (await this.request("PATCH", `/memory_banks/ai-assistant/${conversationId}`, { json: body })) as OkResponse;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Sources
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * List sources.
   *
   * @param opts - Pagination, sorting, and filter options.
   * @returns Paginated list of sources.
   */
  async listSources(
    opts: SortableListOptions & { accountId?: string } = {},
  ): Promise<SourceListResponse> {
    return (await this.request("GET", "/sources", {
      query: {
        page: opts.page,
        limit: opts.limit,
        sort: opts.sort,
        order: opts.order,
        account_id: opts.accountId,
      },
    })) as SourceListResponse;
  }

  /**
   * Create a new content source.
   *
   * @param body - Source configuration (type, name, knowledge base link, etc.).
   * @returns The created source.
   */
  async createSource(body: CreateSourceBody): Promise<SourceResponse> {
    return (await this.request("POST", "/sources", { json: body })) as SourceResponse;
  }

  /**
   * Get a source by ID.
   *
   * @param sourceId - Source connection identifier.
   * @returns Source details.
   */
  async getSource(sourceId: string): Promise<SourceResponse> {
    return (await this.request("GET", `/sources/${sourceId}`)) as SourceResponse;
  }

  /**
   * Update a source.
   *
   * @param sourceId - Source connection identifier.
   * @param body - Fields to update.
   * @returns Updated source.
   */
  async updateSource(sourceId: string, body: UpdateSourceBody): Promise<SourceResponse> {
    return (await this.request("PUT", `/sources/${sourceId}`, { json: body })) as SourceResponse;
  }

  /**
   * Delete a source.
   *
   * @param sourceId - Source connection identifier.
   */
  async deleteSource(sourceId: string): Promise<void> {
    await this.request("DELETE", `/sources/${sourceId}`);
  }

  /**
   * Upload a file to a source.
   *
   * Maximum file size: 200 MiB. Supports text, PDF, DOCX, audio, video, images, and more.
   * If `mimeType` is omitted, it will be inferred from the `fileName` extension when possible.
   *
   * @param sourceId - Source connection identifier.
   * @param opts - File payload and optional metadata.
   * @returns Upload response details.
   */
  async uploadFileToSource(
    sourceId: string,
    opts: {
      file: Blob | Uint8Array | ArrayBuffer | BufferSource;
      title?: string;
      metadata?: Record<string, unknown>;
      fileName?: string;
      mimeType?: string;
    },
  ): Promise<FileUploadResponse> {
    return (await this.uploadFile(`/sources/${sourceId}/upload`, opts)) as FileUploadResponse;
  }

  /**
   * Upload inline text to a source.
   *
   * @param sourceId - Source connection identifier.
   * @param body - Inline text upload payload.
   * @returns Upload response.
   */
  async uploadInlineTextToSource(sourceId: string, body: InlineTextUploadRequest): Promise<FileUploadResponse> {
    return (await this.request("POST", `/sources/${sourceId}`, { json: body })) as FileUploadResponse;
  }

  /**
   * List a source's content items and their indexing status.
   *
   * @param sourceId - Source connection identifier.
   * @param opts - Pagination, sorting, and filters. Pass the `content_version_id`
   *   values the upload methods return as `contentVersionIds` to poll a batch of
   *   uploads in one request — about 100 at a time, since the ids travel in the
   *   query string and a URL over 8,192 bytes is rejected with a 414. An empty
   *   `contentVersionIds` matches nothing, so it returns an empty page without
   *   sending a request.
   * @returns The items under `data` with `pagination`, on every API version.
   */
  async listSourceContents(
    sourceId: string,
    opts: ListSourceContentsOptions = {},
  ): Promise<SourceContentStatusListResponse> {
    if (opts.contentVersionIds?.length === 0) {
      return {
        data: [],
        pagination: {
          page: opts.page ?? 1,
          limit: opts.limit ?? 20,
          total: 0,
          pages: 0,
          has_next: false,
          has_prev: false,
        },
      };
    }
    return (await this.request("GET", `/sources/${sourceId}/contents`, {
      query: {
        page: opts.page,
        limit: opts.limit,
        sort: opts.sort,
        order: opts.order,
        status: opts.status,
        content_version_id: opts.contentVersionIds,
      },
    })) as SourceContentStatusListResponse;
  }

  /**
   * Get one content item's indexing status.
   *
   * @param sourceId - Source connection identifier.
   * @param contentVersionId - The `content_version_id` an upload returned.
   */
  async getSourceContentStatus(sourceId: string, contentVersionId: string): Promise<SourceContentStatusResponse> {
    return (await this.request(
      "GET",
      `/sources/${sourceId}/contents/${contentVersionId}`,
    )) as SourceContentStatusResponse;
  }

  /**
   * List mail an email content source refused, newest first.
   *
   * Each entry says who sent the message and why it was refused, never its
   * subject or body. To accept a refused sender, add its `from_address` or that
   * address's domain to the source's `email_allowed_senders` — which only helps
   * when `authenticated` is true. Requires an account owner or administrator;
   * the API answers 404 for a source that is not an email source.
   *
   * @param sourceId - Source connection identifier.
   * @param opts - Pagination options (`limit` 1-100).
   * @returns The rejections under `data` with `pagination`.
   */
  async listEmailSourceRejections(
    sourceId: string,
    opts: ListOptions = {},
  ): Promise<EmailSourceRejectionListResponse> {
    return (await this.request("GET", `/sources/${sourceId}/email-rejections`, {
      query: { page: opts.page, limit: opts.limit },
    })) as EmailSourceRejectionListResponse;
  }

  // ─── Source Exports ────────────────────────────────────────────────────────

  /**
   * List exports for a source.
   *
   * @param sourceId - Source connection identifier.
   * @param opts - Pagination options.
   * @returns Paginated list of exports.
   */
  async listSourceExports(sourceId: string, opts: ListOptions = {}): Promise<ExportListResponse> {
    return (await this.request("GET", `/sources/${sourceId}/exports`, {
      query: { page: opts.page, limit: opts.limit },
    })) as ExportListResponse;
  }

  /**
   * Create a source data export.
   *
   * @param sourceId - Source connection identifier.
   * @param body - Export configuration (format, etc.).
   * @returns Export response with job status.
   */
  async createSourceExport(sourceId: string, body: CreateExportRequest): Promise<ExportResponse> {
    return (await this.request("POST", `/sources/${sourceId}/exports`, { json: body })) as ExportResponse;
  }

  /**
   * Get a specific source export.
   *
   * @param sourceId - Source connection identifier.
   * @param exportId - Export identifier.
   * @returns Export details.
   */
  async getSourceExport(sourceId: string, exportId: string): Promise<ExportResponse> {
    return (await this.request("GET", `/sources/${sourceId}/exports/${exportId}`)) as ExportResponse;
  }

  /**
   * Cancel a source export.
   *
   * @param sourceId - Source connection identifier.
   * @param exportId - Export identifier.
   */
  async cancelSourceExport(sourceId: string, exportId: string): Promise<ExportResponse> {
    return (await this.request("POST", `/sources/${sourceId}/exports/${exportId}/cancel`)) as ExportResponse;
  }

  /**
   * Download a source export file.
   *
   * Returns the raw `Response` so you can stream or save the binary data.
   *
   * @param sourceId - Source connection identifier.
   * @param exportId - Export identifier.
   * @param opts - Optional `signal`, which cancels the request; with a standard `fetch` this
   *   includes reading the body, so `AbortSignal.timeout(ms)` bounds the whole
   *   transfer.
   * @returns Raw response with the export file.
   */
  async downloadSourceExport(
    sourceId: string,
    exportId: string,
    opts: { signal?: AbortSignal } = {},
  ): Promise<Response> {
    return await this.requestRaw("GET", `/sources/${sourceId}/exports/${exportId}/download`, {
      signal: opts.signal,
    });
  }

  /**
   * Estimate a source export.
   *
   * @param sourceId - Source connection identifier.
   * @param body - Estimate request.
   * @returns Export estimate.
   */
  async estimateSourceExport(sourceId: string, body: EstimateExportRequest): Promise<EstimateExportResponse> {
    return (await this.request("POST", `/sources/${sourceId}/exports/estimate`, { json: body })) as EstimateExportResponse;
  }

  /**
   * Delete a source export.
   *
   * @param sourceId - Source connection identifier.
   * @param exportId - Export identifier.
   */
  async deleteSourceExport(sourceId: string, exportId: string): Promise<void> {
    await this.request("DELETE", `/sources/${sourceId}/exports/${exportId}`);
  }

  // ─── Source Embedding Migrations ───────────────────────────────────────────

  /**
   * Get the status of a source embedding migration.
   *
   * @param sourceId - Source connection identifier.
   * @returns Migration status.
   */
  async getSourceEmbeddingMigration(sourceId: string): Promise<SourceEmbeddingMigrationResponse> {
    return (await this.request("GET", `/sources/${sourceId}/embedding-migration`)) as SourceEmbeddingMigrationResponse;
  }

  /**
   * Start a source embedding migration.
   *
   * @param sourceId - Source connection identifier.
   * @param body - Migration configuration (target embedding model, etc.).
   * @returns Migration status.
   */
  async startSourceEmbeddingMigration(sourceId: string, body: StartSourceEmbeddingMigrationRequest): Promise<SourceEmbeddingMigrationResponse> {
    return (await this.request("POST", `/sources/${sourceId}/embedding-migration`, { json: body })) as SourceEmbeddingMigrationResponse;
  }

  /**
   * Cancel a source embedding migration.
   *
   * @param sourceId - Source connection identifier.
   * @returns Updated migration status.
   */
  async cancelSourceEmbeddingMigration(sourceId: string): Promise<SourceEmbeddingMigrationResponse> {
    return (await this.request("POST", `/sources/${sourceId}/embedding-migration/cancel`)) as SourceEmbeddingMigrationResponse;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Content
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Get content detail for a specific content version.
   *
   * @param contentVersionId - Content version identifier.
   * @param opts - Range options for slicing large content.
   * @returns Content details for the requested range.
   */
  async getContentDetail(
    contentVersionId: string,
    opts: { start?: number; end?: number } = {},
  ): Promise<ContentDetailResponse> {
    return (await this.request("GET", `/contents/${contentVersionId}`, {
      query: { start: opts.start ?? 0, end: opts.end ?? 5000 },
    })) as ContentDetailResponse;
  }

  /**
   * Replace content with inline text.
   *
   * @param contentVersionId - Content version identifier.
   * @param body - Inline text replacement payload.
   */
  async replaceContentWithInlineText(contentVersionId: string, body: InlineTextReplaceRequest): Promise<ContentFileUploadResponse> {
    return (await this.request("PUT", `/contents/${contentVersionId}`, { json: body })) as ContentFileUploadResponse;
  }

  /**
   * Delete a specific content version.
   *
   * @param contentVersionId - Content version identifier.
   */
  async deleteContent(contentVersionId: string): Promise<void> {
    await this.request("DELETE", `/contents/${contentVersionId}`);
  }

  /**
   * List embeddings for a content version.
   *
   * @param contentVersionId - Content version identifier.
   * @param opts - Pagination options.
   * @returns Paginated list of embeddings.
   */
  async listContentEmbeddings(
    contentVersionId: string,
    opts: ListOptions = {},
  ): Promise<ContentEmbeddingsListResponse> {
    return (await this.request("GET", `/contents/${contentVersionId}/embeddings`, {
      query: { page: opts.page ?? 1, limit: opts.limit ?? 20 },
    })) as ContentEmbeddingsListResponse;
  }

  /**
   * List the files attached to a content item.
   *
   * Files arrive from an agent's `write_content_attachment` step, with an email
   * message, from an RSS feed's `feed_attachments`, from a web page's media, or
   * as the images inside a document. Each entry says whether it is indexed for
   * search and, when indexing failed, why.
   *
   * @param contentVersionId - Content version identifier.
   * @param opts - Pagination options.
   * @returns The attachments under `data` with `pagination`.
   */
  async listContentAttachments(
    contentVersionId: string,
    opts: ListOptions = {},
  ): Promise<ContentAttachmentsListResponse> {
    return (await this.request("GET", `/contents/${contentVersionId}/attachments`, {
      query: { page: opts.page, limit: opts.limit },
    })) as ContentAttachmentsListResponse;
  }

  /**
   * Get one file attached to a content item: its indexing status and reason,
   * its metadata, and the text it is indexed by.
   *
   * @param contentVersionId - Content version identifier.
   * @param attachmentId - The `id` of an entry from {@link listContentAttachments}.
   * @param opts - `start` and `end` character offsets for paging through long text
   *   (server defaults 0 and 5000). Both are sent as given, so `end: 0` asks for
   *   the metadata without any text. A file that was not indexed has no text.
   * @returns The attachment with the requested range of its text.
   * @throws {SeclaiAPIStatusError} 402 when the account has no credits left
   *   (`error.code` `insufficient_credits`).
   */
  async getContentAttachment(
    contentVersionId: string,
    attachmentId: string,
    opts: { start?: number; end?: number } = {},
  ): Promise<ContentAttachmentDetailResponse> {
    return (await this.request("GET", `/contents/${contentVersionId}/attachments/${attachmentId}`, {
      query: { start: opts.start, end: opts.end },
    })) as ContentAttachmentDetailResponse;
  }

  /**
   * List the embeddings (chunk vectors) a content attachment is indexed by.
   * The list is empty for a file that has no completed index.
   *
   * @param contentVersionId - Content version identifier.
   * @param attachmentId - Attachment identifier.
   * @param opts - Pagination options (`limit` 1-100).
   * @returns Paginated list of embeddings.
   * @throws {SeclaiAPIStatusError} 402 when the account has no credits left
   *   (`error.code` `insufficient_credits`).
   */
  async listContentAttachmentEmbeddings(
    contentVersionId: string,
    attachmentId: string,
    opts: ListOptions = {},
  ): Promise<ContentEmbeddingsListResponse> {
    return (await this.request("GET", `/contents/${contentVersionId}/attachments/${attachmentId}/embeddings`, {
      query: { page: opts.page, limit: opts.limit },
    })) as ContentEmbeddingsListResponse;
  }

  /**
   * Download a content attachment's bytes.
   *
   * Returns the raw `Response` so you can stream or save the binary data. The
   * API answers 403 when the file is withheld — blocked or redacted by a
   * governance policy, or still being indexed after arriving from outside; the
   * attachment's `file_withheld` field says which before you ask.
   *
   * @param contentVersionId - Content version identifier.
   * @param attachmentId - Attachment identifier.
   * @param opts - Optional `signal`, which cancels the request; with a standard `fetch` this
   *   includes reading the body, so `AbortSignal.timeout(ms)` bounds the whole
   *   transfer.
   * @returns Raw response with the attachment bytes.
   * @throws {SeclaiAPIStatusError} 403 when the file is withheld, and 402 when
   *   the account has no credits left (`error.code` `insufficient_credits`).
   */
  async downloadContentAttachment(
    contentVersionId: string,
    attachmentId: string,
    opts: { signal?: AbortSignal } = {},
  ): Promise<Response> {
    return await this.requestRaw("GET", `/contents/${contentVersionId}/attachments/${attachmentId}/file`, {
      signal: opts.signal,
    });
  }

  /**
   * Upload a file to replace content for an existing content version.
   *
   * @param contentVersionId - Content version identifier.
   * @param opts - File payload and optional metadata.
   * @returns Upload response.
   */
  async uploadFileToContent(
    contentVersionId: string,
    opts: {
      file: Blob | Uint8Array | ArrayBuffer | BufferSource;
      title?: string;
      metadata?: Record<string, unknown>;
      fileName?: string;
      mimeType?: string;
    },
  ): Promise<ContentFileUploadResponse> {
    return (await this.uploadFile(`/contents/${contentVersionId}/upload`, opts)) as ContentFileUploadResponse;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Solutions
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * List solutions.
   *
   * @param opts - Pagination, sorting and a name `search`.
   * @returns Paginated list of solutions.
   */
  async listSolutions(opts: ListSolutionsOptions = {}): Promise<SolutionListResponse> {
    return (await this.request("GET", "/solutions", {
      query: { page: opts.page, limit: opts.limit, sort: opts.sort, order: opts.order, search: opts.search },
    })) as SolutionListResponse;
  }

  /**
   * Create a new solution.
   *
   * @param body - Solution configuration.
   * @returns The created solution.
   */
  async createSolution(body: CreateSolutionRequest): Promise<SolutionResponse> {
    return (await this.request("POST", "/solutions", { json: body })) as SolutionResponse;
  }

  /**
   * Get a solution by ID.
   *
   * @param solutionId - Solution identifier.
   * @returns Solution details.
   */
  async getSolution(solutionId: string): Promise<SolutionResponse> {
    return (await this.request("GET", `/solutions/${solutionId}`)) as SolutionResponse;
  }

  /**
   * Update a solution.
   *
   * @param solutionId - Solution identifier.
   * @param body - Fields to update.
   * @returns Updated solution.
   */
  async updateSolution(solutionId: string, body: UpdateSolutionRequest): Promise<SolutionResponse> {
    return (await this.request("PATCH", `/solutions/${solutionId}`, { json: body })) as SolutionResponse;
  }

  /**
   * Delete a solution.
   *
   * @param solutionId - Solution identifier.
   */
  async deleteSolution(solutionId: string): Promise<void> {
    await this.request("DELETE", `/solutions/${solutionId}`);
  }

  // ─── Solution Resource Linking ─────────────────────────────────────────────

  /**
   * Link agents to a solution.
   *
   * @param solutionId - Solution identifier.
   * @param body - Resource IDs to link.
   * @returns Updated solution.
   */
  async linkAgentsToSolution(solutionId: string, body: LinkResourcesRequest): Promise<SolutionResponse> {
    return (await this.request("POST", `/solutions/${solutionId}/agents`, { json: body })) as SolutionResponse;
  }

  /**
   * Unlink agents from a solution.
   *
   * @param solutionId - Solution identifier.
   * @param body - Resource IDs to unlink.
   * @returns Updated solution.
   */
  async unlinkAgentsFromSolution(solutionId: string, body: UnlinkResourcesRequest): Promise<SolutionResponse> {
    return (await this.request("DELETE", `/solutions/${solutionId}/agents`, { json: body })) as SolutionResponse;
  }

  /**
   * Link knowledge bases to a solution.
   *
   * @param solutionId - Solution identifier.
   * @param body - Resource IDs to link.
   * @returns Updated solution.
   */
  async linkKnowledgeBasesToSolution(solutionId: string, body: LinkResourcesRequest): Promise<SolutionResponse> {
    return (await this.request("POST", `/solutions/${solutionId}/knowledge-bases`, { json: body })) as SolutionResponse;
  }

  /**
   * Unlink knowledge bases from a solution.
   *
   * @param solutionId - Solution identifier.
   * @param body - Resource IDs to unlink.
   * @returns Updated solution.
   */
  async unlinkKnowledgeBasesFromSolution(solutionId: string, body: UnlinkResourcesRequest): Promise<SolutionResponse> {
    return (await this.request("DELETE", `/solutions/${solutionId}/knowledge-bases`, { json: body })) as SolutionResponse;
  }

  /**
   * Link source connections to a solution.
   *
   * @param solutionId - Solution identifier.
   * @param body - Resource IDs to link.
   * @returns Updated solution.
   */
  async linkSourceConnectionsToSolution(solutionId: string, body: LinkResourcesRequest): Promise<SolutionResponse> {
    return (await this.request("POST", `/solutions/${solutionId}/source-connections`, { json: body })) as SolutionResponse;
  }

  /**
   * Unlink source connections from a solution.
   *
   * @param solutionId - Solution identifier.
   * @param body - Resource IDs to unlink.
   * @returns Updated solution.
   */
  async unlinkSourceConnectionsFromSolution(solutionId: string, body: UnlinkResourcesRequest): Promise<SolutionResponse> {
    return (await this.request("DELETE", `/solutions/${solutionId}/source-connections`, { json: body })) as SolutionResponse;
  }

  // ─── Solution Conversations ────────────────────────────────────────────────

  /**
   * List conversations for a solution.
   *
   * @param solutionId - Solution identifier.
   * @returns List of conversations.
   */
  async listSolutionConversations(solutionId: string): Promise<SolutionConversationResponse[]> {
    return listItems<SolutionConversationResponse>(
      await this.request("GET", `/solutions/${solutionId}/conversations`),
    );
  }

  /**
   * Add a conversation turn to a solution.
   *
   * @param solutionId - Solution identifier.
   * @param body - Conversation turn payload.
   * @returns Updated conversation.
   */
  async addSolutionConversationTurn(solutionId: string, body: AddConversationTurnRequest): Promise<SolutionConversationResponse> {
    return (await this.request("POST", `/solutions/${solutionId}/conversations`, { json: body })) as SolutionConversationResponse;
  }

  /**
   * Mark a conversation turn (e.g. accepted/rejected).
   *
   * @param solutionId - Solution identifier.
   * @param conversationId - Conversation identifier.
   * @param body - Mark payload.
   */
  async markSolutionConversationTurn(solutionId: string, conversationId: string, body: MarkConversationTurnRequest): Promise<void> {
    await this.request("PATCH", `/solutions/${solutionId}/conversations/${conversationId}`, { json: body });
  }

  // ─── Solution AI Assistant ─────────────────────────────────────────────────

  /**
   * Generate a solution AI plan.
   *
   * @param solutionId - Solution identifier.
   * @param body - Generation request.
   * @returns AI-generated plan.
   */
  async generateSolutionAiPlan(solutionId: string, body: AiAssistantGenerateRequest): Promise<AiAssistantGenerateResponse> {
    return (await this.request("POST", `/solutions/${solutionId}/ai-assistant/generate`, { json: body })) as AiAssistantGenerateResponse;
  }

  /**
   * Generate a knowledge base configuration via solution AI.
   *
   * @param solutionId - Solution identifier.
   * @param body - Generation request.
   * @returns AI-generated knowledge base config.
   */
  async generateSolutionAiKnowledgeBase(solutionId: string, body: AiAssistantGenerateRequest): Promise<AiAssistantGenerateResponse> {
    return (await this.request("POST", `/solutions/${solutionId}/ai-assistant/knowledge-base`, { json: body })) as AiAssistantGenerateResponse;
  }

  /**
   * Generate a source configuration via solution AI.
   *
   * @param solutionId - Solution identifier.
   * @param body - Generation request.
   * @returns AI-generated source config.
   */
  async generateSolutionAiSource(solutionId: string, body: AiAssistantGenerateRequest): Promise<AiAssistantGenerateResponse> {
    return (await this.request("POST", `/solutions/${solutionId}/ai-assistant/source`, { json: body })) as AiAssistantGenerateResponse;
  }

  /**
   * Accept a solution AI plan.
   *
   * @param solutionId - Solution identifier.
   * @param conversationId - Conversation identifier.
   * @param body - Accept request.
   * @returns Acceptance result with executed actions.
   */
  async acceptSolutionAiPlan(solutionId: string, conversationId: string, body: AiAssistantAcceptRequest): Promise<AiAssistantAcceptResponse> {
    return (await this.request("POST", `/solutions/${solutionId}/ai-assistant/${conversationId}/accept`, { json: body })) as AiAssistantAcceptResponse;
  }

  /**
   * Decline a solution AI plan.
   *
   * @param solutionId - Solution identifier.
   * @param conversationId - Conversation identifier.
   */
  async declineSolutionAiPlan(solutionId: string, conversationId: string): Promise<void> {
    await this.request("POST", `/solutions/${solutionId}/ai-assistant/${conversationId}/decline`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Governance — AI Assistant
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Generate governance policy suggestions using AI.
   *
   * @param body - AI governance request.
   * @returns AI-generated governance suggestions.
   */
  async generateGovernanceAiPlan(body: GovernanceAiAssistantRequest): Promise<GovernanceAiAssistantResponse> {
    return (await this.request("POST", "/governance/ai-assistant", { json: body })) as GovernanceAiAssistantResponse;
  }

  /**
   * List governance AI conversations.
   *
   * @param opts - `limit`: how many conversations (the server defaults to 20).
   */
  async listGovernanceAiConversations(opts: { limit?: number } = {}): Promise<GovernanceConversationResponse[]> {
    return listItems<GovernanceConversationResponse>(
      await this.request("GET", "/governance/ai-assistant/conversations", { query: { limit: opts.limit } }),
    );
  }

  /**
   * Accept a governance AI plan.
   *
   * @param conversationId - Conversation identifier.
   * @returns Acceptance result.
   */
  async acceptGovernanceAiPlan(conversationId: string): Promise<GovernanceAiAcceptResponse> {
    return (await this.request("POST", `/governance/ai-assistant/${conversationId}/accept`)) as GovernanceAiAcceptResponse;
  }

  /**
   * Decline a governance AI plan.
   *
   * @param conversationId - Conversation identifier.
   */
  async declineGovernanceAiPlan(conversationId: string): Promise<void> {
    await this.request("POST", `/governance/ai-assistant/${conversationId}/decline`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Alerts
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * List alerts.
   *
   * @param opts - Pagination and filter options.
   * @returns Paginated list of alerts.
   */
  async listAlerts(opts: ListAlertsOptions = {}): Promise<AlertListResponse> {
    // `severity` is deliberately not forwarded: GET /alerts declares no such
    // filter, so it never filtered anything, and sending it is a 422 once
    // `apiVersion` is 2026-07-27 or later. Accepted and dropped so existing
    // call sites keep working.
    return (await this.request("GET", "/alerts", {
      query: {
        page: opts.page,
        limit: opts.limit,
        status: opts.status,
        agent_id: opts.agentId,
        source_connection_id: opts.sourceConnectionId,
        time_from: opts.timeFrom,
        time_to: opts.timeTo,
        version_id: opts.versionId,
      },
    })) as AlertListResponse;
  }

  /**
   * Get alert details by ID.
   *
   * @param alertId - Alert identifier.
   * @returns Alert details.
   */
  async getAlert(alertId: string): Promise<AlertDetailResponse> {
    return (await this.request("GET", `/alerts/${alertId}`)) as AlertDetailResponse;
  }

  /**
   * Change the status of an alert.
   *
   * @param alertId - Alert identifier.
   * @param body - Status change request.
   */
  async changeAlertStatus(alertId: string, body: ChangeStatusRequest): Promise<AlertDetailResponse> {
    return (await this.request("POST", `/alerts/${alertId}/status`, { json: body })) as AlertDetailResponse;
  }

  /**
   * Add a comment to an alert.
   *
   * @param alertId - Alert identifier.
   * @param body - Comment payload.
   */
  async addAlertComment(alertId: string, body: AddCommentRequest): Promise<AlertDetailResponse> {
    return (await this.request("POST", `/alerts/${alertId}/comments`, { json: body })) as AlertDetailResponse;
  }

  /**
   * Subscribe to an alert.
   *
   * @param alertId - Alert identifier.
   */
  async subscribeToAlert(alertId: string): Promise<AlertDetailResponse> {
    return (await this.request("POST", `/alerts/${alertId}/subscribe`)) as AlertDetailResponse;
  }

  /**
   * Unsubscribe from an alert.
   *
   * @param alertId - Alert identifier.
   */
  async unsubscribeFromAlert(alertId: string): Promise<AlertDetailResponse> {
    return (await this.request("POST", `/alerts/${alertId}/unsubscribe`)) as AlertDetailResponse;
  }

  // ─── Alert Configs ─────────────────────────────────────────────────────────

  /**
   * List alert configurations.
   *
   * @param opts - Pagination options.
   * @returns Paginated list of alert configs.
   */
  /**
   * `configs` and `total` are populated on every API version; `data` and
   * `pagination` are also present once `apiVersion` is 2026-07-27 or later.
   */
  async listAlertConfigs(opts: ListAlertConfigsOptions = {}): Promise<AlertConfigListResponse> {
    return keyedList<AlertConfigListResponse>(
      await this.request("GET", "/alerts/configs", {
        query: {
          page: opts.page,
          limit: opts.limit,
          agent_id: opts.agentId,
          source_connection_id: opts.sourceConnectionId,
          scope: opts.scope,
        },
      }),
      "configs",
      ["total"],
    );
  }

  /**
   * Create an alert configuration.
   *
   * @param body - Alert config definition.
   * @returns Created alert config.
   */
  async createAlertConfig(body: CreateAlertConfigRequest): Promise<AlertConfigResponse> {
    return (await this.request("POST", "/alerts/configs", { json: body })) as AlertConfigResponse;
  }

  /**
   * Get an alert configuration by ID.
   *
   * @param configId - Alert config identifier.
   * @returns Alert config details.
   */
  async getAlertConfig(configId: string): Promise<AlertConfigResponse> {
    return (await this.request("GET", `/alerts/configs/${configId}`)) as AlertConfigResponse;
  }

  /**
   * Update an alert configuration.
   *
   * @param configId - Alert config identifier.
   * @param body - Fields to update.
   * @returns Updated alert config.
   */
  async updateAlertConfig(configId: string, body: UpdateAlertConfigRequest): Promise<AlertConfigResponse> {
    return (await this.request("PATCH", `/alerts/configs/${configId}`, { json: body })) as AlertConfigResponse;
  }

  /**
   * Delete an alert configuration.
   *
   * @param configId - Alert config identifier.
   */
  async deleteAlertConfig(configId: string): Promise<void> {
    await this.request("DELETE", `/alerts/configs/${configId}`);
  }

  // ─── Organization Alert Preferences ────────────────────────────────────────

  /**
   * List organization alert preferences.
   *
   * @param opts - Organization filter, and whether to include default subscriptions.
   */
  async listOrganizationAlertPreferences(
    opts: ListOrganizationAlertPreferencesOptions = {},
  ): Promise<OrganizationAlertPreferenceListResponse> {
    return keyedList<OrganizationAlertPreferenceListResponse>(
      await this.request("GET", "/alerts/organization-preferences/list", {
        query: { organization_id: opts.organizationId, include_defaults: opts.includeDefaults },
      }),
      "preferences",
      ["total"],
    );
  }

  /**
   * Update an organization alert preference.
   *
   * @param organizationId - Organization identifier.
   * @param alertType - Alert type.
   * @param body - Preference update.
   */
  async updateOrganizationAlertPreference(
    organizationId: string,
    alertType: string,
    body: UpdateOrganizationAlertPreferenceRequest,
  ): Promise<OrganizationAlertPreferenceResponse> {
    return (await this.request(
      "PATCH",
      `/alerts/organization-preferences/${organizationId}/${alertType}`,
      { json: body },
    )) as OrganizationAlertPreferenceResponse;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Models & Model Alerts
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * List model alerts.
   *
   * @param opts - Pagination, an agent filter and `unreadOnly`.
   */
  async listModelAlerts(opts: ListModelAlertsOptions = {}): Promise<ModelAlertListResponse> {
    // The endpoint declares limit/offset, not page, so `page` was ignored and
    // every page after the first returned page 1.
    const limit = opts.limit ?? 50;
    const offset = opts.page && opts.page > 1 ? (opts.page - 1) * limit : undefined;
    return keyedList<ModelAlertListResponse>(
      await this.request("GET", "/models/alerts", {
        query: { offset, limit: opts.limit, agent_id: opts.agentId, unread_only: opts.unreadOnly },
      }),
      "alerts",
      ["total"],
    );
  }

  /**
   * Mark all model alerts as read.
   */
  async markAllModelAlertsRead(): Promise<void> {
    await this.request("POST", "/models/alerts/mark-all-read");
  }

  /**
   * Get unread model alert count.
   */
  async getUnreadModelAlertCount(): Promise<UnreadCountResponse> {
    return (await this.request("GET", "/models/alerts/unread-count")) as UnreadCountResponse;
  }

  /**
   * Mark a specific model alert as read.
   *
   * @param alertId - Model alert identifier.
   */
  async markModelAlertRead(alertId: string): Promise<void> {
    await this.request("PATCH", `/models/alerts/${alertId}/read`);
  }

  /**
   * Get model recommendations.
   *
   * @param modelId - Model identifier.
   * @param opts - Capabilities and limits a recommended model must have.
   */
  async getModelRecommendations(
    modelId: string,
    opts: ModelRecommendationsOptions = {},
  ): Promise<ModelRecommendationsResponse> {
    return (await this.request("GET", `/models/${modelId}/recommendations`, {
      query: {
        require_tool_use: opts.requireToolUse,
        require_structured_output: opts.requireStructuredOutput,
        require_thinking: opts.requireThinking,
        min_context_tokens: opts.minContextTokens,
        min_output_tokens: opts.minOutputTokens,
      },
    })) as ModelRecommendationsResponse;
  }

  /**
   * List all enabled LLM models grouped by provider.
   *
   * From `apiVersion` `2026-12-05` a model without tool use lists no tools.
   *
   * @param opts - Optional filters.
   */
  async listModels(
    opts: {
      provider?: string;
      supportsToolUse?: boolean;
      supportsThinking?: boolean;
      supportsInputMedia?: string;
      supportsOutputMedia?: string;
    } = {},
  ): Promise<ProviderGroupResponse[]> {
    return listItems<ProviderGroupResponse>(await this.request("GET", "/models", {
      query: {
        provider: opts.provider,
        supports_tool_use: opts.supportsToolUse,
        supports_thinking: opts.supportsThinking,
        supports_input_media: opts.supportsInputMedia,
        supports_output_media: opts.supportsOutputMedia,
      },
    }));
  }

  /**
   * Get full details for a specific model.
   *
   * @param modelId - Model identifier.
   */
  async getModel(modelId: string): Promise<PromptModelResponse> {
    return (await this.request("GET", `/models/${modelId}/details`)) as PromptModelResponse;
  }

  /**
   * List the media-generation quality tiers and the model + cost each resolves to.
   *
   * On a `prompt_call`'s `media_generation` tool — and the dedicated
   * `generate_*` steps via tier routing — the author/LLM picks a *tier*
   * (fast/balanced/thorough), never a model. This maps each
   * `(modality, tier)` to its concrete generator, raw `credits_per_unit`,
   * `unit_label`, and a human-readable scaled `price_label`.
   *
   * Global routing/pricing (the same for every account); read-only.
   */
  async getGenerationTiers(): Promise<GenerationTierListResponse> {
    return keyedList<GenerationTierListResponse>(await this.request("GET", "/models/generation-tiers"), "tiers");
  }

  /**
   * List the embedding models a source can index with, and their pricing.
   *
   * The endpoint lists the embedders under `models` by default and under `data`
   * once the caller opts in with `apiVersion` 2026-07-27 or later; `models` is
   * populated on either, with the defaults and pricing beside it.
   *
   * @param opts.supportsInputMedia - Keep only embedders that can index this
   *   input modality — a coarse kind (text, image, video, audio) or a full MIME.
   */
  async listEmbeddingModels(opts: { supportsInputMedia?: string } = {}): Promise<EmbeddingModelListResponse> {
    return keyedList<EmbeddingModelListResponse>(
      await this.request("GET", "/models/embedders", {
        query: { supports_input_media: opts.supportsInputMedia },
      }),
      "models",
    );
  }

  /**
   * List the reranker models a knowledge base can use, and their pricing.
   *
   * `models` is populated on either wire shape, as for {@link Seclai.listEmbeddingModels}.
   */
  async listRerankerModels(): Promise<RerankerModelListResponse> {
    return keyedList<RerankerModelListResponse>(await this.request("GET", "/models/rerankers"), "models");
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Model Playground Experiments
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * List model playground experiments.
   *
   * @param opts - Date range and offset paging. Only `startDate` and `endDate`
   *   together replace `days`; either one alone is ignored and the last `days`
   *   days apply (server default 30).
   */
  async listExperiments(opts: DateRangeOptions & OffsetPageOptions = {}): Promise<ExperimentListResponse> {
    return keyedList<ExperimentListResponse>(
      await this.request("GET", "/models/playground/experiments", {
        query: { days: opts.days, start_date: opts.startDate, end_date: opts.endDate, limit: opts.limit, offset: opts.offset },
      }),
      "experiments",
      ["total"],
    );
  }

  /**
   * Create a model playground experiment.
   *
   * The API answers 429 with error code `experiment_limit_reached` while 10
   * experiments (3 on a trial) are pending or running across the account and the
   * organizations it pays for.
   *
   * @param body - Experiment configuration.
   */
  async createExperiment(body: CreateExperimentInput): Promise<CreateExperimentResponse> {
    return (await this.request("POST", "/models/playground/experiments", { json: body })) as CreateExperimentResponse;
  }

  /**
   * Get a model playground experiment by ID.
   *
   * @param experimentId - Experiment identifier.
   */
  async getExperiment(experimentId: string): Promise<ExperimentDetailResponse> {
    return (await this.request("GET", `/models/playground/experiments/${experimentId}`)) as ExperimentDetailResponse;
  }

  /**
   * Cancel a running model playground experiment.
   *
   * @param experimentId - Experiment identifier.
   */
  async cancelExperiment(experimentId: string): Promise<CancelExperimentResponse> {
    return (await this.request("POST", `/models/playground/experiments/${experimentId}/cancel`)) as CancelExperimentResponse;
  }

  /**
   * Soft-delete a model playground experiment.
   *
   * Removes the experiment from list/detail views while preserving audit
   * history. Returns HTTP 204 with no body.
   *
   * @param experimentId - Experiment identifier.
   */
  async deleteExperiment(experimentId: string): Promise<void> {
    await this.request("DELETE", `/models/playground/experiments/${experimentId}`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Cloud Drives
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * List the cloud-drive providers this deployment has configured.
   *
   * @returns The providers, read from either wire shape.
   */
  async listCloudDriveProviders(): Promise<CloudDriveProviderResponse[]> {
    return listItems<CloudDriveProviderResponse>(await this.request("GET", "/cloud-drives/providers"));
  }

  /**
   * List the account's cloud-drive connections.
   *
   * @returns The connections, read from either wire shape.
   */
  async listCloudDrives(): Promise<CloudDriveResponse[]> {
    return listItems<CloudDriveResponse>(await this.request("GET", "/cloud-drives"));
  }

  /**
   * Get a cloud-drive connection.
   *
   * @param connectionId - Cloud-drive connection identifier.
   */
  async getCloudDrive(connectionId: string): Promise<CloudDriveResponse> {
    return (await this.request("GET", `/cloud-drives/${connectionId}`)) as CloudDriveResponse;
  }

  /**
   * Update a cloud-drive connection.
   *
   * @param connectionId - Cloud-drive connection identifier.
   * @param body - Fields to change — `name` and/or `folder_path`.
   * @returns The updated connection.
   */
  async updateCloudDrive(connectionId: string, body: CloudDriveUpdateRequest): Promise<CloudDriveResponse> {
    return (await this.request("PATCH", `/cloud-drives/${connectionId}`, { json: body })) as CloudDriveResponse;
  }

  /**
   * Disconnect a cloud-drive connection, keeping the connection itself.
   *
   * @param connectionId - Cloud-drive connection identifier.
   * @returns The connection in its disconnected state.
   */
  async disconnectCloudDrive(connectionId: string): Promise<CloudDriveResponse> {
    return (await this.request("POST", `/cloud-drives/${connectionId}/disconnect`)) as CloudDriveResponse;
  }

  /**
   * Delete a cloud-drive connection.
   *
   * @param connectionId - Cloud-drive connection identifier.
   */
  async deleteCloudDrive(connectionId: string): Promise<void> {
    await this.request("DELETE", `/cloud-drives/${connectionId}`);
  }

  /**
   * List the agents that use a cloud-drive connection.
   *
   * @param connectionId - Cloud-drive connection identifier.
   * @returns The agents, read from either wire shape.
   */
  async getAgentsUsingCloudDrive(connectionId: string): Promise<AgentUsingCloudDriveResponse[]> {
    return listItems<AgentUsingCloudDriveResponse>(
      await this.request("GET", `/cloud-drives/${connectionId}/agents`),
    );
  }

  /**
   * List the files a cloud-drive connection skipped, newest first.
   *
   * A skipped file fires no trigger, so this is where to look when an agent
   * did not run for a file.
   *
   * @param connectionId - Cloud-drive connection identifier.
   * @param opts.limit - Maximum number of rejections (1-200, default 50).
   * @returns The rejections with their reasons, read from either wire shape.
   */
  async listCloudDriveRejections(
    connectionId: string,
    opts: { limit?: number } = {},
  ): Promise<CloudDriveRejectionResponse[]> {
    return listItems<CloudDriveRejectionResponse>(
      await this.request("GET", `/cloud-drives/${connectionId}/rejections`, {
        query: { limit: opts.limit },
      }),
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Search
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Search across all resource types in your account.
   *
   * Accepts a free-text keyword query or a UUID. Results are ranked:
   * name-prefix > name-substring > description-substring.
   *
   * @param opts - Search options.
   * @param opts.query - Search query string (required, 1-200 chars).
   * @param opts.limit - Maximum results (1-50, default 10).
   * @param opts.entityType - Optional entity type filter (e.g. "agent", "knowledge_base").
   * @returns Search results.
   */
  async search(opts: { query: string; limit?: number; entityType?: string }): Promise<SearchResponse> {
    return (await this.request("GET", "/search", {
      query: { q: opts.query, limit: opts.limit, entity_type: opts.entityType },
    })) as SearchResponse;
  }

  /**
   * Search the Seclai documentation by content.
   *
   * `mode: "keyword"` matches page titles and summaries (fast, no AI cost);
   * `mode: "semantic"` matches page body content by meaning (uses an embedding).
   *
   * Each result carries a `doc_slug` and an optional section `anchor` for
   * building a `https://seclai.com/docs/<doc_slug>[#<anchor>]` link, a `score`
   * (not comparable across modes), and — in semantic mode — a `highlight`
   * (best matching verbatim sentence; `null` for keyword).
   *
   * Documentation is global, so results are not account-scoped.
   *
   * @param opts - Search options.
   * @param opts.query - Search query string (required, 1-200 chars).
   * @param opts.mode - Search strategy (default `"keyword"`).
   * @param opts.limit - Maximum results (1-20, default 8).
   */
  async searchDocs(opts: { query: string; mode?: "keyword" | "semantic"; limit?: number }): Promise<Record<string, unknown>> {
    return (await this.request("GET", "/docs-search", {
      query: { q: opts.query, mode: opts.mode, limit: opts.limit },
    })) as Record<string, unknown>;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Email Domains
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * List the account's vanity (`<slug>.seclai.com`) and custom
   * (`agent.mycompany.com`) agent-email domains.
   *
   * Includes each domain's verification status and the DNS records the customer
   * must publish, plus the plan capabilities (`can_add_vanity` /
   * `can_add_custom`) and whether one of each kind already exists
   * (`has_vanity` / `has_custom` — the per-kind limit is 1).
   *
   * Requires a user-bound credential; an account-only API key is refused with 403.
   */
  async listEmailDomains(): Promise<EmailDomainsListResponse> {
    return keyedList<EmailDomainsListResponse>(await this.request("GET", "/email-domains"), "domains");
  }

  /**
   * Add and provision a new agent-email domain.
   *
   * Pass `kind: "vanity"` with `value: "<slug>"`, or `kind: "custom"` with
   * `value: "agent.mycompany.com"` (optionally `delegated: true` to let Seclai
   * manage a dedicated Route53 zone). Stands up the SES identity + DNS and
   * returns the records the customer must publish. Requires an account
   * owner/admin.
   *
   * @param body - The domain to add. `delegated` defaults to `false` server-side.
   */
  async addEmailDomain(body: AddEmailDomainInput): Promise<EmailDomainResponse> {
    return (await this.request("POST", "/email-domains", { json: body })) as EmailDomainResponse;
  }

  /**
   * Remove a domain and tear down its SES identity + DNS / receipt-rule recipient.
   *
   * Returns a `cleanup_note` when the removed domain was Seclai-managed
   * (delegated), reminding you to delete the registrar NS delegation record
   * (dangling-delegation / subdomain-takeover guard). Requires an account
   * owner/admin.
   *
   * @param domainId - Domain identifier.
   */
  async removeEmailDomain(domainId: string): Promise<RemoveEmailDomainResponse> {
    return (await this.request("DELETE", `/email-domains/${domainId}`)) as RemoveEmailDomainResponse;
  }

  /**
   * Run a verification check immediately ("Check now").
   *
   * Re-polls SES + DNS for this domain instead of waiting for the background
   * verification sweep, and returns its updated status + DNS-record check
   * results. Useful right after publishing the required records. Requires an
   * account owner/admin.
   *
   * @param domainId - Domain identifier.
   */
  async verifyEmailDomain(domainId: string): Promise<EmailDomainResponse> {
    return (await this.request("POST", `/email-domains/${domainId}/verify`)) as EmailDomainResponse;
  }

  /**
   * Promote a verified domain to the account's primary domain.
   *
   * Agent email then sends FROM and receives ON this domain
   * (`<agentID>@<domain>`, `<alias>@<domain>`) instead of the shared
   * `agent.seclai.com`. The domain must be verified. Requires an account
   * owner/admin.
   *
   * @param domainId - Domain identifier.
   */
  async setPrimaryEmailDomain(domainId: string): Promise<EmailDomainResponse> {
    return (await this.request("POST", `/email-domains/${domainId}/primary`)) as EmailDomainResponse;
  }

  /**
   * Revert to the shared `agent.seclai.com` sending/inbound domain.
   *
   * Clears the account's primary domain WITHOUT removing the configured
   * domain(s) — they stay verified and can be promoted again later. Requires an
   * account owner/admin.
   */
  async useSharedEmailDomain(): Promise<void> {
    await this.request("POST", "/email-domains/use-shared-domain");
  }

  /**
   * Send a test message FROM a verified domain (`noreply@<domain>`) TO the
   * account owner's email.
   *
   * Confirms end-to-end that the domain actually sends (SES verified, DKIM/SPF
   * aligned). Never sends to any other address, so it can't be used as an open
   * relay. Requires an account owner/admin.
   *
   * @param domainId - Domain identifier.
   */
  async sendEmailDomainTestEmail(domainId: string): Promise<SendTestEmailResponse> {
    return (await this.request("POST", `/email-domains/${domainId}/test-email`)) as SendTestEmailResponse;
  }

  /**
   * Get the DMARC aggregate-report summary for a domain.
   *
   * Pass rate, disposition breakdown (`none`/`quarantine`/`reject`), and top
   * failing source IPs from the DMARC `rua` reports over the last `days`
   * (clamped by the service).
   *
   * Populated for domains whose DNS zone Seclai controls (vanity + delegated
   * custom); a self-managed custom domain keeps its own DMARC reporting and
   * returns an all-zero summary.
   *
   * @param domainId - Domain identifier.
   * @param opts - Reporting window options.
   * @param opts.days - Window length in days (default 30).
   * @param opts.topSources - Number of top failing sources to return (default 10).
   */
  async getDmarcSummary(
    domainId: string,
    opts: { days?: number; topSources?: number } = {},
  ): Promise<DmarcSummaryResponse> {
    return (await this.request("GET", `/email-domains/${domainId}/dmarc`, {
      query: { days: opts.days, top_sources: opts.topSources },
    })) as DmarcSummaryResponse;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Top-Level AI Assistant
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Submit feedback on an AI assistant interaction.
   *
   * @param body - Feedback payload (thumbs up/down, optional comment).
   * @returns Feedback response.
   */
  async submitAiFeedback(body: AiAssistantFeedbackRequest): Promise<AiAssistantFeedbackResponse> {
    return (await this.request("POST", "/ai-assistant/feedback", { json: body })) as AiAssistantFeedbackResponse;
  }

  /**
   * Generate a knowledge base configuration via AI assistant.
   *
   * @param body - Generation request.
   */
  async aiAssistantKnowledgeBase(body: AiAssistantGenerateRequest): Promise<AiAssistantGenerateResponse> {
    return (await this.request("POST", "/ai-assistant/knowledge-base", { json: body })) as AiAssistantGenerateResponse;
  }

  /**
   * Generate a source configuration via AI assistant.
   *
   * @param body - Generation request.
   */
  async aiAssistantSource(body: AiAssistantGenerateRequest): Promise<AiAssistantGenerateResponse> {
    return (await this.request("POST", "/ai-assistant/source", { json: body })) as AiAssistantGenerateResponse;
  }

  /**
   * Generate a solution via AI assistant.
   *
   * @param body - Generation request.
   */
  async aiAssistantSolution(body: AiAssistantGenerateRequest): Promise<AiAssistantGenerateResponse> {
    return (await this.request("POST", "/ai-assistant/solution", { json: body })) as AiAssistantGenerateResponse;
  }

  /**
   * Generate a memory bank configuration via AI assistant.
   *
   * @param body - Generation request.
   */
  async aiAssistantMemoryBank(body: MemoryBankAiAssistantRequest): Promise<MemoryBankAiAssistantResponse> {
    return (await this.request("POST", "/ai-assistant/memory-bank", { json: body })) as MemoryBankAiAssistantResponse;
  }

  /**
   * Get AI assistant memory bank conversation history.
   *
   * @param opts - Turns to return (server default 5) and most-recent turns to skip (default 0).
   */
  async getAiAssistantMemoryBankHistory(opts: OffsetPageOptions = {}): Promise<MemoryBankLastConversationResponse> {
    return (await this.request("GET", "/ai-assistant/memory-bank/last-conversation", {
      query: { limit: opts.limit, offset: opts.offset },
    })) as MemoryBankLastConversationResponse;
  }

  /**
   * Accept an AI assistant suggestion.
   *
   * @param conversationId - Conversation identifier.
   * @param body - Acceptance request payload.
   */
  async acceptAiAssistantPlan(conversationId: string, body: AiAssistantAcceptRequest): Promise<AiAssistantAcceptResponse> {
    return (await this.request("POST", `/ai-assistant/${conversationId}/accept`, { json: body })) as AiAssistantAcceptResponse;
  }

  /**
   * Decline an AI assistant suggestion.
   *
   * @param conversationId - Conversation identifier.
   */
  async declineAiAssistantPlan(conversationId: string): Promise<void> {
    await this.request("POST", `/ai-assistant/${conversationId}/decline`);
  }

  /**
   * Accept/mark an AI memory bank suggestion.
   *
   * @param conversationId - Conversation identifier.
   * @param body - Acceptance payload for the memory bank suggestion.
   */
  async acceptAiMemoryBankSuggestion(conversationId: string, body: MemoryBankAcceptRequest): Promise<OkResponse> {
    return (await this.request("PATCH", `/ai-assistant/memory-bank/${conversationId}`, { json: body })) as OkResponse;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Pagination Helpers
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Auto-paginate through a list endpoint.
   *
   * Yields individual items from each page, fetching the next page until the
   * response reports there is none. A fetcher that answers with a bare array has
   * no further pages, so its items are yielded once.
   *
   * @param fetchPage - A function that fetches a single page given `{ page, limit }`.
   * @param opts - Page size (default: 50).
   * @throws {@link SeclaiError} When a page carries its items under neither `data` nor `items`.
   *
   * @example
   * ```ts
   * for await (const agent of client.paginate(
   *   (opts) => client.listAgents(opts),
   * )) {
   *   console.log(agent.name);
   * }
   * ```
   */
  async *paginate<T>(
    fetchPage: (opts: { page: number; limit: number }) => Promise<PaginatedPage<T>>,
    opts?: { limit?: number },
  ): AsyncGenerator<T, void, undefined> {
    const limit = opts?.limit ?? 50;
    let page = 1;

    while (true) {
      const result = (await fetchPage({ page, limit })) as unknown;
      if (Array.isArray(result)) {
        yield* result as T[];
        return;
      }
      const body = (result ?? {}) as {
        data?: T[] | null;
        items?: T[] | null;
        pagination?: { pages?: number; total_pages?: number; has_next?: boolean } | null;
        total?: number;
        limit?: number;
      };
      const items = "data" in body ? body.data ?? [] : body.items;
      if (!Array.isArray(items)) {
        throw new SeclaiError(
          "paginate() could not find the page's items: expected an array, or an object with a `data` or `items` array.",
        );
      }
      yield* items;

      const pagination = body.pagination;
      if (items.length === 0) return;
      if (!pagination) {
        // The flat `{data, total, page, limit}` shape. Counted from the page
        // requested, so a server that ignores `page` cannot loop this forever.
        if (typeof body.total !== "number") return;
        const pageSize = typeof body.limit === "number" && body.limit > 0 ? body.limit : limit;
        if (page * pageSize >= body.total) return;
      } else if (typeof pagination.has_next === "boolean") {
        if (!pagination.has_next) return;
      } else {
        const pages = pagination.pages ?? pagination.total_pages;
        if (items.length < limit || pages === undefined || page >= pages) return;
      }
      page++;
    }
  }
}

/**
 * @module
 *
 * Developer-friendly type aliases for Seclai API request and response shapes.
 *
 * Every type is an alias over the auto-generated OpenAPI schema in `openapi.ts`,
 * giving a stable, readable name that won't change if the generated identifiers
 * are regenerated.
 */
import type { components } from "./openapi";

/**
 * `T` with the keys `K` optional. openapi-typescript marks every property that
 * declares a `default` as required, which is right for a response (the server
 * always sends it) and wrong for a request body (the server fills it in). Apply
 * this to a request type's server-defaulted keys only; the test
 * "request types leave server-defaulted fields optional" lists them from the spec.
 */
type WithServerDefaults<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

// ─── General ─────────────────────────────────────────────────────────────────

/** JSON-serializable values accepted/returned by the SDK's low-level `request()` method. */
export type JSONValue =
  | { [key: string]: JSONValue }
  | JSONValue[]
  | string
  | number
  | boolean
  | null;

/** Standard OpenAPI validation error shape (typically HTTP 422). */
export type HTTPValidationError = components["schemas"]["HTTPValidationError"];

/** Individual validation error entry within an {@link HTTPValidationError}. */
export type ValidationError = components["schemas"]["ValidationError"];

/** Pagination metadata included in list responses. */
export type PaginationResponse = components["schemas"]["PaginationResponse"];

/**
 * A list response whose endpoint is version-gated. `T` is the default shape,
 * which the client returns on every version; `data` and `pagination` are also
 * present when `apiVersion` is `2026-07-27` or later.
 */
type VersionedList<T, K extends keyof T> = T & { data?: T[K]; pagination?: PaginationResponse };

// ─── Identity ────────────────────────────────────────────────────────────────

/** The authenticated user's personal account ID and the organizations they belong to. */
export type MeResponse = components["schemas"]["MeResponse"];

/** One organization the authenticated user belongs to, within a {@link MeResponse}. */
export type OrganizationInfoResponse = components["schemas"]["OrganizationInfoResponse"];

// ─── Agents ──────────────────────────────────────────────────────────────────

/** Paginated list of agents. */
export type AgentListResponse = components["schemas"]["routers__api__agents__AgentListResponse"];

/**
 * A page of the agent gallery. Each entry's `key` goes in `agent_template` on
 * {@link CreateAgentRequest}, with `resource_bindings` for the resources it needs.
 */
export type AgentExampleListResponse = Omit<components["schemas"]["AgentExampleListResponse"], "data"> & {
  data: AgentExample[];
};

/**
 * A resource an {@link AgentExample} needs: bind it in `resource_bindings` under
 * `slot`, or let `create_missing_resources` create it when `creatable`.
 */
export interface AgentExampleResource {
  /** Slot name, the key in `resource_bindings`. */
  slot: string;
  /** Resource kind: knowledge_base, memory_bank, source_connection, mcp_client or cloud_drive_connection. */
  kind: string;
  /** Display name of the slot. */
  label: string;
  /** What the slot is used for. */
  description: string;
  /** The id that stands for this resource in `definition`. */
  placeholder: string;
  /** Whether `create_missing_resources` can create it. When false it must be bound to an existing resource. */
  creatable: boolean;
  /** For a memory_bank slot, the bank type a bound bank must have. */
  memory_bank_type: string | null;
  /** Whether the steps in `definition` name this slot. */
  named_in_definition: boolean;
  /** Whether the entry's trigger names this slot; it applies only when the agent keeps the entry's trigger type. */
  named_in_trigger: boolean;
  /** Slots whose creation uses this one. */
  named_in_create_of: string[];
}

/**
 * One agent gallery entry from {@link Seclai.listAgentExamples}. Pass `key` as
 * `agent_template` on {@link CreateAgentRequest}.
 *
 * Typed by hand: the spec declares the list's items without a schema.
 */
export interface AgentExample {
  /** Pass as `agent_template` when creating an agent. */
  key: string;
  title: string;
  summary: string;
  use_cases: string[];
  tags: string[];
  /** Other `agent_template` values that create this entry. */
  aliases: string[];
  /** A request to the AI assistant that describes this agent. */
  prompt: string;
  /** The trigger type the entry is built for. */
  trigger_type: string;
  /** The date the entry was added to the gallery, `YYYY-MM-DD`. */
  created_at: string;
  /** The template_input trigger's input, when the entry sets one. */
  trigger_input: string | null;
  /** The template_input trigger's schedules, applied on create when the trigger type is the entry's own. */
  schedules: Record<string, unknown>[];
  /** The trigger's declared attachment slots. Empty when the entry declares none. */
  accepted_attachments: Record<string, unknown>[];
  resources: AgentExampleResource[];
  /** The agent definition, naming each resource by its placeholder. */
  definition: Record<string, unknown>;
}

/** Full agent configuration including definition and metadata. */
export type AgentDefinitionResponse = components["schemas"]["AgentDefinitionResponse"];

/** Portable JSON snapshot of an agent definition. */
export type AgentExportResponse = components["schemas"]["AgentExportResponse"];

/** Summary of an agent (returned on create/update). */
export type AgentSummaryResponse = components["schemas"]["AgentSummaryResponse"];

/**
 * Request body for creating an agent.
 *
 * `accepted_attachments` takes {@link AcceptedAttachmentSlotInput}, so a slot's
 * server-defaulted `min` can be omitted.
 */
export type CreateAgentRequest = Omit<
  WithServerDefaults<components["schemas"]["routers__api__agents__CreateAgentRequest"], "create_missing_resources">,
  "accepted_attachments"
> & {
  accepted_attachments?: AcceptedAttachmentSlotInput[] | null;
};

/**
 * Request body for updating an agent. Every field is optional.
 *
 * To remove a run or credit limit, send its `set_max_*` flag as `true` and omit
 * the matching `max_*` field. The `set_*` flags and `apply_import_run_limits`
 * default to `false` on the server; the generated schema marks them required
 * only because they declare a default.
 *
 * `auto_promote` (server default `true`) and `expected_change_id` apply to what a
 * version holds: the workflow in `agent_definition` and the `prompt_model_auto_*`
 * settings. `auto_promote: false` saves those without making them live, and needs
 * an `expected_change_id`. The other fields take effect at once either way.
 */
export type UpdateAgentRequest = Omit<
  Partial<components["schemas"]["routers__api__agents__UpdateAgentRequest"]>,
  "max_retries" | "retry_on_failure"
> & {
  /** @deprecated Has no effect: the API accepts it and ignores it. Evaluations never retry a step. */
  max_retries?: number | null;
  /** @deprecated Has no effect: the API accepts it and ignores it. Evaluations never retry a step. */
  retry_on_failure?: boolean | null;
};

/**
 * Request body for updating an agent definition (steps, model, etc.).
 *
 * `expected_change_id` is the `latest_change_id` that
 * {@link Seclai.getAgentDefinition} returned. `auto_promote` defaults to `true`
 * on the server: `false` saves the version without making it live.
 *
 * `accepted_attachments` takes {@link AcceptedAttachmentSlotInput}, so a slot's
 * server-defaulted `min` can be omitted.
 */
export type UpdateAgentDefinitionRequest = Omit<
  WithServerDefaults<components["schemas"]["UpdateAgentDefinitionRequest"], "auto_promote">,
  "accepted_attachments"
> & { accepted_attachments?: AcceptedAttachmentSlotInput[] | null };

/**
 * One input attachment a trigger accepts: a named slot that a run's files are
 * assigned to before any step runs. Steps reference it as
 * `{{agent.attachments.<name>}}`.
 */
export type AcceptedAttachmentSlot = components["schemas"]["AcceptedAttachmentSlot"];

/**
 * An {@link AcceptedAttachmentSlot} as written: `min` has a server-side
 * default of `0` and can be omitted — the generated type marks
 * it required only because the schema declares a default.
 */
export type AcceptedAttachmentSlotInput = Omit<AcceptedAttachmentSlot, "min"> & { min?: number };

/**
 * Request body for {@link Seclai.setAcceptedAttachments}: the full list of
 * accepted attachments, with each slot's server-defaulted `min` optional.
 * `auto_promote: false` needs an `expected_change_id`.
 */
export type SetAcceptedAttachmentsInput = Omit<
  WithServerDefaults<components["schemas"]["SetAcceptedAttachmentsRequest"], "auto_promote">,
  "accepted_attachments"
> & { accepted_attachments: AcceptedAttachmentSlotInput[] | null };

/**
 * Request body for declaring the input attachments a trigger accepts. The same
 * type as {@link SetAcceptedAttachmentsInput}, so a slot's `min` can be omitted.
 */
export type SetAcceptedAttachmentsRequest = SetAcceptedAttachmentsInput;

/** The input attachments a trigger now accepts. */
export type AcceptedAttachmentsResponse = components["schemas"]["AcceptedAttachmentsResponse"];

/** Request body for previewing an agent_definition import (dry-run validation). */
export type AgentImportPreviewRequest = components["schemas"]["routers__api__agents__AgentImportPreviewRequest"];

/** Response body summarising a successfully validated agent_definition import payload. */
export type AgentImportPreviewResponse = components["schemas"]["routers__api__agents__AgentImportPreviewResponse"];

/**
 * 422 response body for invalid `agent_definition` payloads on create/update/preview-import.
 * Errors carry 1-indexed line/column references into the canonical `source` echo.
 */
export type AgentDefinitionImportErrorResponse = components["schemas"]["AgentDefinitionImportErrorResponse"];

/** Single validation error within an {@link AgentDefinitionImportErrorResponse} (with source position). */
export type ImportFieldErrorModel = components["schemas"]["ImportFieldErrorModel"];

/** One item dropped or substituted during an agent import (emitted in `import_warnings`). */
export type ImportSkipResponse = components["schemas"]["ImportSkipResponse"];

/** Reference to a governance policy (id and optional display name). */
export type GovernancePolicyRefResponse = components["schemas"]["routers__api__agents__GovernancePolicyRefResponse"];

/** A live agent that calls another agent via a `call_agent` step (blocks disabling the callee). */
export type AgentCallerApiResponse = components["schemas"]["AgentCallerApiResponse"];

// ─── Agent Versions ──────────────────────────────────────────────────────────

/** One saved version of an agent. Pass its `id`, or one of its `tags`, as `version_id` to run it. */
export type AgentVersionResponse = components["schemas"]["AgentVersionResponse"];

/** How an agent's live version went live. */
export type AgentVersionPromotionResponse = components["schemas"]["AgentVersionPromotionResponse"];

/** A page of an agent's versions, newest first, with how the live one went live. */
export type AgentVersionListResponse = components["schemas"]["AgentVersionListResponse"];

/** One move of an agent's live version (`tag` is `null`) or of a version tag. */
export type AgentVersionLedgerEntryResponse = components["schemas"]["AgentVersionLedgerEntryResponse"];

/** A page of the moves of an agent's live version and version tags, newest first. */
export type AgentVersionLedgerResponse = components["schemas"]["AgentVersionLedgerResponse"];

/** The live and latest versions after a promotion, with `warnings` for what the live one leaves broken. */
export type AgentVersionPromoteResponse = components["schemas"]["AgentVersionPromoteResponse"];

/** Where a version tag is now and where it was before. */
export type AgentVersionTagResponse = components["schemas"]["AgentVersionTagResponse"];

/** A version tag name used on one of the account's agents. */
export type VersionTagNameResponse = components["schemas"]["VersionTagNameResponse"];

/** A page of the account's version tag names. */
export type VersionTagNameListResponse = components["schemas"]["VersionTagNameListResponse"];

/** The trigger, metadata, attachment, Slack and model-upgrade settings an agent version runs with. */
export type RunSettingsResponse = components["schemas"]["RunSettingsResponse"];

// ─── Agent Email Triggers ────────────────────────────────────────────────────

/**
 * Request body for configuring an `EMAIL_RECEIVED` trigger.
 *
 * An omitted field is left unchanged; passing `null` (or `""` for `alias`) clears it.
 */
export type SetEmailTriggerConfigRequest = components["schemas"]["routers__api__agents__SetEmailTriggerConfigRequest"];

/** An `EMAIL_RECEIVED` trigger's resolved email address(es) and inbound-handling config. */
export type EmailTriggerConfigResponse = components["schemas"]["EmailTriggerConfigResponse"];

// ─── Agent Slack Triggers ────────────────────────────────────────────────────

/**
 * Request body for configuring a `SLACK_COMMAND` trigger.
 *
 * Every field is optional, and an omitted field is left unchanged. `alias` is
 * the name people type after `/seclai` to run the agent.
 *
 * `auto_promote` and `expected_change_id` apply to what a version holds: `form`,
 * `visibility`, `include_invoker_email` and `notify_failure_after_answer`.
 * `auto_promote: false` saves those without making them live, and needs an
 * `expected_change_id`. The other fields take effect at once either way.
 */
export type SetSlackTriggerConfigRequest = WithServerDefaults<components["schemas"]["SetSlackTriggerConfigApiRequest"], "auto_promote"> & {
  /**
   * @deprecated The API ignores `input`; use `alias` to choose the name people
   * type after `/seclai`. A run's input is the text after `/seclai <alias>`, or
   * the message the shortcut was used on.
   */
  input?: string | null;
};

/** A `SLACK_COMMAND` trigger's Slack connection, form, channels and conversation settings. */
export type SlackTriggerConfigResponse = components["schemas"]["SlackTriggerConfigApiResponse"];

// ─── Agent Trigger Metadata Keys ─────────────────────────────────────────────

/** Who writes a run metadata key: `system`, `source` (both written by the platform) or `custom`. */
export type MetadataOrigin = components["schemas"]["MetadataOrigin"];

/**
 * One run metadata key a trigger declares, which steps reference as
 * `{{metadata.<key>}}`.
 */
export type MetadataKeyDeclaration = components["schemas"]["MetadataKeyDeclaration"];

/**
 * A {@link MetadataKeyDeclaration} as sent to {@link Seclai.setMetadataKeys}:
 * `required` defaults to `false` and can be omitted — the generated type marks
 * it required only because the schema declares a default.
 */
export type MetadataKeyDeclarationInput = WithServerDefaults<MetadataKeyDeclaration, "required">;

/**
 * Request body for {@link Seclai.setMetadataKeys}: the whole declaration, which
 * replaces the trigger's current one. `auto_promote: false` needs an
 * `expected_change_id`.
 */
export type SetMetadataKeysRequest = Omit<
  WithServerDefaults<components["schemas"]["SetMetadataKeysRequest"], "auto_promote">,
  "metadata_keys"
> & {
  metadata_keys: MetadataKeyDeclarationInput[];
};

/** A system or source metadata key a trigger's type can declare. */
export type DeclarableMetadataKey = components["schemas"]["DeclarableMetadataKey"];

/** The run metadata keys a trigger declares, and the ones its type could declare. */
export type MetadataKeysResponse = components["schemas"]["MetadataKeysResponse"];

/** Where a Slack trigger runs within its scope: `everywhere` or `channel_opt_in`. */
export type SlackTriggerActivation = components["schemas"]["SlackTriggerActivation"];

/** Which channels a Slack trigger covers: `selected_channels` or `bot_channels`. */
export type SlackTriggerScope = components["schemas"]["SlackTriggerScope"];

/** Who sees a Slack trigger's reply: `channel` or `private`. */
export type SlackReplyVisibility = components["schemas"]["SlackReplyVisibility"];

// ─── Agent Email Governance ──────────────────────────────────────────────────

/** A recipient's opt-out from an account's agent emails (one agent, or account-wide). */
export type AgentEmailOptOutResponse = components["schemas"]["AgentEmailOptOutResponse"];

/** A page of agent-email opt-outs plus the total count. */
export type AgentEmailOptOutListResponse = VersionedList<components["schemas"]["AgentEmailOptOutListResponse"], "items">;

/** Request body for blocking an inbound email sender or domain. */
export type BlockEmailSenderRequest = WithServerDefaults<components["schemas"]["BlockEmailSenderRequest"], "match_type">;

/** A single blocked inbound email sender. */
export type BlockedEmailSenderResponse = components["schemas"]["BlockedEmailSenderResponse"];

/** A page of blocked senders plus the account's governance auto-block mode. */
export type BlockedEmailSenderListResponse = VersionedList<components["schemas"]["BlockedEmailSenderListResponse"], "items">;

/** Request body for setting the governance auto-block mode. */
export type SetAutoBlockModeRequest = components["schemas"]["SetAutoBlockModeRequest"];

/** An inbound email that was discarded before running an agent. */
export type InboundEmailRejectionResponse = components["schemas"]["InboundEmailRejectionResponse"];

/** Mail an email content source refused: who sent it and why, never its subject or body. */
export type EmailSourceRejectionResponse = components["schemas"]["EmailSourceRejectionResponse"];

/** A page of an email source's refused mail, under `data` with `pagination`. */
export type EmailSourceRejectionListResponse = components["schemas"]["EmailSourceRejectionListResponse"];

/** Account-wide inbound-email overload state (breaker paused + queued backlog size). */
export type InboundEmailStatusResponse = components["schemas"]["InboundEmailStatusResponse"];

/** Number of queued inbound-email runs cancelled. */
export type CancelQueuedRunsResponse = components["schemas"]["CancelQueuedRunsResponse"];

/** Result of manually lifting the inbound-email pause. */
export type ResumeInboundResponse = components["schemas"]["ResumeInboundResponse"];

// ─── Agent Runs ──────────────────────────────────────────────────────────────

/** Request body for starting an agent run. */
export type AgentRunRequest = WithServerDefaults<components["schemas"]["AgentRunRequest"], "priority">;

/**
 * Request body for starting an agent run in streaming mode (SSE).
 * `include_reasoning` and `include_commentary` default to `false`.
 */
export type AgentRunStreamRequest = WithServerDefaults<components["schemas"]["AgentRunStreamRequest"], "include_reasoning" | "include_commentary">;

/** Response body describing an agent run. */
export type AgentRunResponse = components["schemas"]["AgentRunResponse"];

/** Paginated list of agent runs. */
export type AgentRunListResponse = components["schemas"]["routers__api__agents__AgentRunListResponse"];

/** Details of a single step within an agent run. */
export type AgentRunStepResponse = components["schemas"]["AgentRunStepResponse"];

/** Details of a single attempt within an agent run step. */
export type AgentRunAttemptResponse = components["schemas"]["AgentRunAttemptResponse"];

/** A file a run or step produced or received (within `attachments`). */
export type AgentRunFileResponse = components["schemas"]["AgentRunFileResponse"];

/** A single LLM tool call made during a `prompt_call` step (within {@link AgentRunStepResponse}'s `tool_calls`). */
export type AgentRunToolCallResponse = components["schemas"]["AgentRunToolCallResponse"];

/** Search request for agent runs (traces). */
export type AgentTraceSearchRequest = WithServerDefaults<components["schemas"]["routers__api__agents__AgentTraceSearchRequest"], "top_n">;

/** Search response containing matching agent runs. */
export type AgentTraceSearchResponse = components["schemas"]["AgentTraceSearchResponse"];

/** Individual match within an agent trace search. */
export type AgentTraceMatchResponse = components["schemas"]["AgentTraceMatchResponse"];

// ─── Agent Input Uploads ─────────────────────────────────────────────────────

/** Response from uploading a file input for an agent run. */
export type UploadAgentInputApiResponse = components["schemas"]["UploadAgentInputApiResponse"];

/**
 * Static attachment-reference contract for an agent — what files (if any) its
 * templates expect on a run, so uploads can be staged before calling `runAgent`.
 */
export type AgentAttachmentRefsApiResponse = components["schemas"]["AgentAttachmentRefsApiResponse"];

/** Per-source attachment-reference summary (exact names, indexes, glob patterns) within an {@link AgentAttachmentRefsApiResponse}. */
export type AttachmentRefsSourceApiSummary = components["schemas"]["AttachmentRefsSourceApiSummary"];

// ─── Agent Steps AI Assistant ────────────────────────────────────────────────

/** Request body for generating agent workflow steps via AI. */
export type GenerateAgentStepsRequest = WithServerDefaults<components["schemas"]["GenerateAgentStepsRequest"], "mode">;

/** Response containing AI-generated agent workflow steps. */
export type GenerateAgentStepsResponse = components["schemas"]["GenerateAgentStepsResponse"];

/** Request body for generating a single step config via AI. */
export type GenerateStepConfigRequest = components["schemas"]["GenerateStepConfigRequest"];

/** Response containing an AI-generated step config. */
export type GenerateStepConfigResponse = components["schemas"]["GenerateStepConfigResponse"];

/** Example prompt entry used in step config generation. */
export type ExamplePrompt = components["schemas"]["ExamplePrompt"];

/** Request body for marking an AI suggestion as accepted/rejected. */
export type MarkAiSuggestionRequest = components["schemas"]["MarkAiSuggestionRequest"];

/** AI conversation history for an agent. */
export type AiConversationHistoryResponse = components["schemas"]["AiConversationHistoryResponse"];

/** Individual turn in an AI conversation. */
export type AiConversationTurnResponse = components["schemas"]["AiConversationTurnResponse"];

// ─── Agent Evaluations ───────────────────────────────────────────────────────

/** Evaluation tier: fast, balanced, or thorough. */
export type AgentEvaluationTier = components["schemas"]["AgentEvaluationTier"];

/** Evaluation criteria configuration for an agent. */
export type EvaluationCriteriaResponse = components["schemas"]["EvaluationCriteriaResponse"];

/** A page of alerts. Always the canonical `{data, pagination}` envelope. */
export type AlertListResponse = components["schemas"]["routers__api__alerts__AlertListResponse"];

/** A single alert. */
export type AlertResponse = components["schemas"]["routers__api__alerts__AlertResponse"];

/** A single alert configuration. */
export type AlertConfigResponse = components["schemas"]["AlertConfigResponse"];

/**
 * A page of alert configurations.
 *
 * `configs` and `total` are populated on every API version; `data` and
 * `pagination` are also present once `apiVersion` is `2026-07-27` or later.
 */
export type AlertConfigListResponse = {
  configs?: AlertConfigResponse[];
  data?: AlertConfigResponse[];
  pagination?: PaginationResponse;
  total?: number;
};

/** A single model lifecycle alert. */
export type ModelAlertResponse = components["schemas"]["routers__api__model_lifecycle__ModelAlertResponse"];

/**
 * A page of model lifecycle alerts.
 *
 * `alerts` and `total` are populated on every API version; `data` and
 * `pagination` are also present once `apiVersion` is `2026-07-27` or later.
 */
export type ModelAlertListResponse = {
  alerts?: ModelAlertResponse[];
  data?: ModelAlertResponse[];
  pagination?: PaginationResponse;
  total?: number;
};

/** A single alert with its comments, subscribers and history. */
export type AlertDetailResponse = components["schemas"]["routers__api__alerts__AlertDetailResponse"];

/** A comment on an alert. */
export type AlertCommentResponse = components["schemas"]["routers__api__alerts__AlertCommentResponse"];

/** A subscriber to an alert. */
export type AlertSubscriberResponse = components["schemas"]["routers__api__alerts__AlertSubscriberResponse"];

/** A count of unread items. */
export type UnreadCountResponse = components["schemas"]["UnreadCountResponse"];

/** Successor recommendations for a model. */
export type ModelRecommendationsResponse = components["schemas"]["routers__api__model_lifecycle__ModelRecommendationsResponse"];

/** A single successor recommendation. */
export type ModelRecommendationResponse = components["schemas"]["routers__api__model_lifecycle__ModelRecommendationResponse"];

/** A page of model playground experiments. */
export type ExperimentListResponse = VersionedList<components["schemas"]["ExperimentListResponse"], "experiments">;

/** A model playground experiment in a listing. */
export type ExperimentSummaryResponse = components["schemas"]["ExperimentSummaryResponse"];

/** A model playground experiment with its results. */
export type ExperimentDetailResponse = components["schemas"]["ExperimentDetailResponse"];

/** Acknowledgement of a created experiment. */
export type CreateExperimentResponse = components["schemas"]["CreateExperimentResponse"];

/** Acknowledgement of a cancelled experiment. */
export type CancelExperimentResponse = components["schemas"]["CancelExperimentResponse"];

/** A ranked set of search results. Deliberately not paginated. */
export type SearchResponse = components["schemas"]["routers__api__search__SearchResponse"];

/** A single search hit. */
export type SearchResultResponse = components["schemas"]["routers__api__search__SearchResultResponse"];

/** A simple acknowledgement. */
export type OkResponse = components["schemas"]["OkResponse"];

/** The API version a request resolved to, and the versions available. */
export type ApiVersionResponse = components["schemas"]["ApiVersionResponse"];

/**
 * A page of evaluation criteria.
 *
 * Not a generated type: the endpoint returns a bare array by default, and only
 * emits the canonical `{data, pagination}` envelope once the caller opts in with
 * `apiVersion: "2026-07-27"` or later. `pagination` is therefore absent unless
 * opted in.
 */
export type EvaluationCriteriaListResponse = {
  data: EvaluationCriteriaResponse[];
  pagination?: PaginationResponse;
};

/** Request body for creating evaluation criteria. */
export type CreateEvaluationCriteriaRequest = WithServerDefaults<components["schemas"]["CreateEvaluationCriteriaRequest"], "enabled" | "pass_threshold">;

/** Request body for updating evaluation criteria. */
export type UpdateEvaluationCriteriaRequest = components["schemas"]["UpdateEvaluationCriteriaRequest"];

/** Individual evaluation result. */
export type EvaluationResultResponse = components["schemas"]["EvaluationResultResponse"];

/** Paginated list of evaluation results. */
export type EvaluationResultListResponse = VersionedList<components["schemas"]["EvaluationResultListResponse"], "data">;

/** Request body for creating a manual evaluation result. */
export type CreateEvaluationResultRequest = Omit<
  WithServerDefaults<components["schemas"]["CreateEvaluationResultRequest"], "flagged">,
  "retry_count" | "retry_triggered"
> & {
  /** @deprecated Has no effect on any count. */
  retry_count?: number;
  /**
   * @deprecated Retired: evaluations never retry a step. `true` returns HTTP 400
   * from `Seclai-Version` `2026-11-04`.
   */
  retry_triggered?: boolean;
};

/** Summary of evaluation results for a criteria. */
export type EvaluationResultSummaryResponse = components["schemas"]["EvaluationResultSummaryResponse"];

/** Evaluation result with its associated criteria. */
export type EvaluationResultWithCriteriaResponse = components["schemas"]["EvaluationResultWithCriteriaResponse"];

/** Paginated list of evaluation results with criteria. */
/**
 * A page of evaluation results with criteria context.
 *
 * Not a generated type: two endpoints share this shape and populate different
 * halves of it.
 *
 * - `GET /agents/{id}/evaluation-results` is always paginated and fills `total`,
 *   `page` and `limit`.
 * - `GET /agents/{id}/runs/{runId}/evaluation-results` is version-gated: a bare
 *   array by default, and the canonical `{data, pagination}` envelope once
 *   `apiVersion` is `2026-07-27` or later. The client then fills `total`,
 *   `page` and `limit` from `pagination`; on the bare array they are absent.
 */
export type EvaluationResultWithCriteriaListResponse = Omit<
  components["schemas"]["EvaluationResultWithCriteriaListResponse"],
  "total" | "page" | "limit"
> & {
  pagination?: PaginationResponse;
  total?: number;
  page?: number;
  limit?: number;
};

/** Summary of an evaluation run. */
export type EvaluationRunSummaryResponse = components["schemas"]["EvaluationRunSummaryResponse"];

/** Paginated list of evaluation run summaries. */
export type EvaluationRunSummaryListResponse = VersionedList<components["schemas"]["EvaluationRunSummaryListResponse"], "data">;

/** Status of an evaluation: pending, passed, failed, skipped, or error. */
export type EvaluationStatus = components["schemas"]["EvaluationStatus"];

/** Summary of non-manual (automated) evaluation results. */
export type NonManualEvaluationSummaryResponse = components["schemas"]["schemas__v1__agent_evaluations__NonManualEvaluationSummaryResponse"];

/** Per-mode stats within a non-manual evaluation summary. */
export type NonManualEvaluationModeStatResponse = components["schemas"]["schemas__v1__agent_evaluations__NonManualEvaluationModeStatResponse"];

/** Request for testing a draft evaluation. */
export type TestDraftEvaluationRequest = WithServerDefaults<components["schemas"]["TestDraftEvaluationRequest"], "pass_threshold">;

/**
 * Response from testing a draft evaluation. When `status` is `error` (no
 * verdict), `score` and `passed` are `null` with `apiVersion` `2026-10-21` or
 * later, and 0.5 and `false` below it; the spec documents only the latter.
 */
export type TestDraftEvaluationResponse = Omit<
  components["schemas"]["TestDraftEvaluationResponse"],
  "status" | "score" | "passed"
> &
  (
    | { status: Exclude<EvaluationStatus, "error">; score: number; passed: boolean }
    | { status: "error"; score: number | null; passed: boolean | null }
  );

/** Paginated list of runs compatible with a specific evaluation criteria. */
export type CompatibleRunListResponse = VersionedList<components["schemas"]["CompatibleRunListResponse"], "data">;

/** Individual compatible run. */
export type CompatibleRunResponse = components["schemas"]["CompatibleRunResponse"];

// ─── Knowledge Bases ─────────────────────────────────────────────────────────

/** Paginated list of knowledge bases. */
export type KnowledgeBaseListResponse = VersionedList<components["schemas"]["KnowledgeBaseListResponseModel"], "knowledge_bases">;

/** Full knowledge base configuration and metadata. */
export type KnowledgeBaseResponse = components["schemas"]["KnowledgeBaseResponseModel"];

/** Request body for creating a knowledge base. */
export type CreateKnowledgeBaseBody = components["schemas"]["CreateKnowledgeBaseBody"];

/** Request body for updating a knowledge base. */
export type UpdateKnowledgeBaseBody = components["schemas"]["UpdateKnowledgeBaseBody"];

/** Item-metadata keys seen in a knowledge base's content, per time window. */
export type KnowledgeBaseMetadataKeyStatsResponse = components["schemas"]["KnowledgeBaseMetadataKeyStatsResponse"];

/** The item-metadata keys seen in one window (`all_time`, `last_30_days` or `last_7_days`). */
export type MetadataKeyWindowResponse = components["schemas"]["MetadataKeyWindowResponse"];

/** One item-metadata key: how many items carry it, how many values it takes, and its top values. */
export type MetadataKeyCountResponse = components["schemas"]["MetadataKeyCountResponse"];

/** One value of an item-metadata key and how many items carry it. */
export type MetadataValueCountResponse = components["schemas"]["MetadataValueCountResponse"];

// ─── Memory Banks ────────────────────────────────────────────────────────────

/** Paginated list of memory banks. */
export type MemoryBankListResponse = VersionedList<components["schemas"]["MemoryBankListResponseModel"], "memory_banks">;

/** Full memory bank configuration and metadata. */
export type MemoryBankResponse = components["schemas"]["MemoryBankResponseModel"];

/** Request body for creating a memory bank. */
export type CreateMemoryBankBody = WithServerDefaults<components["schemas"]["CreateMemoryBankBody"], "mode" | "strip_quoted_reply_chains" | "type">;

/** Request body for updating a memory bank. */
export type UpdateMemoryBankBody = components["schemas"]["UpdateMemoryBankBody"];

/** Memory bank AI assistant request. */
export type MemoryBankAiAssistantRequest = components["schemas"]["routers__api__memory_banks__MemoryBankAiAssistantRequest"];

/** Memory bank AI assistant response. */
export type MemoryBankAiAssistantResponse = components["schemas"]["MemoryBankAiAssistantResponse"];

/** Memory bank AI accept request. */
export type MemoryBankAcceptRequest = components["schemas"]["routers__api__memory_banks__MemoryBankAcceptRequest"];

/** Memory bank configuration generated by AI. */
export type MemoryBankConfigResponse = components["schemas"]["MemoryBankConfigResponse"];

/** Last conversation for a memory bank AI assistant. */
export type MemoryBankLastConversationResponse = components["schemas"]["routers__api__memory_banks__MemoryBankLastConversationResponse"];

/** Individual turn in a memory bank AI conversation. */
export type MemoryBankConversationTurnResponse = components["schemas"]["routers__api__memory_banks__MemoryBankConversationTurnResponse"];

/** Compaction test request for memory banks. */
export type TestCompactionRequest = WithServerDefaults<components["schemas"]["TestCompactionRequest"], "entry_count">;

/** Compaction test response. */
export type CompactionTestResponse = components["schemas"]["CompactionTestResponseModel"];

/** Standalone compaction test request. */
export type StandaloneTestCompactionRequest = WithServerDefaults<components["schemas"]["StandaloneTestCompactionRequest"], "bank_type" | "entry_count">;

/** Compaction evaluation model result. */
export type CompactionEvaluationModel = components["schemas"]["CompactionEvaluationModel"];

// ─── Sources ─────────────────────────────────────────────────────────────────

/** Paginated list of sources. */
export type SourceListResponse = components["schemas"]["routers__api__sources__SourceListResponse"];

/** Full source response with metadata, sync status, and configuration. */
export type SourceResponse = components["schemas"]["SourceResponse"];

/** Detailed source connection model. */
export type SourceConnectionResponse = components["schemas"]["SourceConnectionResponseModel"];

/** Request body for creating a source. */
export type CreateSourceBody = components["schemas"]["CreateSourceBody"];

/** Request body for updating a source. */
export type UpdateSourceBody = components["schemas"]["UpdateSourceBody"];

/** What a source does when it reaches `max_credits_per_period`: `stop` or `delete`. */
export type SpendCapAction = components["schemas"]["SpendCapAction"];

/**
 * Which entries a `delete` spend cap removes first: `oldest_added`,
 * `oldest_published` or `largest_first`.
 */
export type SpendCapDeleteOrder = components["schemas"]["SpendCapDeleteOrder"];

/** Upload response for file uploads to a source. */
export type FileUploadResponse = components["schemas"]["routers__api__sources__FileUploadResponse"];

/** Request body for uploading inline text to a source. */
export type InlineTextUploadRequest = WithServerDefaults<components["schemas"]["InlineTextUploadRequest"], "content_type">;

/** Request body for replacing content with inline text. */
export type InlineTextReplaceRequest = WithServerDefaults<components["schemas"]["InlineTextReplaceRequest"], "content_type">;

/** One content item's indexing status within a source. */
export type SourceContentStatusResponse = components["schemas"]["SourceContentStatusResponse"];

/** Paginated list of a source's content items and their indexing status. */
export type SourceContentStatusListResponse = components["schemas"]["SourceContentStatusListResponse"];

/** Filters for {@link Seclai.listSourceContents}. */
export interface ListSourceContentsOptions extends SortableListOptions {
  /** Keep only one status: pending, fetching, transcribing, scanning, indexing, completed or failed. */
  status?: string;
  /**
   * Keep only these items — the `content_version_id` values the upload methods
   * return. Keep it to about 100: the ids travel in the query string, and a URL
   * over 8,192 bytes is rejected with a 414. The API itself accepts at most 500.
   */
  contentVersionIds?: string[];
}

// ─── Cloud Drives ────────────────────────────────────────────────────────────

/** A cloud-drive provider this deployment has configured. */
export type CloudDriveProviderResponse = components["schemas"]["CloudDriveProviderResponseModel"];

/** An OAuth scope a {@link CloudDriveProviderResponse} can request. */
export type CloudDriveScopeResponse = components["schemas"]["CloudDriveScopeResponseModel"];

/** An access level a {@link CloudDriveProviderResponse} offers. */
export type CloudDriveAccessLevelResponse = components["schemas"]["CloudDriveAccessLevelResponseModel"];

/** A cloud-drive connection. */
export type CloudDriveResponse = components["schemas"]["CloudDriveResponseModel"];

/** Request body for updating a cloud-drive connection. */
export type CloudDriveUpdateRequest = components["schemas"]["CloudDriveUpdateRequest"];

/** An agent that uses a cloud-drive connection. */
export type AgentUsingCloudDriveResponse = components["schemas"]["AgentUsingCloudDriveResponseModel"];

/** A file a cloud-drive connection skipped, and why. */
export type CloudDriveRejectionResponse = components["schemas"]["CloudDriveRejectionResponseModel"];

// ─── Source Exports ──────────────────────────────────────────────────────────

/** Paginated list of source exports. */
export type ExportListResponse = components["schemas"]["ExportListResponse"];

/** Response for a single source export. */
export type ExportResponse = components["schemas"]["routers__api__source_exports__ExportResponse"];

/** Request body for creating a source export. */
export type CreateExportRequest = components["schemas"]["routers__api__source_exports__CreateExportRequest"];

/** Request body for estimating a source export. */
export type EstimateExportRequest = components["schemas"]["routers__api__source_exports__EstimateExportRequest"];

/** Response for a source export estimate. */
export type EstimateExportResponse = components["schemas"]["routers__api__source_exports__EstimateExportResponse"];

/** Supported export formats. */
export type ExportFormat = components["schemas"]["ExportFormat"];

// ─── Source Embedding Migrations ─────────────────────────────────────────────

/** Response for a source embedding migration. */
export type SourceEmbeddingMigrationResponse = components["schemas"]["SourceEmbeddingMigrationResponse"];

/** Request body for starting a source embedding migration. */
export type StartSourceEmbeddingMigrationRequest = components["schemas"]["StartSourceEmbeddingMigrationRequest"];

// ─── Content ─────────────────────────────────────────────────────────────────

/** Content detail response for a specific content version. */
export type ContentDetailResponse = components["schemas"]["routers__api__contents__ContentDetailResponse"];

/** Paginated list of content embeddings. */
export type ContentEmbeddingsListResponse = components["schemas"]["routers__api__contents__ContentEmbeddingsListResponse"];

/** Individual content embedding. */
export type ContentEmbeddingResponse = components["schemas"]["ContentEmbeddingResponse"];

/** A file attached to a content item, with whether it is indexed and, if indexing failed, why. */
export type ContentAttachmentResponse = components["schemas"]["ContentAttachmentResponse"];

/** A page of a content item's attachments, under `data` with `pagination`. */
export type ContentAttachmentsListResponse = components["schemas"]["routers__api__contents__ContentAttachmentsListResponse"];

/** One content attachment with its indexing status, metadata and a range of the text it is indexed by. */
export type ContentAttachmentDetailResponse = components["schemas"]["routers__api__contents__ContentAttachmentDetailResponse"];

/** A file on an email that was not attached to the content item, with the reason. */
export type SkippedAttachmentResponse = components["schemas"]["SkippedAttachmentResponse"];

/** Why an email's file was not attached: `displayed_in_body`, `over_cap`, `no_filename` or `undecodable`. */
export type SkippedAttachmentReason = components["schemas"]["SkippedAttachmentReason"];

/** Upload response for content replacement uploads. */
export type ContentFileUploadResponse = components["schemas"]["routers__api__contents__FileUploadResponse"];

// ─── Solutions ───────────────────────────────────────────────────────────────

/** Paginated list of solutions. */
export type SolutionListResponse = components["schemas"]["routers__api__solutions__SolutionListResponse"];

/** Full solution configuration and metadata. */
export type SolutionResponse = components["schemas"]["routers__api__solutions__SolutionResponse"];

/** Summary of a solution. */
export type SolutionSummaryResponse = components["schemas"]["SolutionSummaryResponse"];

/** Request body for creating a solution. */
export type CreateSolutionRequest = WithServerDefaults<components["schemas"]["CreateSolutionRequest"], "description">;

/** Request body for updating a solution. */
export type UpdateSolutionRequest = components["schemas"]["UpdateSolutionRequest"];

/** Agent within a solution. */
export type SolutionAgentResponse = components["schemas"]["routers__api__solutions__SolutionAgentResponse"];

/** Knowledge base within a solution. */
export type SolutionKnowledgeBaseResponse = components["schemas"]["routers__api__solutions__SolutionKnowledgeBaseResponse"];

/** Source connection within a solution. */
export type SolutionSourceConnectionResponse = components["schemas"]["SolutionSourceConnectionResponse"];

/** Conversation in a solution AI assistant. */
export type SolutionConversationResponse = components["schemas"]["routers__api__solutions__SolutionConversationResponse"];

/** Request body for adding a conversation turn. */
export type AddConversationTurnRequest = components["schemas"]["AddConversationTurnRequest"];

/** Request body for marking a conversation turn. */
export type MarkConversationTurnRequest = components["schemas"]["MarkConversationTurnRequest"];

/** AI assistant generate request for solutions. */
export type AiAssistantGenerateRequest = components["schemas"]["routers__api__solutions__AiAssistantGenerateRequest"];

/** AI assistant generate response for solutions. */
export type AiAssistantGenerateResponse = components["schemas"]["AiAssistantGenerateResponse"];

/** AI assistant accept request for solutions. */
export type AiAssistantAcceptRequest = WithServerDefaults<components["schemas"]["routers__api__solutions__AiAssistantAcceptRequest"], "confirm_deletions">;

/** AI assistant accept response for solutions. */
export type AiAssistantAcceptResponse = components["schemas"]["AiAssistantAcceptResponse"];

/** Proposed action in a solution AI plan. */
export type ProposedActionResponse = components["schemas"]["ProposedActionResponse"];

/** Executed action in a solution AI plan. */
export type ExecutedActionResponse = components["schemas"]["ExecutedActionResponse"];

// ─── Resource Linking ────────────────────────────────────────────────────────

/** Request body for linking resources (agents, KBs, sources) to a parent. */
export type LinkResourcesRequest = components["schemas"]["LinkResourcesRequest"];

/** Request body for unlinking resources from a parent. */
export type UnlinkResourcesRequest = components["schemas"]["UnlinkResourcesRequest"];

// ─── Governance ──────────────────────────────────────────────────────────────

/** Governance AI assistant request. */
export type GovernanceAiAssistantRequest = components["schemas"]["routers__api__governance__GovernanceAiAssistantRequest"];

/** Governance AI assistant response. */
export type GovernanceAiAssistantResponse = components["schemas"]["GovernanceAiAssistantResponse"];

/** Governance AI accept response. */
export type GovernanceAiAcceptResponse = components["schemas"]["GovernanceAiAcceptResponse"];

/** Governance conversation turn. */
export type GovernanceConversationResponse = components["schemas"]["routers__api__governance__GovernanceConversationResponse"];

/** Proposed policy action from governance AI. */
export type GovernanceProposedPolicyActionResponse = components["schemas"]["ProposedPolicyActionResponse"];

/** Applied policy action from governance AI. */
export type GovernanceAppliedActionResponse = components["schemas"]["AppliedActionResponse"];

// ─── Alerts ──────────────────────────────────────────────────────────────────

/** Request body for creating an alert config. */
export type CreateAlertConfigRequest = WithServerDefaults<components["schemas"]["CreateAlertConfigRequest"], "distribution_type" | "enabled">;

/** Request body for updating an alert config. */
export type UpdateAlertConfigRequest = components["schemas"]["UpdateAlertConfigRequest"];

/** Request body to change alert status. */
export type ChangeStatusRequest = components["schemas"]["ChangeStatusRequest"];

/** Request to add a comment to an alert. */
export type AddCommentRequest = components["schemas"]["routers__api__alerts__AddCommentRequest"];

/** Organization alert preference. */
export type OrganizationAlertPreferenceResponse = components["schemas"]["routers__api__alerts__OrganizationAlertPreferenceResponse"];

/** Paginated list of organization alert preferences. */
export type OrganizationAlertPreferenceListResponse = VersionedList<components["schemas"]["OrganizationAlertPreferenceListResponse"], "preferences">;

/** Request to update an organization alert preference. */
export type UpdateOrganizationAlertPreferenceRequest = components["schemas"]["routers__api__alerts__UpdateOrganizationAlertPreferenceRequest"];

// ─── AI Assistant (top-level) ────────────────────────────────────────────────

/** Request body for AI assistant feedback. */
export type AiAssistantFeedbackRequest = components["schemas"]["routers__api__ai_assistant__AiAssistantFeedbackRequest"];

/** AI assistant feedback response. */
export type AiAssistantFeedbackResponse = components["schemas"]["AiAssistantFeedbackResponse"];

// ─── Models ──────────────────────────────────────────────────────────────────

/** Prompt model auto-upgrade strategy. */
export type PromptModelAutoUpgradeStrategy = components["schemas"]["PromptModelAutoUpgradeStrategy"];

/** Models grouped by provider. */
export type ProviderGroupResponse = components["schemas"]["schemas__model_responses__ProviderGroupResponse"];

/** Full model details including capabilities, pricing, and lifecycle status. */
export type PromptModelResponse = components["schemas"]["schemas__model_responses__PromptModelResponse"];

/** Prompt tool configuration within a model. */
export type PromptToolResponse = components["schemas"]["PromptToolResponse"];

/** Per-modality rate for a model that prices image/audio/video distinctly from its default text rate. */
export type ModalityRateResponse = components["schemas"]["ModalityRateResponse"];

/** The effort levels a model accepts, and its default. */
export type EffortOptionsResponse = components["schemas"]["EffortOptionsResponse"];

/** An embedding model a source can index with. */
export type EmbeddingModelResponse = components["schemas"]["EmbeddingModelResponse"];

/** The embedding models, with the defaults and pricing that apply to all of them. */
export type EmbeddingModelListResponse = VersionedList<components["schemas"]["EmbeddingModelListResponse"], "models">;

/** Per-modality rate for an embedding model. */
export type EmbeddingModalityRateResponse = components["schemas"]["EmbeddingModalityRateResponse"];

/** Storage credits for one embedding dimension. */
export type EmbeddingStorageCreditsResponse = components["schemas"]["EmbeddingStorageCreditsResponse"];

/** A reranker model a knowledge base can use. */
export type RerankerModelResponse = components["schemas"]["RerankerModelResponse"];

/** The reranker models, with the default and pricing that apply to all of them. */
export type RerankerModelListResponse = VersionedList<components["schemas"]["RerankerModelListResponse"], "models">;

/** A media-generation quality tier and the model and cost it resolves to. */
export type GenerationTierResponse = components["schemas"]["GenerationTierResponse"];

/** The media-generation quality tiers {@link Seclai.getGenerationTiers} returns. */
export type GenerationTierListResponse = VersionedList<components["schemas"]["GenerationTierListResponse"], "tiers">;

/** Variant category for model pricing tiers. */
export type VariantCategoryResponse = components["schemas"]["VariantCategoryResponse"];

/** Variant option with credit pricing and context limits. */
export type VariantOptionResponse = components["schemas"]["VariantOptionResponse"];

/** Request body for creating a model playground experiment. */
export type PlaygroundCreateRequest = WithServerDefaults<components["schemas"]["PlaygroundCreateRequest"], "evaluation_complexity" | "evaluation_mode" | "include_step_output_in_evaluation" | "system_prompt">;

/**
 * Input type for {@link SeclaiClient.createExperiment}.
 *
 * Only `model_ids` and `prompt` are required — every other field has a
 * server-side default and can be omitted.
 */
export type CreateExperimentInput = Pick<PlaygroundCreateRequest, "model_ids" | "prompt"> &
  Partial<Omit<PlaygroundCreateRequest, "model_ids" | "prompt">>;

// ─── Email Domains ───────────────────────────────────────────────────────────

/** Request body for adding a vanity or custom agent-email domain. */
export type AddEmailDomainRequest = WithServerDefaults<components["schemas"]["AddEmailDomainRequest"], "delegated">;

/**
 * Input type for {@link Seclai.addEmailDomain}.
 *
 * Only `kind` and `value` are required. `delegated` has a server-side default
 * of `false` and can be omitted — the generated {@link AddEmailDomainRequest}
 * marks it required only because the schema declares a default.
 */
export type AddEmailDomainInput = Pick<AddEmailDomainRequest, "kind" | "value"> &
  Partial<Omit<AddEmailDomainRequest, "kind" | "value">>;

/** An agent-email domain with its verification status and required DNS records. */
export type EmailDomainResponse = components["schemas"]["EmailDomainResponse"];

/** The account's email domains plus the plan capabilities for adding more. */
export type EmailDomainsListResponse = VersionedList<components["schemas"]["EmailDomainsListResponse"], "domains">;

/** Result of removing an email domain (with an optional registrar `cleanup_note`). */
export type RemoveEmailDomainResponse = components["schemas"]["RemoveEmailDomainResponse"];

/** Result of sending a test email from a verified domain. */
export type SendTestEmailResponse = components["schemas"]["SendTestEmailResponse"];

/** A DNS record the customer must publish for a domain, plus whether it currently resolves. */
export type DnsRecordResponse = components["schemas"]["DnsRecordResponse"];

/** Detected DNS provider for a domain, with dashboard URL and provider-specific tips. */
export type DnsProviderResponse = components["schemas"]["DnsProviderResponse"];

/** DMARC aggregate-report summary for a domain over a time window. */
export type DmarcSummaryResponse = components["schemas"]["DmarcSummaryResponse"];

/** A top DMARC-failing source IP within a {@link DmarcSummaryResponse}. */
export type DmarcFailingSourceResponse = components["schemas"]["DmarcFailingSourceResponse"];

// ─── Errors ──────────────────────────────────────────────────────────────────

/** 402 envelope returned when an account has exhausted its credits. */
export type InsufficientCreditsResponse = components["schemas"]["InsufficientCreditsResponse"];

/** `error` body of an {@link InsufficientCreditsResponse} (`code`, message, and account id). */
export type InsufficientCreditsDetail = components["schemas"]["InsufficientCreditsDetail"];

// ─── Sources (enums) ─────────────────────────────────────────────────────────

/** Source index mode: fast_and_cheap, balanced, slow_and_thorough, or custom. */
export type SourceIndexMode = components["schemas"]["SourceIndexMode"];

// ─── Enums ───────────────────────────────────────────────────────────────────

/**
 * Status of an agent run, run attempt or run step: pending, queued,
 * processing, waiting_human, waiting_scheduled, completed, failed or
 * cancelled. An agent run cancelled under `apiVersion` `2026-11-08` or later
 * ends `cancelled`; on earlier versions it ends `failed`.
 */
export type PendingProcessingCompletedFailedStatus = components["schemas"]["PendingProcessingCompletedFailedStatus"];

// ─── SSE Event Types ─────────────────────────────────────────────────────────

/** An SSE event emitted during a streaming agent run. */
export interface AgentRunEvent {
  /** The SSE event type (e.g. "init", "step", "done", "error", "timeout"). */
  event: string;
  /** Parsed JSON payload (typically an {@link AgentRunResponse}). */
  data: unknown;
}

// ─── Pagination Options ──────────────────────────────────────────────────────

/** Common pagination + sorting options for list endpoints. */
export interface ListOptions {
  /** Page number (1-indexed). */
  page?: number;
  /** Items per page. */
  limit?: number;
}

/** Pagination + sorting options. */
export interface SortableListOptions extends ListOptions {
  /** Field to sort by (e.g. "created_at"). */
  sort?: string;
  /** Sort order. */
  order?: "asc" | "desc";
}

/** Filters for {@link Seclai.listAgentExamples}. */
export interface ListAgentExamplesOptions extends ListOptions {
  /**
   * What the agent should do. From `apiVersion` `2026-11-09`, entries are
   * ranked by how well they match it, in words and meaning, best first, and a
   * query of several words that are all filler ("create an agent") counts as
   * no query. Before
   * it, only entries containing every word match.
   */
  query?: string;
  /** Only examples for this use case. */
  useCase?: string;
}

/** Filters for {@link Seclai.listSolutions}. */
export interface ListSolutionsOptions extends SortableListOptions {
  /** Keep solutions whose name contains this text (case-insensitive). */
  search?: string;
}

/** Filters for {@link Seclai.listMemoryBanks}. */
export interface ListMemoryBanksOptions extends SortableListOptions {
  /** Keep only one bank type. */
  type?: "conversation" | "general" | (string & {});
}

/** Filters for {@link Seclai.listEvaluationResults}. */
export interface ListEvaluationResultsOptions extends ListOptions {
  /** Keep only one result status. */
  status?: string;
  /** Keep only flagged results. Defaults to `false`. */
  flaggedOnly?: boolean;
  /** Earliest result time, ISO 8601. */
  timeFrom?: string;
  /** Latest result time, ISO 8601. */
  timeTo?: string;
  /** Keep only rows from runs that started on this agent version: a version ID, not a tag. */
  versionId?: string;
}

/** Filters for {@link Seclai.listAgentEvaluationResults}. */
export interface ListAgentEvaluationResultsOptions extends ListEvaluationResultsOptions {
  /** Keep only results for this agent step. */
  step?: string;
}

/** Filters for {@link Seclai.listEvaluationRuns}: those of {@link ListAgentEvaluationResultsOptions} except `flaggedOnly`. */
export type ListEvaluationRunsOptions = Omit<ListAgentEvaluationResultsOptions, "flaggedOnly">;

/** Filters for {@link Seclai.listCompatibleRuns}. */
export interface ListCompatibleRunsOptions extends ListOptions {
  /** Only runs started after this time, ISO 8601. */
  startedAfter?: string;
}

/**
 * Date range for {@link Seclai.getNonManualEvaluationSummary},
 * {@link Seclai.getMemoryBankStats} and {@link Seclai.listExperiments}. Each
 * endpoint combines the dates with `days` its own way; see the method.
 */
export interface DateRangeOptions {
  /** Days back from today. The server defaults to 30. */
  days?: number;
  /** First day, `YYYY-MM-DD`. */
  startDate?: string;
  /** Last day, `YYYY-MM-DD`. */
  endDate?: string;
}

/** Offset paging. Each method documents its server defaults and bounds. */
export interface OffsetPageOptions {
  /** Most items to return. */
  limit?: number;
  /** Items to skip. */
  offset?: number;
}

/** Filters for {@link Seclai.listAlerts}. */
export interface ListAlertsOptions extends ListOptions {
  /** Keep only one alert status. */
  status?: string;
  /**
   * Accepted for compatibility and never sent: `GET /alerts` has no severity
   * filter.
   *
   * @deprecated The API has no severity filter; this never filtered anything.
   */
  severity?: string;
  /** Keep only alerts for this agent. */
  agentId?: string;
  /** Keep only alerts for this source connection. */
  sourceConnectionId?: string;
  /** Earliest alert time, ISO 8601. */
  timeFrom?: string;
  /** Latest alert time, ISO 8601. */
  timeTo?: string;
  /**
   * Keep only alerts about one run that started on this agent version (a version
   * ID, not a tag), and consecutive-failure, error-rate and run-burst alerts that
   * count only its runs. Some of the latter are left out of the unfiltered list.
   */
  versionId?: string;
}

/** Filters for {@link Seclai.listAlertConfigs}. */
export interface ListAlertConfigsOptions extends ListOptions {
  /** Keep only configs for this agent. */
  agentId?: string;
  /** Keep only configs for this source connection. */
  sourceConnectionId?: string;
  /** `source` lists the account-level source alert configs. */
  scope?: "source" | (string & {});
}

/** Filters for {@link Seclai.listOrganizationAlertPreferences}. */
export interface ListOrganizationAlertPreferencesOptions {
  /** Keep only one organization's preferences. */
  organizationId?: string;
  /** Also list the default subscription for every alert type. Defaults to `false`. */
  includeDefaults?: boolean;
}

/** Filters for {@link Seclai.listModelAlerts}. */
export interface ListModelAlertsOptions extends ListOptions {
  /** Keep only alerts for this agent. */
  agentId?: string;
  /** Keep only unread alerts. Defaults to `false`. */
  unreadOnly?: boolean;
}

/** Requirements for {@link Seclai.getModelRecommendations}. */
export interface ModelRecommendationsOptions {
  /** Only models that support tool use. */
  requireToolUse?: boolean;
  /** Only models that support structured output. */
  requireStructuredOutput?: boolean;
  /** Only models that support thinking. */
  requireThinking?: boolean;
  /** Smallest acceptable context window, in tokens. */
  minContextTokens?: number;
  /** Smallest acceptable output limit, in tokens. */
  minOutputTokens?: number;
}

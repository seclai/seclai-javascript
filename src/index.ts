/**
 * @module
 *
 * Seclai JavaScript/TypeScript SDK.
 *
 * ```ts
 * import { Seclai } from "@seclai/sdk";
 *
 * const client = new Seclai({ apiKey: process.env.SECLAI_API_KEY });
 * const agents = await client.listAgents();
 * ```
 *
 * @see {@link Seclai} for the main client class.
 * @packageDocumentation
 */
export type { PaginatedPage } from "./client";
export { SeclaiApiVersion } from "./versions";
export type { ApiVersion } from "./versions";

export {
  Seclai,
  SECLAI_API_URL,
  type SeclaiOptions,
  type FetchLike,
  type AccessTokenProvider,
} from "./client";

export {
  type SsoProfile,
  type SsoCacheEntry,
  type AuthState,
  type CredentialChainOptions,
  DEFAULT_SSO_DOMAIN,
  DEFAULT_SSO_CLIENT_ID,
  DEFAULT_SSO_REGION,
  /**
   * Load an SSO profile from the config file.
   * **Node.js only** — uses `node:fs` and `node:path`.
   */
  loadSsoProfile,
  /**
   * Read a cached SSO token from disk.
   * **Node.js only** — uses `node:fs` and `node:path`.
   */
  readSsoCache,
  /**
   * Write a cached SSO token to disk atomically.
   * **Node.js only** — uses `node:fs` and `node:path`.
   */
  writeSsoCache,
  /**
   * Delete a cached SSO token file.
   * **Node.js only** — uses `node:fs` and `node:path`.
   */
  deleteSsoCache,
  isTokenValid,
} from "./auth";

export {
  SeclaiError,
  SeclaiConfigurationError,
  SeclaiAPIStatusError,
  SeclaiAPIValidationError,
  SeclaiStreamingError,
} from "./errors";

export type {
  // General
  JSONValue,
  HTTPValidationError,
  ValidationError,
  PaginationResponse,
  ListOptions,
  SortableListOptions,
  ListAgentExamplesOptions,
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

  // Identity
  MeResponse,
  OrganizationInfoResponse,

  // Agents
  AgentListResponse,
  AgentExampleListResponse,
  AgentExample,
  AgentExampleResource,
  AgentDefinitionResponse,
  AgentExportResponse,
  AgentSummaryResponse,
  CreateAgentRequest,
  UpdateAgentRequest,
  UpdateAgentDefinitionRequest,
  AgentImportPreviewRequest,
  AgentImportPreviewResponse,
  AgentDefinitionImportErrorResponse,
  ImportFieldErrorModel,
  ImportSkipResponse,
  GovernancePolicyRefResponse,
  AgentCallerApiResponse,

  // Agent Versions
  AgentVersionResponse,
  AgentVersionPromotionResponse,
  AgentVersionListResponse,
  AgentVersionLedgerEntryResponse,
  AgentVersionLedgerResponse,
  AgentVersionPromoteResponse,
  AgentVersionTagResponse,
  VersionTagNameResponse,
  VersionTagNameListResponse,
  RunSettingsResponse,

  // Agent Email Triggers
  SetEmailTriggerConfigRequest,
  EmailTriggerConfigResponse,

  // Agent Slack Triggers
  SetSlackTriggerConfigRequest,
  SlackTriggerConfigResponse,
  SlackTriggerActivation,
  SlackTriggerScope,
  SlackReplyVisibility,

  // Agent Trigger Metadata Keys
  MetadataOrigin,
  MetadataKeyDeclaration,
  MetadataKeyDeclarationInput,
  SetMetadataKeysRequest,
  DeclarableMetadataKey,
  MetadataKeysResponse,

  // Agent Email Governance
  AgentEmailOptOutResponse,
  AgentEmailOptOutListResponse,
  BlockEmailSenderRequest,
  BlockedEmailSenderResponse,
  BlockedEmailSenderListResponse,
  SetAutoBlockModeRequest,
  InboundEmailRejectionResponse,
  EmailSourceRejectionResponse,
  EmailSourceRejectionListResponse,
  InboundEmailStatusResponse,
  CancelQueuedRunsResponse,
  ResumeInboundResponse,

  // Agent Runs
  AgentRunRequest,
  AgentRunStreamRequest,
  AgentRunResponse,
  AgentRunListResponse,
  AgentRunStepResponse,
  AgentRunAttemptResponse,
  AgentRunFileResponse,
  AgentRunToolCallResponse,
  AgentTraceSearchRequest,
  AgentTraceSearchResponse,
  AgentTraceMatchResponse,
  AgentRunEvent,

  // Agent Input Uploads
  UploadAgentInputApiResponse,
  AgentAttachmentRefsApiResponse,
  AcceptedAttachmentSlot,
  AcceptedAttachmentSlotInput,
  AcceptedAttachmentsResponse,
  SetAcceptedAttachmentsRequest,
  SetAcceptedAttachmentsInput,
  AttachmentRefsSourceApiSummary,

  // Agent AI Assistant
  GenerateAgentStepsRequest,
  GenerateAgentStepsResponse,
  GenerateStepConfigRequest,
  GenerateStepConfigResponse,
  ExamplePrompt,
  MarkAiSuggestionRequest,
  AiConversationHistoryResponse,
  AiConversationTurnResponse,

  // Agent Evaluations
  AgentEvaluationTier,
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
  AlertListResponse,
  AlertResponse,
  AlertConfigListResponse,
  AlertConfigResponse,
  ModelAlertListResponse,
  ModelAlertResponse,
  CreateEvaluationCriteriaRequest,
  UpdateEvaluationCriteriaRequest,
  EvaluationResultResponse,
  EvaluationResultListResponse,
  CreateEvaluationResultRequest,
  EvaluationResultSummaryResponse,
  EvaluationResultWithCriteriaResponse,
  EvaluationResultWithCriteriaListResponse,
  EvaluationRunSummaryResponse,
  EvaluationRunSummaryListResponse,
  EvaluationStatus,
  NonManualEvaluationSummaryResponse,
  NonManualEvaluationModeStatResponse,
  TestDraftEvaluationRequest,
  TestDraftEvaluationResponse,
  CompatibleRunListResponse,
  CompatibleRunResponse,

  // Knowledge Bases
  KnowledgeBaseListResponse,
  KnowledgeBaseResponse,
  CreateKnowledgeBaseBody,
  UpdateKnowledgeBaseBody,
  KnowledgeBaseMetadataKeyStatsResponse,
  MetadataKeyWindowResponse,
  MetadataKeyCountResponse,
  MetadataValueCountResponse,

  // Memory Banks
  MemoryBankListResponse,
  MemoryBankResponse,
  CreateMemoryBankBody,
  UpdateMemoryBankBody,
  MemoryBankAiAssistantRequest,
  MemoryBankAiAssistantResponse,
  MemoryBankAcceptRequest,
  MemoryBankConfigResponse,
  MemoryBankLastConversationResponse,
  MemoryBankConversationTurnResponse,
  TestCompactionRequest,
  CompactionTestResponse,
  CompactionEvaluationModel,
  StandaloneTestCompactionRequest,

  // Sources
  SourceListResponse,
  SourceResponse,
  SourceConnectionResponse,
  CreateSourceBody,
  UpdateSourceBody,
  SpendCapAction,
  SpendCapDeleteOrder,
  FileUploadResponse,
  InlineTextUploadRequest,
  InlineTextReplaceRequest,
  SourceContentStatusResponse,
  SourceContentStatusListResponse,
  ListSourceContentsOptions,

  // Cloud Drives
  CloudDriveProviderResponse,
  CloudDriveScopeResponse,
  CloudDriveAccessLevelResponse,
  CloudDriveResponse,
  CloudDriveUpdateRequest,
  AgentUsingCloudDriveResponse,
  CloudDriveRejectionResponse,

  // Source Exports
  ExportListResponse,
  ExportResponse,
  CreateExportRequest,
  EstimateExportRequest,
  EstimateExportResponse,
  ExportFormat,

  // Source Embedding Migrations
  SourceEmbeddingMigrationResponse,
  StartSourceEmbeddingMigrationRequest,

  // Content
  ContentDetailResponse,
  ContentEmbeddingsListResponse,
  ContentEmbeddingResponse,
  ContentAttachmentResponse,
  ContentAttachmentsListResponse,
  ContentAttachmentDetailResponse,
  SkippedAttachmentResponse,
  SkippedAttachmentReason,
  ContentFileUploadResponse,

  // Solutions
  SolutionListResponse,
  SolutionResponse,
  SolutionSummaryResponse,
  CreateSolutionRequest,
  UpdateSolutionRequest,
  SolutionAgentResponse,
  SolutionKnowledgeBaseResponse,
  SolutionSourceConnectionResponse,
  SolutionConversationResponse,
  AddConversationTurnRequest,
  MarkConversationTurnRequest,
  AiAssistantGenerateRequest,
  AiAssistantGenerateResponse,
  AiAssistantAcceptRequest,
  AiAssistantAcceptResponse,
  ProposedActionResponse,
  ExecutedActionResponse,

  // Resource Linking
  LinkResourcesRequest,
  UnlinkResourcesRequest,

  // Governance
  GovernanceAiAssistantRequest,
  GovernanceAiAssistantResponse,
  GovernanceAiAcceptResponse,
  GovernanceConversationResponse,
  GovernanceProposedPolicyActionResponse,
  GovernanceAppliedActionResponse,

  // Alerts
  CreateAlertConfigRequest,
  UpdateAlertConfigRequest,
  ChangeStatusRequest,
  AddCommentRequest,
  OrganizationAlertPreferenceResponse,
  OrganizationAlertPreferenceListResponse,
  UpdateOrganizationAlertPreferenceRequest,

  // AI Assistant (top-level)
  AiAssistantFeedbackRequest,
  AiAssistantFeedbackResponse,

  // Models
  PromptModelAutoUpgradeStrategy,
  ProviderGroupResponse,
  PromptModelResponse,
  PromptToolResponse,
  ModalityRateResponse,
  EffortOptionsResponse,
  EmbeddingModelResponse,
  EmbeddingModelListResponse,
  EmbeddingModalityRateResponse,
  EmbeddingStorageCreditsResponse,
  RerankerModelResponse,
  RerankerModelListResponse,
  GenerationTierResponse,
  GenerationTierListResponse,
  VariantCategoryResponse,
  VariantOptionResponse,
  PlaygroundCreateRequest,
  CreateExperimentInput,

  // Email Domains
  AddEmailDomainRequest,
  AddEmailDomainInput,
  EmailDomainResponse,
  EmailDomainsListResponse,
  RemoveEmailDomainResponse,
  SendTestEmailResponse,
  DnsRecordResponse,
  DnsProviderResponse,
  DmarcSummaryResponse,
  DmarcFailingSourceResponse,

  // Sources (enums)
  SourceIndexMode,

  // Errors
  InsufficientCreditsResponse,
  InsufficientCreditsDetail,

  // Enums
  PendingProcessingCompletedFailedStatus,
} from "./types";

# Changelog

## [1.12.0] - 2026-12-22

### Changed

- Sync the bundled OpenAPI spec, adding 5 paths and 11 schemas, and regenerate the types. Existing responses gain properties: `version_id`, `version_named`, `version_tag` and `version_was_live` on `AgentRunResponse`; `latest_change_id`, `live_change_id` and `run_settings` on `AgentDefinitionResponse`; and `change_id`, `live_change_id` and `version_warnings` on `AgentSummaryResponse`, `SlackTriggerConfigResponse`, `AcceptedAttachmentsResponse` and `MetadataKeysResponse`
- Move `SeclaiApiVersion.Latest` to `2026-12-05`. Nothing is sent unless `apiVersion` is set, so a client that passes `SeclaiApiVersion.Latest` now opts into the two versions added below: from `2026-12-04`, `getNonManualEvaluationSummary()` is refused with a 400 for a `startDate` after `endDate`, or after today (UTC) when `endDate` is omitted, where older versions return an all-zero summary; and from `2026-12-05`, `updateAgentDefinition()` refuses a definition that newly enables provider tools, media generation or a cloud drive on a `prompt_call` whose model has no tool use, where older versions save it, and `listModels()` and `getModel()` list no tools for such a model
- Note API changes that apply on every API version, whatever `apiVersion` is set. A key bound to an organization member who is not an owner or administrator is refused with a 403 `permission_denied` by `removeAgentEmailOptOut()`, `acceptGovernanceAiPlan()`, `declineGovernanceAiPlan()`, `markModelAlertRead()`, `markAllModelAlertsRead()`, `createExperiment()`, `cancelExperiment()` and `deleteExperiment()`. Such a key can now cancel the runs that member started with `cancelAgentRun()`; any other run is still refused with a 403. `createExperiment()` is refused with a 429 `experiment_limit_reached` while 10 experiments (3 on a trial) are pending or running across the account and the organizations it pays for. `updateAgentDefinition()` also returns a 409 when a newer version changed only a trigger's settings. A definition write is refused when it newly enables built-in tools on a `prompt_call` whose model has no tool use, or, on a model with tool use, provider tools that no route serving the model carries together with the step's other tools

### Added

- Add `listAgentVersions()`, `promoteAgentVersion()` and `listAgentVersionHistory()` to list an agent's saved versions, make one live, and list the moves of its live version and version tags. The version and tag methods, naming a version other than `live` to run or to read a definition, and `auto_promote: false` need a plan with agent versioning; the `versionId` list filters do not
- Add `setAgentVersionTag()`, `removeAgentVersionTag()` and `listVersionTagNames()` to name a version with a tag such as `staging`, move or remove the tag, and list the tag names used across the account's agents
- Accept `version_id` on `runAgent()`, `runStreamingAgent()` and the helpers built on them, to run a version ID, a version tag or `latest` instead of the live version, and add the `versionId` option to `getAgentDefinition()` to read one
- Accept `auto_promote` on `updateAgentDefinition()`, and `auto_promote` and `expected_change_id` on `updateAgent()`, `setSlackTriggerConfig()`, `setAcceptedAttachments()` and `setMetadataKeys()`. `auto_promote: false` saves a change to what a version holds (the workflow, the trigger settings a run reads, and the model upgrade and rollback settings) as the latest version without making it live, and needs `expected_change_id`. Other fields, such as an agent's name and run limits or a Slack trigger's `alias` and channels, still take effect at once. Neither is sent unless set
- Add the `versionId` option to `listAgentRuns()`, `listEvaluationResults()`, `listAgentEvaluationResults()`, `listEvaluationRuns()` and `listAlerts()`, and accept `version_id` on `searchAgentRuns()`, to keep only what ran on one version. They take a version ID, not a tag
- Add the type exports `AgentVersionResponse`, `AgentVersionListResponse`, `AgentVersionPromotionResponse`, `AgentVersionPromoteResponse`, `AgentVersionLedgerResponse`, `AgentVersionLedgerEntryResponse`, `AgentVersionTagResponse`, `VersionTagNameListResponse`, `VersionTagNameResponse` and `RunSettingsResponse`
- Add the `SeclaiApiVersion.V2026_12_04` and `SeclaiApiVersion.V2026_12_05` constants, so those versions are accepted as `apiVersion`

## [1.11.0] - 2026-11-27

### Changed

- **Breaking:** Return `GenerationTierListResponse` from `getGenerationTiers()` in place of `Record<string, unknown>`, so a tier's `aspect_ratios` and other fields are typed. An `as` cast from the old type to an unrelated one, or an assignment that relied on `Record<string, unknown>`, may no longer compile
- Make an abort through `signal` in `runAgentAndPoll()` throw `signal.reason`, as `signal.throwIfAborted()` does (an `AbortError` unless the caller aborted with a reason of its own, and for a signal that has no `reason`, such as a polyfill's), instead of `SeclaiError("Polling aborted.")`. `signal` now also reaches the start request, each poll and the wait between polls: an already-aborted signal starts no run, an abort during the wait stops it without sending another poll, and with a `fetch` that honours `signal`, an abort during the start request throws, where a start run that had already ended the poll was returned. A run that has ended the poll is still returned after an abort, and with `includeStepOutputs` and a `fetch` that honours `signal`, an abort during the fetch for its step outputs returns the start run without them. `runAgentAndPoll()` now sends its requests itself and no longer calls `runAgent()` or `getAgentRun()`
- Return the `result` snapshot from `runStreamingAgentAndWait()` with `returnOnResult` when a `result` event and the `done` event arrive in one chunk, where the `done` run was returned

### Added

- Add the type exports `GenerationTierListResponse` and `GenerationTierResponse`

### Fixed

- Throw the caller's abort reason from `runStreamingAgent()` and `runStreamingAgentAndWait()` when `signal` is aborted with one (`controller.abort(reason)`) and the `fetch` rejects with the signal's reason, as the standard `fetch` does, where a generic `AbortError` was thrown. An abort without a reason still throws an `AbortError`
- Throw `SeclaiStreamingError` from `runStreamingAgentAndWait()` when the server sends an `error` event, with the server's error text in the message, or a `timeout` event, each with the latest snapshot in `run`, with or without `throwOnIncomplete`. Both were read as the stream ending early: without `throwOnIncomplete`, the latest snapshot was returned when its status was not `pending`, so a run that failed on the server came back looking like an unfinished success, without the server's message; with it, the error said only that `done` never arrived
- Parse a final SSE line that has no trailing newline, in `runStreamingAgent()` and `runStreamingAgentAndWait()`, where it was dropped
- Close the response body on every way out of `runStreamingAgentAndWait()`, after `done` included, and when a caller leaves a `runStreamingAgent()` loop early
- Remove the abort listeners `runStreamingAgent()` and `runStreamingAgentAndWait()` add to the caller's `signal` when the call ends, so a signal reused across calls no longer collects one per call
- Throw one `SeclaiStreamingError` from `runStreamingAgentAndWait()` whether `timeoutMs` elapses during the request or during the read: `Timed out after <n>ms waiting for streaming agent run to complete.`, then whether a result had been reported, with the latest snapshot in `run` and, when the request or read was cut off, the error it ended with as its `cause`. A timeout during the read said `Timed out after <n>ms before the streaming agent run finished.`
- Keep an event whose lines were read in full before a stream broke or timed out, unless the caller aborted `signal`: `runStreamingAgent()` yields it before throwing, and `runStreamingAgentAndWait()` returns a `done` event read so, or with `returnOnResult` a `result` event, where without `throwOnIncomplete` it threw the fetch error
- Stop waiting for a run in `runAgentAndPoll()` at the deadline: a wait between polls that reaches it ends the call with the timeout `SeclaiStreamingError`, and with a `fetch` that honours `signal`, a poll still in flight then is aborted and the call throws the same error, with the latest run in `run`. `timeoutMs` could overshoot by up to one `pollIntervalMs`, and a poll the server never answered kept the call waiting without limit, whether or not a `signal` was passed. No poll is sent at or after the deadline, so a run that ends during the last interval now times out, and a `timeoutMs` no greater than `pollIntervalMs` sends no poll. Any other error a poll ends with once the deadline has passed, the abort of a poll in flight included, is the timeout's `cause`, except a caller abort, which throws `signal.reason`, and an HTTP error status a poll gets after the deadline, such as a 500, is thrown as itself. `timeoutMs` does not cut off the start request, since the server may already have created the run, nor the fetch for an ended start run's step outputs; only `signal` does. A request is not cut off while more than 2^31-1 ms remain ([#25](https://github.com/seclai/seclai-javascript/issues/25))
- Wait out a `pollIntervalMs` over 2^31-1 ms in `runAgentAndPoll()`, which polled in a tight loop because `setTimeout` fires at once for a longer delay
- Throw an HTTP error status that `runStreamingAgent()` or `runStreamingAgentAndWait()` gets as `timeoutMs` elapses (for example, a 401 whose body is still being read) as `SeclaiAPIStatusError`, as `runAgentAndPoll()` does, where it was thrown as the timeout `SeclaiStreamingError`

## [1.10.0] - 2026-11-27

### Changed

- Sync the bundled OpenAPI spec and regenerate the types. `PendingProcessingCompletedFailedStatus`, the `status` of `AgentRunResponse`, `AgentRunStepResponse` and `AgentRunAttemptResponse`, gains `cancelled`. The run status union can gain values in a minor release, so an exhaustive `switch` or a `Record` keyed by it should handle values it does not know. A tier `getGenerationTiers()` returns can now carry `aspect_ratios`, the aspect ratios an image tier's model can be asked for
- Move `SeclaiApiVersion.Latest` to `2026-11-19`. Nothing is sent unless `apiVersion` is set, so a client that passes `SeclaiApiVersion.Latest` now opts into the four versions added below: from `2026-11-08`, a run cancelled with `cancelAgentRun()` or `cancelQueuedEmailRuns()` ends with `status` `cancelled` instead of `failed`; from `2026-11-09`, `listAgentExamples()` reads `query` as a description of what the agent should do and returns entries ranked by how well they match it, best first, where older versions return only entries containing every word; from `2026-11-14`, `runAgent()`, `runStreamingAgent()` and the helpers built on them are refused with a 409, and no run is created, for an agent whose definition fails to validate, where older versions return the run already failed with the validation error as its cause; and from `2026-11-19`, `createAlertConfig()` accepts the agent alert type `step_failure_continued`
- Note API changes that apply on every API version, whatever `apiVersion` is set: `cancelAgentRun()` also cancels a `pending`, `waiting_human` or `waiting_scheduled` run, and cancelling a run started by another agent's `call_agent` step that is still waiting for it ends the outermost calling run, and every run below it that has not reported its result
- Describe a run's answer as the output of the step carrying `run_result`, as the API reference now does, in place of a `streaming_result` or `display_result` step: from `2026-11-04` the `step_id` of a criterion passed to `createEvaluationCriteria()` or `updateEvaluationCriteria()` must name the step carrying `run_result`

### Added

- Add the `rangeStart`, `rangeEnd` and `rangeSuffix` options to `downloadAgentRunAttachment()`, to download one byte range of an attachment: `rangeStart` alone reads to the end of the file, with `rangeEnd` (inclusive) it reads that span, and `rangeSuffix` alone reads the last that many bytes. The server answers with status 206 and `Content-Range`, or 200 and the whole file when the file is empty, and a range starting at or past the end of a non-empty file throws `SeclaiAPIStatusError` with `statusCode` 416. Any other combination, a `rangeEnd` below `rangeStart`, a negative `rangeStart` or `rangeEnd`, a `rangeSuffix` below 1, or a value that is not a safe integer (`Number.isSafeInteger`), throws `SeclaiConfigurationError` before a request is sent. With none set, the request is unchanged and the SDK adds no `Range` header
- Add `headers` to `SeclaiAPIStatusError` and `SeclaiAPIValidationError`: the error response's headers as a `Headers` object, such as `Retry-After` on a 503, or on a 416 from a ranged `downloadAgentRunAttachment()` a `Content-Range` ending in `/<size>`, the file's size in bytes. It is set on every request path, including uploads, raw downloads and streaming runs, and is an empty `Headers` when the error is constructed without them. In a browser, only the headers the server's CORS policy exposes are present
- Add `include_commentary` to the `runStreamingAgent()` request, to receive `stream_commentary` events carrying the text a model on OpenAI's Responses API writes outside its final answer, for a `prompt_call` step whose `run_result` enables `show_commentary`. `runStreamingAgentAndWait()`, which returns no such events, does not take it and does not send one passed anyway
- Add the `SeclaiApiVersion.V2026_11_08`, `SeclaiApiVersion.V2026_11_09`, `SeclaiApiVersion.V2026_11_14` and `SeclaiApiVersion.V2026_11_19` constants, so those versions are accepted as `apiVersion`

## [1.9.0] - 2026-11-05

### Changed

- Sync the bundled OpenAPI spec and regenerate the types. Existing responses gain properties: `result_reported_at` on `AgentRunResponse`, set once the run's answer is in `output`, and `alias` on `SlackTriggerConfigResponse`
- Move `SeclaiApiVersion.Latest` to `2026-11-04`. Nothing is sent unless `apiVersion` is set, so a client that passes `SeclaiApiVersion.Latest` now opts into `2026-11-04`. From `2026-11-02`, `updateAgentDefinition()`, and `updateAgent()` when it sets `sampling_config`, refuse a definition or sampling rule that references a metadata key no trigger declares (with a 400 and a 422 respectively), where older versions declare the key as optional; from `2026-11-04`, `createEvaluationResult()` rejects `retry_triggered: true`, `updateAgent()` rejects `evaluation_mode` `eval_and_retry`, and `createEvaluationCriteria()` and `updateEvaluationCriteria()` reject a `step_id` that does not name a `display_result` or `streaming_result` step, each with a 400
- Note API changes that apply on every API version, whatever `apiVersion` is set: a run started with `runAgent()`, `runStreamingAgent()` or the helpers built on them is refused with a 400 when its `metadata` sends a custom key the trigger does not declare, or lacks a required one, so declare custom keys with `setMetadataKeys()` before sending them; `updateAgentDefinition()` rejects a definition holding a `gate` or `retry` step (use `if_else`, or `repeat_until` to run steps again until a condition holds); the `agent_eval_fail` rollback trigger is accepted and never fires, and the default rollback triggers no longer include it; `max_retries` and `retry_on_failure` on `updateAgent()` are accepted and have no effect; and `evaluation_mode` on `AgentSummaryResponse` defaults to `sample_and_flag` instead of `eval_and_retry`
- Check the `runAgent()` response in `runAgentAndPoll()` before polling, so a run that ended at once is returned without waiting one `pollIntervalMs`. After an abort through `signal` during the start request, that run is now returned instead of throwing `Polling aborted.`, and with `includeStepOutputs` it comes back without step outputs. When `timeoutMs` elapses during the start request, that run is also returned, where `SeclaiStreamingError` was thrown
- Mark `input` on `SetSlackTriggerConfigRequest` deprecated. The API ignores it: a Slack run's input is the text after `/seclai <alias>`, or the message the shortcut was used on. It stays on the type so existing calls still compile
- Mark `max_retries` and `retry_on_failure` on `UpdateAgentRequest`, and `retry_count` and `retry_triggered` on `CreateEvaluationResultRequest`, deprecated. They have no effect, and from `2026-11-04` `retry_triggered: true` returns a 400. They stay on the types so existing calls still compile

### Added

- Add `getMetadataKeys()` and `setMetadataKeys()` to read and replace the run metadata keys an agent trigger declares, which steps reference as `{{metadata.<key>}}`. A key's `required` defaults to `false` and can be omitted
- Add `getKnowledgeBaseMetadataKeyStats()` to see which item-metadata keys a knowledge base's content carries, with item counts and top values for all time and the last 30 and 7 days
- Accept `alias` on `setSlackTriggerConfig()`, the name people type after `/seclai` to run the agent
- Add the `returnOnResult` option to `runAgentAndPoll()` and `runStreamingAgentAndWait()`, to return as soon as a run has `result_reported_at` set (from `runAgent()` or a poll), or a `result` event arrives, without waiting for later steps. The run may still be in progress and can still fail
- Add the `throwOnIncomplete` option to `runStreamingAgentAndWait()`, to throw `SeclaiStreamingError`, with the latest snapshot in `run`, when the stream ends or breaks before `done`, or the server answers with plain JSON for a run that has not finished, instead of returning a run that has not finished or throwing the fetch error. It will become the default in the next major version
- Add `run` to `SeclaiStreamingError`: the latest snapshot of the unfinished run when `runStreamingAgentAndWait()` or `runAgentAndPoll()` gives up, so a reported answer in `output` is not lost
- Add the `SeclaiApiVersion.V2026_11_02` and `SeclaiApiVersion.V2026_11_04` constants, so those versions are accepted as `apiVersion`
- Add the type exports `MetadataOrigin`, `MetadataKeyDeclaration`, `MetadataKeyDeclarationInput`, `SetMetadataKeysRequest`, `DeclarableMetadataKey`, `MetadataKeysResponse`, `KnowledgeBaseMetadataKeyStatsResponse`, `MetadataKeyWindowResponse`, `MetadataKeyCountResponse` and `MetadataValueCountResponse`

## [1.8.0] - 2026-10-31

### Changed

- Sync the bundled OpenAPI spec and regenerate the types. Existing responses gain properties: `decision` on `AgentRunStepResponse`, `created_resources`, `solution_id` and the run and credit limits `max_runs_total`, `max_runs_per_day`, `max_runs_per_hour`, `max_credits_per_run` and `max_credits_per_period` on `AgentSummaryResponse`, `max_credits_per_period`, `spend_cap_action`, `spend_cap_delete_order` and `spend_cap_reached` on `SourceResponse`, and `release_waiting_reason` on `SourceContentStatusResponse`
- Move `SeclaiApiVersion.Latest` to `2026-10-28`. Nothing is sent unless `apiVersion` is set, so a client that passes `SeclaiApiVersion.Latest` now opts into `2026-10-28`: an `if_else` or `switch` step's `output` is the result of the arm it took, where it was a `{"branch": ...}` marker naming the arm. Read the arm from the step's new `decision`, which is set on every version
- Mark `severity` on `listAlerts()` deprecated. It has never been sent, because `GET /alerts` has no severity filter

### Added

- Add `listAgentExamples()` for the agent gallery, searchable with `query` and filterable by `useCase`, returning typed `AgentExample` entries with the `resources` each needs, and accept `agent_template` entries from it on `createAgent()` with `resource_bindings` and `create_missing_resources`
- Add `setSlackTriggerConfig()` to configure an agent's `SLACK_COMMAND` trigger: its Slack connection, form, channels, activation, reply visibility and conversation settings
- Accept the run and credit limits on `updateAgent()`: `max_runs_total`, `max_runs_per_day`, `max_runs_per_hour`, `max_credits_per_run` and `max_credits_per_period`, a `set_max_*` flag for each to remove it, and `apply_import_run_limits`
- Accept a spend limit on `updateSource()`: `max_credits_per_period`, `spend_cap_action` and `spend_cap_delete_order`
- Accept the query filters the API declares and no method sent: `status`, `flaggedOnly`, `timeFrom` and `timeTo` on `listEvaluationResults()` and `listAgentEvaluationResults()`, which also takes `step`; `status`, `step`, `timeFrom` and `timeTo` on `listEvaluationRuns()`; `startedAfter` on `listCompatibleRuns()`; `days`, `startDate` and `endDate` on `getNonManualEvaluationSummary()` and `getMemoryBankStats()` (each method documents how the dates combine with `days`); `limit` and `offset` on `getMemoryBankAiLastConversation()` and `getAiAssistantMemoryBankHistory()`; `agentId`, `sourceConnectionId`, `timeFrom` and `timeTo` on `listAlerts()`; `agentId`, `sourceConnectionId` and `scope` on `listAlertConfigs()`; `organizationId` and `includeDefaults` on `listOrganizationAlertPreferences()`; `limit` on `listGovernanceAiConversations()`; `type` on `listMemoryBanks()`; `agentId` and `unreadOnly` on `listModelAlerts()`; `requireToolUse`, `requireStructuredOutput`, `requireThinking`, `minContextTokens` and `minOutputTokens` on `getModelRecommendations()`; and `search` on `listSolutions()`
- Let `getNonManualEvaluationSummary()` omit `agentId` for the account-wide summary
- Add the `SeclaiApiVersion.V2026_10_28` constant, so that version is accepted as `apiVersion`
- Add the type exports `AgentExampleListResponse`, `AgentExample`, `AgentExampleResource`, `SetSlackTriggerConfigRequest`, `SlackTriggerConfigResponse`, `SlackTriggerActivation`, `SlackTriggerScope`, `SlackReplyVisibility`, `SpendCapAction` and `SpendCapDeleteOrder`, and the option types `ListAgentExamplesOptions`, `ListEvaluationResultsOptions`, `ListAgentEvaluationResultsOptions`, `ListEvaluationRunsOptions`, `ListCompatibleRunsOptions`, `DateRangeOptions`, `OffsetPageOptions`, `ListAlertsOptions`, `ListAlertConfigsOptions`, `ListOrganizationAlertPreferencesOptions`, `ListMemoryBanksOptions`, `ListModelAlertsOptions`, `ModelRecommendationsOptions` and `ListSolutionsOptions`

### Fixed

- Make every field of `UpdateAgentRequest` optional. `updateAgent()` required `set_default_evaluation_tier`, `set_prompt_model_auto_rollback_triggers` and `set_sampling_config`, which the server defaults to `false`, so `updateAgent(id, { name })` did not compile
- Make server-defaulted fields optional on the request types that required them, so a call can leave them to the server: `description` on `CreateSolutionRequest` (`createSolution({ name })` did not compile), `priority` on `AgentRunRequest`, `enabled` and `distribution_type` on `CreateAlertConfigRequest`, `mode`, `type` and `strip_quoted_reply_chains` on `CreateMemoryBankBody`, `enabled` and `pass_threshold` on `CreateEvaluationCriteriaRequest`, `flagged`, `retry_count` and `retry_triggered` on `CreateEvaluationResultRequest`, `content_type` on `InlineTextUploadRequest` and `InlineTextReplaceRequest`, `entry_count` on `TestCompactionRequest`, `entry_count` and `bank_type` on `StandaloneTestCompactionRequest`, `match_type` on `BlockEmailSenderRequest`, `delegated` on `AddEmailDomainRequest`, `mode` on `GenerateAgentStepsRequest`, `pass_threshold` on `TestDraftEvaluationRequest`, `top_n` on `AgentTraceSearchRequest`, `confirm_deletions` on `AiAssistantAcceptRequest`, and the playground settings on `PlaygroundCreateRequest`. Response types are unchanged

## [1.7.0] - 2026-10-21

### Changed

- **Breaking:** Type `score` and `passed` on `TestDraftEvaluationResponse` as `number | null` and `boolean | null` when `status` is `error`. From `apiVersion` `2026-10-21`, which an account created after it ships gets even without setting `apiVersion`, an evaluator that returns no verdict sends them as `null`. Under `strictNullChecks`, code that reads them without first checking `status` no longer compiles: check `result.status !== "error"` before reading them, after which they are `number` and `boolean` again. See [Upgrading to 1.7](https://github.com/seclai/seclai-javascript#upgrading-to-17)
- Sync the bundled OpenAPI spec and regenerate the types. Existing responses gain properties: `email_address`, `email_allowed_senders`, `feed_attachments`, `document_images` and the `cloud_drive_*` settings on `SourceResponse`, `trigger_id` on `AgentSummaryResponse`, `accepted_attachments` on `AgentAttachmentRefsApiResponse`, `email_run_on_attachment_mismatch` on `EmailTriggerConfigResponse`, `held_for_review` on `SourceContentStatusResponse`, `skipped_attachments` on `ContentDetailResponse`, `error` on `NonManualEvaluationSummaryResponse` and `NonManualEvaluationModeStatResponse`, and `status` on `TestDraftEvaluationResponse`
- Move `SeclaiApiVersion.Latest` to `2026-10-21`. Nothing is sent unless `apiVersion` is set, so a client that passes `SeclaiApiVersion.Latest` now opts into the six versions added below: `2026-10-05` reports an item held for review by a governance policy as `content_status` `completed` instead of `failed`, so code that looks for holds among failed items must read `held_for_review`; `2026-10-13` rejects a `media_types` value other than `images` or `video`, or any value on a source that is not a website or RSS feed, on `createSource()` and `updateSource()` with a 400 where it was dropped; `2026-10-16` accepts an upload of any type as `ready` at once and stops writing its extracted text into a run's `input`; `2026-10-18` defaults a source's `document_images` to `true` on a text-only embedder; `2026-10-19` rejects `polling_max_items` on `createSource()` for any source but an RSS feed with a 400 where it was stored; and `2026-10-21` leaves an evaluation result whose evaluator returned no verdict (`error`) out of `failed` and the rates in `getNonManualEvaluationSummary()` and out of `average_score` in `getEvaluationCriteriaSummary()`, and returns its `score` and `passed` from `testDraftEvaluation()` as `null` instead of 0.5 and `false`

### Added

- Add `setAcceptedAttachments()` to declare the named input attachments a trigger accepts, and `accepted_attachments` on `createAgent()` and `updateAgentDefinition()`. A slot's server-defaulted `min` can be omitted: the slots are typed `AcceptedAttachmentSlotInput`, and the request `SetAcceptedAttachmentsInput`
- Add `listContentAttachments()`, `getContentAttachment()`, `listContentAttachmentEmbeddings()` and `downloadContentAttachment()` for the files attached to a content item, with their indexing status, text and embeddings. `downloadContentAttachment()` takes a `signal`
- Add `listEmailSourceRejections()` for the mail an email source refused
- Add `include_reasoning` to the `runStreamingAgent()` request, to receive `stream_reasoning` events. It stays optional although the schema gives it a default. `runStreamingAgentAndWait()`, which returns no such events, does not take it and does not send one passed anyway
- Accept the new source settings on `createSource()` and `updateSource()`: `email_allowed_senders`, `feed_attachments`, `document_images` and `cloud_drive_connection_id`, `cloud_drive_folder_path`, `cloud_drive_path_pattern`, `cloud_drive_content_types` and `cloud_drive_max_file_mb`, and `run_on_attachment_mismatch` on `setEmailTriggerConfig()`
- Add the `SeclaiApiVersion` constants `V2026_10_05`, `V2026_10_13`, `V2026_10_16`, `V2026_10_18`, `V2026_10_19` and `V2026_10_21`, so those versions are accepted as `apiVersion`. The README lists what each one changes
- Accept a `signal` on `downloadSourceExport()` and `downloadAgentRunAttachment()`
- Add the type exports `AcceptedAttachmentSlot`, `AcceptedAttachmentSlotInput`, `AcceptedAttachmentsResponse`, `SetAcceptedAttachmentsRequest`, `SetAcceptedAttachmentsInput`, `ContentAttachmentResponse`, `ContentAttachmentsListResponse`, `ContentAttachmentDetailResponse`, `SkippedAttachmentResponse`, `SkippedAttachmentReason`, `EmailSourceRejectionResponse` and `EmailSourceRejectionListResponse`

### Fixed

- Correct `InsufficientCreditsResponse` and `InsufficientCreditsDetail` to the 402 body the API sends: the detail is under `error`, not `detail`, and its machine-readable code is `code`, not `error`. Code that cast a 402 body to this type and read `body.detail.error` threw on every real 402; read `body.error.code` instead

## [1.6.1] - 2026-10-05

### Changed

- Throw `SeclaiError` from the list methods of version-gated endpoints when a successful response is not a list — an error-shaped object, text, or an empty body. Most of them handed that body back as if it were the list; the cloud-drive listings returned `[]`, which reads as "no results". An explicit `data: null` is still an empty list

### Fixed

- Return the declared type from every list method once `apiVersion` is `2026-07-27` or later. The API then answers list endpoints with `{data, pagination}`, and the methods that cast the body handed that object back as their array or keyed type: `getAgentCallers()`, `listModels()`, `listInboundEmailRejections()`, `listGovernanceAiConversations()` and `listSolutionConversations()` returned an object instead of an array, and `listAgentEmailOptOuts()`, `listBlockedEmailSenders()`, `setAutoBlockMode()`, `listAlertConfigs()`, `listOrganizationAlertPreferences()`, `listEmailDomains()`, `listKnowledgeBases()`, `listMemoryBanks()`, `getGenerationTiers()`, `listModelAlerts()` and `listExperiments()` lost their `items`, `configs`, `preferences`, `domains`, `knowledge_bases`, `memory_banks`, `tiers`, `alerts` or `experiments` key. The items are now where each type declares them on both shapes, and `data` and `pagination` stay on the object types, which declare them as optional fields ([#14](https://github.com/seclai/seclai-javascript/issues/14))
- Fill the flat `total`, `page` and `limit` from `pagination` when `apiVersion` is `2026-07-27` or later, on `listEvaluationResults()`, `listAgentEvaluationResults()`, `listRunEvaluationResults()`, `listEvaluationRuns()`, `listCompatibleRuns()`, `listKnowledgeBases()`, `listMemoryBanks()` and the `total` of the keyed listings above. They were `undefined` although several of those types declare them required ([#14](https://github.com/seclai/seclai-javascript/issues/14))
- Return an array from `listMemoryBankTemplates()` and `getAgentsUsingMemoryBank()` when `apiVersion` is `2026-07-27` or later, as they do by default. Both are typed `unknown` and returned the `{data, pagination}` object; code that worked around it by reading `.data` must now read the array itself ([#14](https://github.com/seclai/seclai-javascript/issues/14))
- Reject an unknown `Seclai-Version` passed in the per-request `headers` of `request()` or `requestRaw()` with `SeclaiConfigurationError`, in any letter case. It was sent unchecked, bypassing the guard on `apiVersion`; a caller who relied on that to send a version this release does not know must now set `allowUnknownApiVersion` ([#15](https://github.com/seclai/seclai-javascript/issues/15))
- Reject an empty `Seclai-Version` in `defaultHeaders` or per-request `headers`. It passed the guard and replaced the configured version with an empty header ([#15](https://github.com/seclai/seclai-javascript/issues/15))
- Send exactly one value per header on the plain, download, upload and streaming paths. A default or per-request header that differed only in case from another layer's was sent beside it and joined by `fetch`: a default `X-API-Key` went out as `other, real`, a default `Authorization` beside the bearer token, and a per-request `Content-Type` could not replace the JSON one. Which layer wins is unchanged ([#15](https://github.com/seclai/seclai-javascript/issues/15))
- Keep the multipart boundary on uploads when `defaultHeaders` sets a content type in any case other than `content-type` or `Content-Type` ([#15](https://github.com/seclai/seclai-javascript/issues/15))
- Correct the README's API-versioning section: `2026-08-03` also rejects a non-zero `max_age_days` on `updateMemoryBank()`; `2026-09-30` breaks code that parses a run's or step's `output` as a JSON manifest; and `SeclaiApiVersion.Latest` moves with each SDK release — `1.6.0` moved it across that `2026-09-30` change — so pin a dated constant to keep behaviour fixed

## [1.6.0] - 2026-10-04

### Changed

- Sync the bundled OpenAPI spec and regenerate the types. Existing responses gain properties, among them `attachments` on `AgentRunResponse` and `AgentRunStepResponse`, `trace_purged_at` on a run, `warnings` on a step, `strip_quoted_reply_chains` on memory banks, `effort` on playground experiments, `effort_options` and `chat_capable` on `PromptModelResponse`, and `embedder_warning` on `ContentFileUploadResponse`
- Move `SeclaiApiVersion.Latest` to `2026-10-03`. Nothing is sent unless `apiVersion` is set, so a client that passes `SeclaiApiVersion.Latest` now opts into the five versions added below
- Send an array passed in the `query` of `request()` or `requestRaw()` as a repeated parameter, one pair per element. It was joined with commas into a single value

### Added

- Add the cloud-drive methods `listCloudDriveProviders()`, `listCloudDrives()`, `getCloudDrive()`, `updateCloudDrive()`, `disconnectCloudDrive()`, `deleteCloudDrive()`, `getAgentsUsingCloudDrive()` and `listCloudDriveRejections()`. The four listings return the items as an array whether the endpoint answers with a bare array or, from `apiVersion` `2026-07-27`, the `{data, pagination}` envelope
- Add `listSourceContents()` and `getSourceContentStatus()` for the indexing status of a source's content. `contentVersionIds` polls a batch of uploads in one request, and an empty array returns an empty page without calling the API
- Add `listEmbeddingModels()` and `listRerankerModels()`. The list is under `models` on every API version, with the defaults and pricing beside it
- Add the `SeclaiApiVersion` constants `V2026_08_03`, `V2026_08_21`, `V2026_09_28`, `V2026_09_30` and `V2026_10_03`, so those versions are accepted as `apiVersion`. The README lists what each one changes
- Add the type exports for those endpoints, including `CloudDriveResponse`, `CloudDriveProviderResponse`, `CloudDriveRejectionResponse`, `CloudDriveUpdateRequest`, `AgentUsingCloudDriveResponse`, `SourceContentStatusResponse`, `SourceContentStatusListResponse`, `ListSourceContentsOptions`, `EmbeddingModelListResponse` and `RerankerModelListResponse`, plus `AgentRunFileResponse` and `EffortOptionsResponse`

### Fixed

- Make `paginate()` work with the list methods. It read `items` and `pagination.total_pages`, while they return `data` and `pagination.pages`, so `client.paginate((opts) => client.listSources(opts))` threw `TypeError: result.items is not iterable`. It now reads the `{data, pagination}` envelope and stops on `has_next`, walks the flat `{data, total, page, limit}` shape of the evaluation listings by `total`, yields a bare array once, still accepts a custom fetcher's `{items, pagination: {total_pages}}`, and throws `SeclaiError` on anything else. The fetcher's page type is exported as `PaginatedPage`
- Correct the `Seclai` class example, which destructured an `items` property `listAgents()` does not return

## [1.5.0] - 2026-07-27

### Changed

- Return typed results from the 20 methods that previously declared `unknown` — alerts, alert configs, model alerts and recommendations, playground experiments, search and the AI assistant acknowledgements. Narrowing `unknown` to a concrete type is source compatible, so no façade is needed here
- Stop sending `severity` from `listAlerts()`. `GET /alerts` declares no such filter, so it never filtered, and it becomes a 422 once `apiVersion` is `2026-07-27` or later. The option is still accepted and ignored
- Accept either wire shape from `listEvaluationCriteria()`. The endpoint is moving from a bare array to a paginated envelope, so the client now reads both and keeps returning `EvaluationCriteriaResponse[]`
- Sync the bundled OpenAPI spec with the API fixes found while updating the SDKs: `agent_id` is now declared on the non-manual evaluation summary, and `page`/`limit` on the evaluation and alert-config listings
- Deprecate `deleteAgentRun()`. It never deleted anything — the endpoint it calls is documented as "Cancel an agent run", and the API has no delete-a-run operation. Use `cancelAgentRun()`

### Added

- Add the `SeclaiApiVersion` constants and the `ApiVersion` type. An `apiVersion` this release was not built against throws at construction, since a newer version can reshape responses this client would mis-decode; set `allowUnknownApiVersion` to override
- Add 20 response type exports covering those endpoints, including `AlertResponse`, `AlertDetailResponse`, `AlertConfigResponse`, `ModelAlertResponse`, `ExperimentDetailResponse`, `SearchResponse` and `OkResponse`
- Add `listEvaluationCriteriaPage()` for the canonical `{data, pagination}` envelope, which the endpoint emits once `apiVersion` is `2026-07-27` or later
- Add an `apiVersion` client option, sent as the `Seclai-Version` header, opting into dated API changes released on or before that date. Omitted by default, so upgrading the SDK alone never changes response shapes
- Add `getApiVersion()` and `updateApiVersion()` to read the version a request resolves to and to pin or clear the account's version
- Add the `ApiVersionResponse` type export
- Add the `EvaluationCriteriaListResponse` type export

### Fixed

- Validate the merged `Seclai-Version` rather than the first match in `defaultHeaders`. The merge lets the last entry win, so two spellings of the header meant the guard could approve one value and the client send another
- Validate a `Seclai-Version` supplied through `defaultHeaders`, not just the `apiVersion` option. `defaultHeaders` is applied last so it wins, which left the unknown-version guard one header away from being bypassed; a differently-cased key also emitted two wire headers
- Throw from `getAgentAiConversationHistory()` when `opts.stepType` is missing. It was optional and dropped by `buildURL`, so a call without it still 422'd — the failure this method was changed to prevent
- Decode either wire shape in `listRunEvaluationResults()`. The endpoint answers with a bare array, which the declared envelope type could not read, so the method returned nothing; it now also reads the canonical `{data, pagination}` envelope. `listAgentEvaluationResults()` is genuinely flat and is unaffected
- Paginate `listModelAlerts()` with the `offset` the endpoint declares instead of `page`, which it does not accept — every page after the first returned page 1
- Send `step_type` from `getAgentAiConversationHistory()`, along with `stepId`, `limit` and `offset`. The API marks `step_type` required and the method had no way to supply it, so every call answered 422
- Request `GET /sources` rather than `GET /sources/`. The trailing-slash form is no longer declared by the API
- Point `cancelAgentRun()` at `DELETE /agents/runs/{run_id}`. It posted to `/agents/runs/{run_id}/cancel`, a path the API has never exposed, so cancelling a run always failed

## [1.4.0] - 2026-07-25

### Changed

- Sync the bundled OpenAPI spec, adding 22 paths and 22 schemas
- Extend `listModels()` with `supportsInputMedia` and `supportsOutputMedia` capability filters

### Added

- Add `getMe()` returning the authenticated user's account id and organization memberships
- Add `disableAgent()`, `enableAgent()`, and `getAgentCallers()` to pause and resume an agent across every trigger path
- Add `setEmailTriggerConfig()` to set the alias, sender allowlist, and inbound-handling flags on an `EMAIL_RECEIVED` trigger
- Add agent-email opt-out methods `listAgentEmailOptOuts()` and `removeAgentEmailOptOut()`
- Add inbound sender blocklist methods `listBlockedEmailSenders()`, `blockEmailSender()`, `unblockEmailSender()`, and `setAutoBlockMode()`
- Add inbound-email observability methods `listInboundEmailRejections()`, `getInboundEmailStatus()`, `cancelQueuedEmailRuns()`, and `resumeInboundEmail()`
- Add email domain management: `listEmailDomains()`, `addEmailDomain()`, `removeEmailDomain()`, `verifyEmailDomain()`, `setPrimaryEmailDomain()`, `useSharedEmailDomain()`, `sendEmailDomainTestEmail()`, and `getDmarcSummary()`
- Add `getGenerationTiers()` mapping each media-generation modality and tier to its model and cost
- Add `searchDocs()` for keyword or semantic search over the Seclai documentation

### Fixed

- Return `OrganizationAlertPreferenceResponse` from `updateOrganizationAlertPreference()` instead of `unknown`, so the response fields are reachable without a cast

## [1.3.0] - 2026-06-05

### Changed

- Accept `MemoryBankAiAssistantRequest` in `aiAssistantMemoryBank()` instead of the solutions request type ([#9](https://github.com/seclai/seclai-javascript/pull/9))

### Added

- Add `getAgentAttachmentReferences()` to read an agent's static attachment-reference contract before staging uploads ([#9](https://github.com/seclai/seclai-javascript/pull/9))
- Add `downloadAgentRunAttachment()` returning the raw `Response` for a file emitted by a run step ([#9](https://github.com/seclai/seclai-javascript/pull/9))
- Add `deleteExperiment()` to soft-delete a model playground experiment ([#9](https://github.com/seclai/seclai-javascript/pull/9))
- Add `InsufficientCreditsResponse` and `InsufficientCreditsDetail` types for HTTP 402 responses ([#9](https://github.com/seclai/seclai-javascript/pull/9))
- Add `AgentRunToolCallResponse` and `ModalityRateResponse` types ([#9](https://github.com/seclai/seclai-javascript/pull/9))

## [1.2.0] - 2026-05-22

### Added

- Add `previewImportAgent()` to dry-run an agent definition import and surface unresolved entity refs ([#8](https://github.com/seclai/seclai-javascript/pull/8))
- Add agent import types, including `AgentDefinitionImportErrorResponse` with line and column positions into the canonical source echo ([#8](https://github.com/seclai/seclai-javascript/pull/8))

## [1.1.5] - 2026-04-24

### Added

- Add `listModels()` and `getModel()` for the model catalog ([#7](https://github.com/seclai/seclai-javascript/pull/7))
- Add model playground methods `listExperiments()`, `createExperiment()`, `getExperiment()`, and `cancelExperiment()` ([#7](https://github.com/seclai/seclai-javascript/pull/7))
- Add `SourceIndexMode` and model pricing types ([#7](https://github.com/seclai/seclai-javascript/pull/7))

## [1.1.4] - 2026-04-02

### Added

- Add `exportAgent()` returning a portable JSON snapshot of an agent definition ([#6](https://github.com/seclai/seclai-javascript/pull/6))

## [1.1.3] - 2026-03-27

### Changed

- Default the SSO domain, client id, and region so a profile only needs `sso_account_id`, and allow overriding each via `SECLAI_SSO_DOMAIN`, `SECLAI_SSO_CLIENT_ID`, and `SECLAI_SSO_REGION` ([#5](https://github.com/seclai/seclai-javascript/pull/5))
- Make `sso_account_id` optional when loading an SSO profile ([#5](https://github.com/seclai/seclai-javascript/pull/5))

### Added

- Export the SSO helpers `loadSsoProfile()`, `readSsoCache()`, `writeSsoCache()`, `deleteSsoCache()`, and `isTokenValid()`, plus the `DEFAULT_SSO_*` constants ([#5](https://github.com/seclai/seclai-javascript/pull/5))
- Add `GET /me` to the bundled OpenAPI spec; the corresponding `getMe()` client method arrived in 1.4.0 ([#5](https://github.com/seclai/seclai-javascript/pull/5))

## [1.1.2] - 2026-03-26

### Changed

- Update the bundled OpenAPI spec's auth descriptions to match the supported auth options ([`6d534c4`](https://github.com/seclai/seclai-javascript/commit/6d534c4))

## [1.1.1] - 2026-03-26

### Added

- Add OAuth SSO authentication with `~/.seclai/config` profiles, an on-disk token cache, and automatic refresh ([#4](https://github.com/seclai/seclai-javascript/pull/4))
- Add an `accountId` option, sent as the `X-Account-Id` header, to switch organization account context ([#4](https://github.com/seclai/seclai-javascript/pull/4))
- Add an `accessToken` option accepting either a static bearer token or a provider function called per request ([#4](https://github.com/seclai/seclai-javascript/pull/4))

## [1.1.0] - 2026-03-23

### Added

- Expand endpoint coverage to knowledge bases, memory banks, sources, source exports, embedding migrations, content, solutions, alerts, governance, evaluations, and the AI assistants ([#3](https://github.com/seclai/seclai-javascript/pull/3))
- Add `runStreamingAgent()`, an async iterator yielding every SSE event of a run ([#3](https://github.com/seclai/seclai-javascript/pull/3))
- Add `runAgentAndPoll()` for environments where SSE is impractical ([#3](https://github.com/seclai/seclai-javascript/pull/3))
- Add `requestRaw()` as a low-level escape hatch returning the raw `Response` ([#3](https://github.com/seclai/seclai-javascript/pull/3))
- Add `search()` across all resource types in an account ([#3](https://github.com/seclai/seclai-javascript/pull/3))

## [1.0.7] - 2026-01-30

### Added

- Add `uploadFileToContent()` to replace existing content with a file upload ([`729298f`](https://github.com/seclai/seclai-javascript/commit/729298f))
- Add a `metadata` option to the upload methods, sent as a JSON string form field ([`729298f`](https://github.com/seclai/seclai-javascript/commit/729298f))

### Fixed

- Export the `SourceFileUploadResponse` and `ContentFileUploadResponse` types ([`36bff73`](https://github.com/seclai/seclai-javascript/commit/36bff73))

## [1.0.6] - 2026-01-27

### Changed

- Accept a run id alone in `getAgentRun()` and `deleteAgentRun()`; the leading agent id is now an optional overload ([`fcf6ff9`](https://github.com/seclai/seclai-javascript/commit/fcf6ff9))

## [1.0.5] - 2026-01-27

### Added

- Add an `includeStepOutputs` option to `getAgentRun()` ([`795fd21`](https://github.com/seclai/seclai-javascript/commit/795fd21))

## [1.0.4] - 2026-01-27

### Changed

- Document the 200 MiB upload limit and the supported MIME types on the upload methods ([`bece917`](https://github.com/seclai/seclai-javascript/commit/bece917))

### Fixed

- Point the default base URL at `https://api.seclai.com` instead of `https://seclai.com` ([`bece917`](https://github.com/seclai/seclai-javascript/commit/bece917))

## [1.0.3] - 2026-01-13

### Fixed

- Drop the `/api` prefix from request paths so they match the deployed API ([`3d72194`](https://github.com/seclai/seclai-javascript/commit/3d72194))

## [1.0.2] - 2026-01-13

### Added

- Add `runStreamingAgentAndWait()` to block until a streaming run completes ([`b55503d`](https://github.com/seclai/seclai-javascript/commit/b55503d))

## [1.0.1] - 2026-01-12

### Added

- Add a documentation homepage link to the package metadata ([`3786d9d`](https://github.com/seclai/seclai-javascript/commit/3786d9d))
- Add a release script that stamps the version into the README ([`3786d9d`](https://github.com/seclai/seclai-javascript/commit/3786d9d))

## [1.0.0] - 2026-01-12

_Stable release. No functional changes since 0.0.1._

## [0.0.1] - 2026-01-12

_Initial release._

[1.12.0]: https://github.com/seclai/seclai-javascript/releases/tag/1.12.0
[1.11.0]: https://github.com/seclai/seclai-javascript/releases/tag/1.11.0
[1.10.0]: https://github.com/seclai/seclai-javascript/releases/tag/1.10.0
[1.9.0]: https://github.com/seclai/seclai-javascript/releases/tag/1.9.0
[1.8.0]: https://github.com/seclai/seclai-javascript/releases/tag/1.8.0
[1.7.0]: https://github.com/seclai/seclai-javascript/releases/tag/1.7.0
[1.6.1]: https://github.com/seclai/seclai-javascript/releases/tag/1.6.1
[1.6.0]: https://github.com/seclai/seclai-javascript/releases/tag/1.6.0
[1.5.0]: https://github.com/seclai/seclai-javascript/releases/tag/1.5.0
[1.4.0]: https://github.com/seclai/seclai-javascript/releases/tag/1.4.0
[1.3.0]: https://github.com/seclai/seclai-javascript/releases/tag/1.3.0
[1.2.0]: https://github.com/seclai/seclai-javascript/releases/tag/1.2.0
[1.1.5]: https://github.com/seclai/seclai-javascript/releases/tag/1.1.5
[1.1.4]: https://github.com/seclai/seclai-javascript/releases/tag/1.1.4
[1.1.3]: https://github.com/seclai/seclai-javascript/releases/tag/1.1.3
[1.1.2]: https://github.com/seclai/seclai-javascript/releases/tag/1.1.2
[1.1.1]: https://github.com/seclai/seclai-javascript/releases/tag/1.1.1
[1.1.0]: https://github.com/seclai/seclai-javascript/releases/tag/1.1.0
[1.0.7]: https://github.com/seclai/seclai-javascript/releases/tag/1.0.7
[1.0.6]: https://github.com/seclai/seclai-javascript/releases/tag/1.0.6
[1.0.5]: https://github.com/seclai/seclai-javascript/releases/tag/1.0.5
[1.0.4]: https://github.com/seclai/seclai-javascript/releases/tag/1.0.4
[1.0.3]: https://github.com/seclai/seclai-javascript/releases/tag/1.0.3
[1.0.2]: https://github.com/seclai/seclai-javascript/releases/tag/1.0.2
[1.0.1]: https://github.com/seclai/seclai-javascript/releases/tag/1.0.1
[1.0.0]: https://github.com/seclai/seclai-javascript/releases/tag/1.0.0
[0.0.1]: https://github.com/seclai/seclai-javascript/releases/tag/0.0.1

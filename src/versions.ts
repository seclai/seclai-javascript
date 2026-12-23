/**
 * Dated API versions known to this release, for use with the `apiVersion`
 * client option.
 *
 * The set is open: the API adds versions without an SDK release, and
 * {@link ApiVersion} widens to `string`, so a date newer than this release
 * knows about can be passed directly. Treat these as convenience constants
 * rather than an exhaustive list — `getApiVersion()` reports what the server
 * actually supports.
 */
export const SeclaiApiVersion = {
  V2026_07_01: "2026-07-01",
  V2026_07_27: "2026-07-27",
  V2026_08_03: "2026-08-03",
  V2026_08_21: "2026-08-21",
  V2026_09_28: "2026-09-28",
  V2026_09_30: "2026-09-30",
  V2026_10_03: "2026-10-03",
  V2026_10_05: "2026-10-05",
  V2026_10_13: "2026-10-13",
  V2026_10_16: "2026-10-16",
  V2026_10_18: "2026-10-18",
  V2026_10_19: "2026-10-19",
  V2026_10_21: "2026-10-21",
  V2026_10_28: "2026-10-28",
  V2026_11_02: "2026-11-02",
  V2026_11_04: "2026-11-04",
  V2026_11_08: "2026-11-08",
  V2026_11_09: "2026-11-09",
  V2026_11_14: "2026-11-14",
  V2026_11_19: "2026-11-19",
  V2026_12_04: "2026-12-04",
  V2026_12_05: "2026-12-05",
  /** Baseline applied to an unpinned, header-less caller. */
  Default: "2026-07-01",
  /** Newest version known to this SDK release. May lag the server. */
  Latest: "2026-12-05",
} as const;

/**
 * A dated API version. Known values autocomplete; any `YYYY-MM-DD` string still
 * typechecks, but one this release was not built against is rejected at
 * construction unless `allowUnknownApiVersion` is set.
 */
export type ApiVersion =
  | (typeof SeclaiApiVersion)[keyof typeof SeclaiApiVersion]
  // eslint-disable-next-line @typescript-eslint/ban-types
  | (string & {});

/** Every version this release was built against, oldest first. */
export const KNOWN_API_VERSIONS: readonly string[] = Object.entries(SeclaiApiVersion)
  .filter(([k]) => k.startsWith("V"))
  .map(([, v]) => v);

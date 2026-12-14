/** Mutable knobs of the mock backend. The app layer keeps them in sync with the Settings page. */
export const mockConfig = {
  latencyMs: 450,
  failureRate: 0,
};

export function setMockConfig(next) {
  Object.assign(mockConfig, next);
}

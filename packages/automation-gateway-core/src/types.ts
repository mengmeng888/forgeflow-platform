export interface DiscoveryHints {
  titleContains?: string[];
  urlContains?: string[];
}

export interface HttpRequestInput {
  method?: string;
  pathname?: string;
  query?: Record<string, string | undefined>;
  body?: unknown;
}

export interface ApiSuccessResponse<T> {
  success: true;
  code: "OK";
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  code: string;
  message: string;
  details: Record<string, unknown>;
}

export interface AutomationSendPromptResult extends Record<string, unknown> {
  response?: {
    text?: string;
  };
}

export interface AutomationDriver {
  getReadiness: (input: { discovery?: DiscoveryHints | null }) => Promise<Record<string, unknown>>;
  prepareSession: (input: Record<string, unknown>) => Promise<Record<string, unknown>>;
  sendPrompt: (input: {
    content: string;
    sessionId: string | null;
    prepare: boolean;
    discovery: unknown;
    chatMode?: string | null;
    responseRequiredPrefix: unknown;
    responseTimeoutMs: unknown;
  }) => Promise<AutomationSendPromptResult>;
}

export interface HandleTraeAutomationHttpRequestOptions {
  automationDriver?: AutomationDriver;
  automationOptions?: Record<string, unknown>;
  sessionStore?: SessionStore | null;
  debugLog?: (event: string, details?: Record<string, unknown>) => void;
}

export interface StartTraeAutomationGatewayOptions {
  host?: string;
  port?: number;
  stateDir?: string | null;
  automationDriver?: AutomationDriver;
  automationOptions?: Record<string, unknown>;
  sessionStore?: SessionStore | null;
  logger?: Pick<typeof console, "log" | "warn">;
  debug?: boolean;
}

export interface StartedTraeAutomationGateway {
  host: string;
  port: number;
  baseUrl: string;
  server: unknown;
  sessionStore: SessionStore | null;
  close: () => Promise<void>;
}

export interface SessionPublicShape {
  sessionId: string;
  status: SessionStatus;
  startedAt: string;
  lastActivityAt: string;
  responseDetected: boolean;
  error: string | null;
  responseText: string | null;
}

export enum SessionStatus {
  PREPARED = "prepared",
  RUNNING = "running",
  COMPLETED = "completed",
  FAILED = "failed",
  INTERRUPTED = "interrupted",
}

export interface SessionRecord extends SessionPublicShape {
  updatedAt: string;
  responseText: string | null;
  requestFingerprint: string | null;
  target: Record<string, unknown> | null;
  completedAt: string | null;
}

export interface CreateSessionStoreOptions {
  now?: () => string;
  randomUUID?: () => string;
}

export interface CreateSessionParams {
  sessionId?: string;
  requestFingerprint?: string | null;
  target?: Record<string, unknown> | null;
}

export interface MarkCompletedResult {
  responseText: string;
}

export interface TouchActivityDetails {
  responseDetected?: boolean;
}

export interface SessionListFilter {
  status?: SessionStatus;
}

export interface SessionStore {
  load: () => Map<string, SessionRecord>;
  save: () => void;
  create: (params?: CreateSessionParams) => SessionPublicShape;
  get: (sessionId: string) => SessionPublicShape | null;
  getInternal: (sessionId: string) => SessionRecord | null;
  update: (sessionId: string, updates: Partial<SessionRecord>) => SessionPublicShape | null;
  markRunning: (sessionId: string) => SessionPublicShape | null;
  markCompleted: (sessionId: string, result: MarkCompletedResult) => SessionPublicShape | null;
  markFailed: (sessionId: string, error: string) => SessionPublicShape | null;
  release: (sessionId: string) => boolean;
  touchActivity: (sessionId: string, details?: TouchActivityDetails) => SessionPublicShape | null;
  list: (filter?: SessionListFilter) => SessionPublicShape[];
  prune: (ttlMs?: number) => number;
  getStateFilePath: () => string;
}

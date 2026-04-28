# OpenClaw Native Dashboard Interface Dictionary

## Executive summary

The native OpenClaw dashboard is a single-page application that is served by the gateway itself and mounted either at `/` or at `gateway.controlUi.basePath`. The backend does **not** expose one HTTP endpoint per dashboard screen. Instead, almost every screen is a client-side route handled by the SPA router, while the gateway only special-cases a small set of HTTP paths: the bootstrap JSON path (`/__openclaw/control-ui-config.json`), avatar and assistant-media helpers, static assets, and a few non-UI exclusions such as probe routes and plugin/API paths. Unknown non-asset UI paths fall back to `index.html`. citeturn15view0turn15view1turn15view2

The dashboard’s real control plane is a **WebSocket RPC protocol**, not REST. The browser client opens a WebSocket to the gateway root or base path, sends `req` frames with a `method` and `params`, receives `res` frames, and subscribes implicitly to named `event` frames such as `chat`, `sessions.changed`, `presence`, `exec.approval.requested`, and `update.available`. This WS-first design is the single most important compatibility requirement for any replacement dashboard. citeturn17view2turn20view8turn15view4turn21view3

At the frontend level, the route registry is explicit and compact: `chat`, `overview`, `channels`, `instances`, `sessions`, `usage`, `cron`, `agents`, `skills`, `nodes`, `config`, `communications`, `appearance`, `automation`, `infrastructure`, `aiAgents`, `debug`, `logs`, and `dreams`, with an alias from `/dreams` to `/dreaming`, and `/` resolving to the `chat` tab. Those names should be treated as the canonical navigation vocabulary for a compatible replacement. citeturn13view0

For replacement work, the cleanest mental model is this:

1. **Bootstrap over HTTP**: fetch `/__openclaw/control-ui-config.json`.
2. **Authenticate**: send `Authorization: Bearer ...` for bootstrap/media reads when needed, using device token, shared token, or password.
3. **Connect over WebSocket**: send a `connect` request frame with protocol/client/auth/device metadata.
4. **Drive the UI by method families**: `chat.*`, `sessions.*`, `config.*`, `cron.*`, `agents.*`, `skills.*`, `channels.*`, `device.*`, `node.*`, and approval events.
5. **Treat config tabs as schema-driven views** over the same `config.get` / `config.schema` / `config.patch` / `config.apply` backend surface. citeturn18view2turn16view2turn17view2turn20view8turn18view9turn20view2

The gateway default port remains `18789`, and the helper that prints operator links resolves the default local UI URL to `http://127.0.0.1:18789/` and the WS endpoint to `ws://127.0.0.1:18789`. citeturn15view11turn21view1

## Surface architecture

The two files that define the dashboard contract most directly are `src/gateway/control-ui.ts` and `src/gateway/control-ui-contract.ts`. The contract file defines the bootstrap path and the bootstrap payload shape. The HTTP handler file then enforces four behaviors: classify whether a request belongs to the Control UI, serve bootstrap JSON, serve special media/avatar helpers, and serve SPA/static files with an `index.html` fallback. citeturn15view7turn15view1turn15view0

### Core serving model

The backend classification rules are:

- When `basePath` is empty, `/health`, `/healthz`, `/ready`, and `/readyz` stay outside the SPA.
- `/plugins` and `/api` also stay outside the SPA.
- `/ui` is explicitly treated as not found when the Control UI is root-mounted.
- Read-only methods are allowed to hit the Control UI surface; non-read methods are excluded.
- When `basePath` is non-empty, requests to the exact base path redirect to `basePath/`.
- Unknown non-asset UI paths resolve to `index.html`, while missing static assets with recognized extensions return `404`. citeturn15view0turn15view1

### Transport model

The gateway WebSocket protocol has three top-level frame shapes:

- `RequestFrame`: `{ type: "req", id, method, params? }`
- `ResponseFrame`: `{ type: "res", id, ok, payload?, error? }`
- `EventFrame`: `{ type: "event", event, payload?, seq?, stateVersion? }`

The `connect` handshake includes protocol bounds, client metadata, role, scopes, device identity, auth material, capabilities, locale, and user agent; the successful `hello-ok` response returns protocol version, server info, feature lists, snapshot, auth info, and policy limits. citeturn20view8turn17view2

### Replacement-dashboard implication

A replacement dashboard should treat HTTP as a thin bootstrap/static layer and treat WS RPC as the authoritative data plane. Reproducing routes without reproducing frame semantics, event sequencing, auth candidate behavior, and config-schema lookups will produce a visually similar dashboard that is not functionally compatible. citeturn18view2turn17view2turn20view8turn15view3

## Frontend routes and served files

### Frontend route registry

The route registry is defined in `ui/src/ui/navigation.ts`. The route-to-tab mapping is explicit and stable enough to serve as the public navigation vocabulary for a replacement dashboard. Source line references below are from the examined file copy. citeturn13view0

| Route path | Tab key | Definition | Example value | Primary frontend files | Primary backend dependencies | Source path:lines |
|---|---|---|---|---|---|---|
| `/` | `chat` | Root path resolves to chat | `/` | `ui/src/ui/navigation.ts`, `ui/src/ui/app.ts`, `ui/src/ui/controllers/chat.ts` | `connect`, `chat.history`, `chat.send`, `chat.abort`, `agent.identity.get` | `ui/src/ui/navigation.ts:96-131` |
| `/chat` | `chat` | Primary conversational screen | `/chat` | same as above | same as above | `navigation.ts:42-59` |
| `/overview` | `overview` | Control overview tab | `/overview` | `navigation.ts`, `app-render.ts`, overview views | health/presence/event surfaces | `navigation.ts:42-59` |
| `/channels` | `channels` | Channel status and login flows | `/channels` | `controllers/channels.ts` | `channels.status`, `channels.logout`, `web.login.start`, `web.login.wait` | `navigation.ts:42-59` |
| `/instances` | `instances` | Runtime/presence instance view | `/instances` | `app.ts`, `app-render.ts` | presence/status surfaces; partially resolved | `navigation.ts:42-59` |
| `/sessions` | `sessions` | Session registry and maintenance | `/sessions` | `controllers/sessions.ts` | `sessions.list`, `sessions.patch`, `sessions.delete`, compaction methods | `navigation.ts:42-59` |
| `/usage` | `usage` | Usage and cost analytics | `/usage` | `controllers/usage.ts` | `sessions.usage`, `usage.cost`, `sessions.usage.timeseries`, `sessions.usage.logs` | `navigation.ts:42-59` |
| `/cron` | `cron` | Scheduled agent jobs | `/cron` | `controllers/cron.ts` | `cron.status`, `cron.list`, `cron.add`, `cron.update`, `cron.remove`, `cron.run`, `cron.runs`, `models.list`, `channels.status` | `navigation.ts:42-59` |
| `/agents` | `agents` | Agent inventory and agent-local assets | `/agents` | `controllers/agents.ts`, `agent-files.ts`, `agent-identity.ts`, `agent-skills.ts` | `agents.list`, `agents.files.*`, `agent.identity.get`, `skills.status`, `tools.catalog`, `tools.effective` | `navigation.ts:42-59` |
| `/skills` | `skills` | Skills marketplace and status UI | `/skills` | `controllers/skills.ts` | `skills.status`, `skills.search`, `skills.detail`, `skills.install`, `skills.update` | `navigation.ts:42-59` |
| `/nodes` | `nodes` | Node pairing and node ops | `/nodes` | `controllers/nodes.ts` | `node.list`; other node methods are present server-side | `navigation.ts:42-59` |
| `/config` | `config` | General config editor | `/config` | `controllers/config.ts` | `config.get`, `config.schema`, `config.schema.lookup`, `config.patch`, `config.apply`, `config.set`, `config.openFile`, `update.run` | `navigation.ts:42-59` |
| `/communications` | `communications` | Config subsection route | `/communications` | `app.ts`, config views | shared `config.*` surface | `navigation.ts:42-59` |
| `/appearance` | `appearance` | Config subsection route | `/appearance` | `app.ts`, config views | shared `config.*` surface | `navigation.ts:42-59` |
| `/automation` | `automation` | Config subsection route | `/automation` | `app.ts`, config views | shared `config.*` surface | `navigation.ts:42-59` |
| `/infrastructure` | `infrastructure` | Config subsection route | `/infrastructure` | `app.ts`, config views | shared `config.*` surface | `navigation.ts:42-59` |
| `/ai-agents` | `aiAgents` | Config subsection route | `/ai-agents` | `app.ts`, config views | shared `config.*` surface | `navigation.ts:42-59` |
| `/debug` | `debug` | Debug tab | `/debug` | `app.ts`, debug views | partially resolved | `navigation.ts:42-59` |
| `/logs` | `logs` | Log tail viewer | `/logs` | `controllers/logs.ts` | `logs.tail` | `navigation.ts:42-59` |
| `/dreaming` | `dreams` | Dreaming/memory tools tab | `/dreaming` | `controllers/dreaming.ts` | `doctor.memory.*`, `wiki.*`, `config.patch`, `config.schema.lookup` | `navigation.ts:42-59` |
| `/dreams` | alias to `dreams` | Backward-compatible alias | `/dreams` | `navigation.ts` | same as `/dreaming` | `navigation.ts:61-67` |

The route groups are `chat`, `control`, `agent`, and `settings`; the dashboard icon names are also assigned per-tab in the same file. citeturn13view0

### Local frontend files served by the gateway

The gateway serves a built Control UI root and treats `index.html` as the SPA shell. The source-side entrypoints and their roles are:

| File | Role | Key identifiers / names | Notes |
|---|---|---|---|
| `ui/index.html` | SPA shell | `<openclaw-app>`, manifest link, favicon links | Includes theme bootstrap script and `<script type="module" src="/src/main.ts">` in dev source |
| `ui/src/main.ts` | JS entrypoint | service worker registration logic | Registers `./sw.js` in production |
| `ui/src/ui/app.ts` | root custom element | `openclaw-app` | Holds the main dashboard state surface |
| `ui/src/ui/app-render.ts` | render/composition layer | tab rendering and per-tab UI composition | Large rendering surface |
| `ui/src/ui/navigation.ts` | route registry | `TAB_GROUPS`, `Tab`, `TAB_PATHS`, `PATH_ALIASES` | Canonical UI route names |
| `ui/src/ui/gateway.ts` | browser transport | `GatewayBrowserClient` | WS client and connect/request/event logic |
| `ui/src/ui/controllers/*.ts` | screen-specific data adapters | one controller module per domain | Most network calls originate here |
| `ui/public/*` | static public assets | icons, manifest, service worker | Production static files are served from built output |

The gateway serves static files with these recognized extensions: `.js`, `.css`, `.json`, `.map`, `.svg`, `.png`, `.jpg`, `.jpeg`, `.gif`, `.webp`, `.ico`, `.txt`, and `.webmanifest`. Missing files with those extensions return `404`; everything else can fall back to `index.html`. citeturn16view6turn16view5turn19view2turn19view3turn15view1

### UI component identifiers and query parameters

The strongest component identifier is the root custom element `openclaw-app`. Important UI-state identifiers exposed in `app.ts` include `tab`, `agentsPanel`, `configFormMode`, `communicationsFormMode`, `appearanceFormMode`, `automationFormMode`, `infrastructureFormMode`, `aiAgentsFormMode`, `sessionsSortColumn`, `usageChartMode`, and `usageTimeZone`. Those are state/property names rather than DOM IDs, but they are the real semantic identifiers the UI is built around. citeturn19view2

The confirmed query-parameter surface is small:

| Name | Data type | Example | Definition / usage context | Dependencies | Source path:lines |
|---|---|---|---|---|---|
| `onboarding` | string-to-boolean | `?onboarding=1` | Enables onboarding mode in the root app | `ui/src/ui/app.ts` | `app.ts:124-135` |
| `token` | string | `?token=...` | Optional query-token fallback for assistant media reads only | `src/gateway/control-ui.ts` auth helpers | `control-ui.ts:232-262` |
| `source` | string | `?source=file:///tmp/x.png` | Assistant-media source locator | assistant-media helper | `control-ui.ts:475-487` |
| `meta` | string flag | `?meta=1` | Return metadata rather than the file/avatar body | avatar + assistant-media helper paths | `control-ui.ts:484-487`, `594-608` |

The Control UI bootstrap also retries with alternate auth candidates in a specific order: `hello.auth.deviceToken`, then `settings.token`, then `password`, each converted into a `Bearer` header candidate. citeturn16view2turn16view4turn16view6

## Gateway paths and backend handlers

### HTTP path inventory

The following table separates **UI-serving paths** from **co-located gateway HTTP paths** that a replacement dashboard must not shadow.

| Path / pattern | Type | Definition | Example | Backend handler | Source path:lines |
|---|---|---|---|---|---|
| `/` or `<basePath>/` | UI SPA root | UI shell entry; redirects to trailing slash when mounted on subpath | `/`, `/openclaw/` | `handleControlUiHttpRequest` | `control-ui-routing.ts:34-49`, `control-ui.ts:720-752` |
| `<basePath>/__openclaw/control-ui-config.json` | UI bootstrap JSON | Returns assistant identity, serverVersion, localMediaPreviewRoots, embed policy | `/__openclaw/control-ui-config.json` | `handleControlUiHttpRequest` | `control-ui-contract.ts:1-17`, `control-ui.ts:756-809` |
| `<basePath>/avatar/:agentId` | UI helper | Serves resolved avatar or avatar metadata via `meta=1` | `/avatar/main` | `handleControlUiAvatarRequest` | `control-ui-shared.ts:6-28`, `control-ui.ts:545-610` |
| `<basePath>/__openclaw__/assistant-media` | UI helper | Serves local assistant media, or availability metadata via `meta=1` | `/__openclaw__/assistant-media?source=...` | `handleControlUiAssistantMediaRequest` | `control-ui.ts:58`, `441-539` |
| `<basePath>/assets/*` | static assets | Built JS/CSS/media/json bundles | `/assets/index-abc.js` | static file resolver in `handleControlUiHttpRequest` | `control-ui.ts:850-920` |
| `*.js/*.css/*.json/*.map/*.svg/*.png/*.jpg/*.jpeg/*.gif/*.webp/*.ico/*.txt/*.webmanifest` | static asset file classes | Recognized static types; missing files return 404, not SPA fallback | `manifest.webmanifest` | static file resolver | `control-ui.ts:81-135`, `901-908` |
| `/health`, `/healthz`, `/ready`, `/readyz` | non-UI probe | Must remain outside root-mounted SPA | `/readyz` | gateway HTTP probe handling | `control-ui-routing.ts:9-29`, `server-http.ts:200-205` |
| `/api`, `/plugins` | non-UI exclusions | Excluded from SPA routing | `/plugins/foo/bar` | plugin/API routing | `control-ui-routing.ts:29-33` |
| `/ui` when root-mounted | blocked path | Explicit 404 when Control UI owns `/` | `/ui` | Control UI classifier | `control-ui-routing.ts:17-23` |
| `/v1/models` | non-UI HTTP API | Models surface | `/v1/models` | `models-http.ts` stage | `server-http.ts:245-247`, `1024-1036` |
| `/v1/embeddings` | non-UI HTTP API | Embeddings HTTP API | `/v1/embeddings` | `embeddings-http.ts` stage | `server-http.ts:249-251`, `1011-1023` |
| `/v1/chat/completions` | non-UI HTTP API | OpenAI-compatible chat completions | `/v1/chat/completions` | `openai-http.ts` stage | `server-http.ts:253-255`, `1050-1061` |
| `/v1/responses` | non-UI HTTP API | Responses API surface | `/v1/responses` | `openresponses-http.ts` stage | `server-http.ts:257-259`, `1037-1048` |
| `/tools/invoke` | non-UI HTTP API | direct tools HTTP invoke | `/tools/invoke` | `tools-invoke-http.ts` stage | `server-http.ts:261-263`, `998-1010` |
| `/sessions/:key/history` | non-UI HTTP API | session history HTTP view | `/sessions/demo/history` | `sessions-history-http.ts` stage | `server-http.ts:269-270`, `985-997` |
| `/sessions/:key/kill` | non-UI HTTP API | terminate session | `/sessions/demo/kill` | `session-kill-http.ts` stage | `server-http.ts:265-266`, `972-984` |
| `A2UI_PATH` | non-UI canvas path | A2UI HTTP surface; exact literal not confirmed in reviewed files | — | `handleA2uiHttpRequest` | `server-http.ts:11`, `273-275`, `1087-1090` |
| `CANVAS_WS_PATH` | non-UI WS path | canvas websocket path; exact literal not confirmed in reviewed files | — | canvas upgrade | `server-http.ts:11`, `1235-1254` |
| `VOICECLAW_REALTIME_PATH` | non-UI WS path | voice realtime websocket path; exact literal not confirmed in reviewed files | — | voice realtime upgrade | `server-http.ts:79`, `1257-1280` |

The important replacement-dashboard rule is simple: only a very small HTTP surface is “dashboard-native”; almost everything interactive after load goes through the WebSocket method bus. citeturn15view1turn15view2turn15view0turn21view1

### Frontend route to backend handler mapping

This is the most important route/handler crosswalk for a replacement UI.

| Frontend route | Primary frontend controller(s) | Primary method names | Backend handler module |
|---|---|---|---|
| `/chat` | `chat.ts`, `assistant-identity.ts` | `chat.history`, `chat.send`, `chat.abort`, `agent.identity.get` | `server-methods/chat.ts`, `server-methods/agent.ts` |
| `/channels` | `channels.ts` | `channels.status`, `channels.logout`, `web.login.start`, `web.login.wait` | `server-methods/channels.ts`, `server-methods/web.ts` |
| `/sessions` | `sessions.ts` | `sessions.list`, `sessions.patch`, `sessions.delete`, `sessions.subscribe`, compaction methods | `server-methods/sessions.ts` |
| `/usage` | `usage.ts` | `sessions.usage`, `usage.cost`, `sessions.usage.timeseries`, `sessions.usage.logs` | `server-methods/usage.ts` |
| `/cron` | `cron.ts` | `cron.status`, `cron.list`, `cron.add`, `cron.update`, `cron.remove`, `cron.run`, `cron.runs`, `models.list`, `channels.status` | `server-methods/cron.ts`, `server-methods/models.ts`, `server-methods/channels.ts` |
| `/agents` | `agents.ts`, `agent-files.ts`, `agent-identity.ts`, `agent-skills.ts` | `agents.list`, `agents.files.*`, `agent.identity.get`, `skills.status`, `tools.catalog`, `tools.effective` | `server-methods/agents.ts`, `server-methods/agent.ts`, `server-methods/skills.ts`, `server-methods/tools-catalog.ts`, `server-methods/tools-effective.ts` |
| `/skills` | `skills.ts` | `skills.status`, `skills.search`, `skills.detail`, `skills.install`, `skills.update` | `server-methods/skills.ts` |
| `/nodes` | `nodes.ts` | `node.list` | `server-methods/nodes.ts` |
| `/config` and config subroutes | `config.ts`, `dreaming.ts` | `config.get`, `config.schema`, `config.schema.lookup`, `config.patch`, `config.apply`, `config.set`, `config.openFile`, `update.run` | `server-methods/config.ts`, `server-methods/update.ts` |
| `/logs` | `logs.ts` | `logs.tail` | `server-methods/logs.ts` |
| `/dreaming` | `dreaming.ts` | `doctor.memory.*`, `wiki.*`, plus `config.patch` / `config.schema.lookup` | `server-methods/doctor.ts`, plus config handlers |

The handler modules above are aggregated into `coreGatewayHandlers` in `src/gateway/server-methods.ts`; the canonical method name inventory lives in `src/gateway/server-methods-list.ts`. citeturn15view3turn15view4turn18view0turn18view7turn18view8turn18view9turn18view10turn18view11turn18view12turn18view13turn23view0turn23view1turn23view2turn23view5

### Route-to-handler diagram

```mermaid
flowchart LR
  Browser["Browser at / or <basePath>/"] --> Bootstrap["GET /__openclaw/control-ui-config.json"]
  Browser --> Avatar["GET /avatar/:agentId?meta=1"]
  Browser --> Media["GET /__openclaw__/assistant-media?source=...&meta=1"]
  Browser --> Static["GET static assets / assets/* / index.html fallback"]
  Browser --> WS["WebSocket to ws://host:18789<basePath>"]

  WS --> Connect["connect"]
  Connect --> Hello["hello-ok"]

  WS --> Chat["chat.history / chat.send / chat.abort"]
  WS --> Sessions["sessions.*"]
  WS --> Config["config.* / update.run"]
  WS --> Agents["agents.* / agent.identity.get"]
  WS --> Skills["skills.* / tools.* / models.list"]
  WS --> Channels["channels.* / web.login.*"]
  WS --> Cron["cron.*"]
  WS --> Nodes["node.* / device.*"]
  WS --> Dreaming["doctor.memory.* / wiki.*"]
```

This reflects the split implemented across `control-ui.ts`, `server-http.ts`, `server-methods.ts`, and the frontend controllers. citeturn15view1turn15view2turn15view3turn18view0turn18view7turn23view5

## Protocol and data dictionary

### WebSocket frame, auth, and bootstrap dictionary

| Name | Definition | Data type | Example | Usage context | Dependencies | Source path:lines |
|---|---|---|---|---|---|---|
| `connect` | Initial WS request method | method name | `"connect"` | Sent automatically by `GatewayBrowserClient.start()` | `ConnectParams`, auth/device identity | `frames.ts:20-70`, `gateway.ts:112-161` |
| `RequestFrame.type` | request discriminator | literal string | `"req"` | WS request envelope | `id`, `method`, `params` | `frames.ts:139-147` |
| `ResponseFrame.type` | response discriminator | literal string | `"res"` | WS response envelope | `id`, `ok`, `payload`, `error` | `frames.ts:149-158` |
| `EventFrame.type` | event discriminator | literal string | `"event"` | WS event envelope | `event`, `payload`, `seq`, `stateVersion` | `frames.ts:160-168` |
| `client.id` | client identity | string enum | control UI client ID | sent in `connect.client` | client-info constants | `frames.ts:24-35`, `gateway.ts:282-293` |
| `client.mode` | client mode | string enum | webchat mode | sent in `connect.client` | client-info constants | `frames.ts:24-35`, `gateway.ts:282-293` |
| `role` | requested gateway role | string | `"operator"` | browser UI requests operator privileges | scope validation | `gateway.ts:136-161` |
| `scopes` | requested operator scopes | string[] | `["operator.read","operator.write"]` | browser connect policy | method auth / event scopes | `gateway.ts:136-161`, `server-broadcast.ts` |
| `auth.token` | shared gateway token | string | `"abc123"` | WS auth and HTTP bootstrap/media auth | gateway auth mode = token | `frames.ts:55-65`, `control-ui-auth.ts` |
| `auth.password` | shared gateway password | string | `"hunter2"` | alternate auth mode | gateway auth mode = password | `frames.ts:55-65`, `control-ui-auth.ts` |
| `auth.deviceToken` | device-scoped token | string | `"dt_xxx"` | preferred Control UI auth candidate | bootstrap/media and reconnect | `frames.ts:55-65`, `control-ui-auth.ts`, `gateway.ts` |
| `device` | signed device identity bundle | object | `{id,publicKey,signature,signedAt,nonce}` | secure-context Control UI auth | cryptographic device auth | `frames.ts:43-54`, `gateway.ts` |
| `hello-ok` | successful connect response | object | `{ type:"hello-ok", protocol:3, ... }` | establishes server capabilities | snapshot/auth/policy | `frames.ts:72-126`, `gateway.ts:112-135` |
| `features.methods` | advertised methods | string[] | `["chat.send","sessions.list"]` | client feature detection | server method inventory | `frames.ts:83-89`, `server-methods-list.ts` |
| `features.events` | advertised events | string[] | `["chat","sessions.changed"]` | client feature detection | server event inventory | `frames.ts:83-89`, `server-methods-list.ts` |
| `policy.maxPayload` | payload ceiling | integer | `1048576` | client/server size policy | transport safety | `frames.ts:116-123` |
| `policy.tickIntervalMs` | heartbeat cadence | integer | `5000` | reconnect/heartbeat logic | event transport | `frames.ts:116-123` |
| `CONTROL_UI_BOOTSTRAP_CONFIG_PATH` | bootstrap helper path | string | `"/__openclaw/control-ui-config.json"` | HTTP bootstrap JSON | ControlUiBootstrapConfig | `control-ui-contract.ts:1-17` |
| `ControlUiBootstrapConfig.basePath` | mounted UI prefix | string | `""`, `"/openclaw"` | frontend route normalization | bootstrap fetch logic | `control-ui-contract.ts:5-17`, `control-ui-bootstrap.ts` |
| `assistantName` | assistant display name | string | `"OpenClaw"` | header/avatar display | assistant identity | same |
| `assistantAvatar` | assistant avatar URL/value | string | `"/avatar/main"` | header/chat avatar | avatar helper | same |
| `serverVersion` | gateway version string | string | `"x.y.z"` | version banner / client version alignment | runtime version | same |
| `localMediaPreviewRoots` | allowed local roots | string[] | `["~/Desktop"]` | preview sandbox and local file gating | assistant-media helper | same |
| `embedSandbox` | iframe/embed policy | enum | `"strict"`, `"scripts"`, `"trusted"` | local embed security policy | gateway.controlUi.embedSandbox | same |
| `allowExternalEmbedUrls` | absolute external embed toggle | boolean | `false` | allow/disallow external embeds | gateway.controlUi.allowExternalEmbedUrls | same |

These names are the “must preserve” contract for transport compatibility. A replacement dashboard can change presentation freely, but it should not change these transport names if it intends to interoperate with the existing gateway. citeturn20view8turn17view2turn15view7turn18view2turn16view2

### Method families and field names

The method inventory below groups similar RPC names by domain. Request/result field examples are drawn from the schema files and frontend controller call sites.

| Method family | Method names | Key request field names | Key response / payload field names | Backend handler | Dependencies |
|---|---|---|---|---|---|
| Chat | `chat.history`, `chat.send`, `chat.abort` | `sessionKey`, `message`, `thinking`, `deliver`, `attachments`, `timeoutMs`, `idempotencyKey`, `runId` | history returns `messages`, `thinkingLevel`; chat events carry `runId`, `sessionKey`, `seq`, `state`, `message`, `errorMessage`, `errorKind`, `usage`, `stopReason` | `server-methods/chat.ts` | session keying, WS event stream |
| Sessions | `sessions.list`, `sessions.subscribe`, `sessions.messages.subscribe`, `sessions.patch`, `sessions.delete`, `sessions.compaction.*`, `sessions.usage*` | `limit`, `activeMinutes`, `includeGlobal`, `includeUnknown`, `search`, `key`, `checkpointId`, `label`, `thinkingLevel`, `responseUsage`, `execNode`, `model`, `startDate`, `endDate`, `mode`, `utcOffset` | list/preview/session row fields; compaction result fields `ok`, `key`, `checkpoints`, `checkpoint`; usage surfaces return aggregated session/cost/time-series data | `server-methods/sessions.ts`, `server-methods/usage.ts` | session store, analytics |
| Config | `config.get`, `config.schema`, `config.schema.lookup`, `config.set`, `config.apply`, `config.patch`, `config.openFile`, `update.run` | `raw`, `baseHash`, `sessionKey`, `deliveryContext`, `note`, `restartDelayMs`, `path`, `timeoutMs` | config snapshot fields `path`, `exists`, `raw`, `hash`, `valid`, `config`, `issues`; schema fields `schema`, `uiHints`, `version`, `generatedAt`; lookup fields `children`, `hintPath` | `server-methods/config.ts`, `server-methods/update.ts` | config file + schema generation |
| Agents | `agents.list`, `agents.files.list`, `agents.files.get`, `agents.files.set`, `agent.identity.get` | `agentId`, `name`, `content`, `sessionKey` | `defaultId`, `mainKey`, `scope`, `agents`; file results `workspace`, `files`, `file`; identity fields `agentId`, `name`, `avatar`, `avatarSource`, `avatarStatus`, `emoji` | `server-methods/agents.ts`, `server-methods/agent.ts` | agent registry/workspaces |
| Tools / Skills / Models | `tools.catalog`, `tools.effective`, `skills.status`, `skills.search`, `skills.detail`, `skills.install`, `skills.update`, `models.list` | `agentId`, `sessionKey`, `includePlugins`, `query`, `limit`, `slug`, `skillKey`, `enabled`, `apiKey`, `env`, `source`, `version`, `force` | tool catalog: `profiles`, `groups`; tools effective: `profile`, `groups`; skills search: `results`; skill status: `workspaceDir`, `managedSkillsDir`, `skills`; model list: `models[]` | `server-methods/tools-catalog.ts`, `tools-effective.ts`, `skills.ts`, `models.ts` | agent config, skills marketplace |
| Channels / web login / talk | `channels.status`, `channels.start`, `channels.logout`, `web.login.start`, `web.login.wait`, `talk.config`, `talk.realtime.session`, `talk.speak`, `talk.mode` | `probe`, `timeoutMs`, `channel`, `accountId`, `force`, `currentQrDataUrl`, `includeSecrets`, `sessionKey`, `provider`, `voice`, `text`, `voiceId`, `modelId` | channel snapshot fields `channelOrder`, `channelLabels`, `channels`, `channelAccounts`; login wait returns QR/auth state; talk result returns `clientSecret`, `audioBase64`, `mimeType`, `fileExtension` | `server-methods/channels.ts`, `web.ts`, `talk.ts` | channel adapters, realtime talk providers |
| Cron | `cron.status`, `cron.list`, `cron.add`, `cron.update`, `cron.remove`, `cron.run`, `cron.runs` | job fields include `schedule`, `payload`, `delivery`, `id`, `enabled`, `mode`, plus list filters/pagination | `enabled`, `jobs`, `nextWakeAtMs`; list result `jobs`, `total`, `offset`, `nextOffset`, `hasMore`; runs result `entries`, `deliveryStatus`, `usage` | `server-methods/cron.ts` | cron scheduler, models, channels |
| Devices / Nodes | `device.pair.*`, `device.token.*`, `node.pair.*`, `node.list`, `node.describe`, `node.pending.*`, `node.invoke`, `node.invoke.result`, `node.event` | `requestId`, `deviceId`, `role`, `scopes`, `nodeId`, `displayName`, `command`, `params`, `timeoutMs`, `idempotencyKey`, `ids`, `type`, `priority`, `expiresInMs`, `event`, `payload` | pairing/event payloads, pending drain items, invoke result `ok`, `payload`, `error.code`, `error.message` | `server-methods/devices.ts`, `nodes.ts`, `nodes-pending.ts` | pairing registry, node bus |
| Approvals | `exec.approvals.get`, `exec.approvals.set`, `exec.approvals.node.get`, `exec.approvals.node.set`, `exec.approval.*`, `plugin.approval.*` | request/resolve names; queue items parsed as `id`, `request`, `createdAtMs`, `expiresAtMs`, `decision`, `resolvedBy` | approval event payloads for exec and plugin approvals | `server-methods/exec-approvals.ts`, `plugin-approval.ts` | approval workflow / operator scopes |
| Dreaming / memory | `doctor.memory.status`, `doctor.memory.dreamDiary`, `doctor.memory.backfillDreamDiary`, `doctor.memory.resetDreamDiary`, `doctor.memory.resetGroundedShortTerm`, `doctor.memory.repairDreamingArtifacts`, `doctor.memory.dedupeDreamDiary`, `wiki.importInsights`, `wiki.palace` | mostly `{}` from the dashboard, plus follow-on `config.patch` and `config.schema.lookup` | status payloads, diary payloads, action payloads like `archiveDir`, wiki insight/memory payloads | `server-methods/doctor.ts` plus config handlers | memory/dreaming subsystem |

The canonical top-level method inventory is declared in `src/gateway/server-methods-list.ts`, while the frontend usage of those names is spread across controller modules under `ui/src/ui/controllers`. citeturn15view4turn18view0turn18view7turn18view8turn18view9turn18view10turn18view11turn18view12turn18view13turn23view0turn23view1turn23view2turn23view5turn20view0turn20view1turn20view2turn20view3turn20view4turn20view5turn20view6turn20view7

### Events and effective WebSocket topics

OpenClaw does not use topic namespaces beyond the event names inside `EventFrame.event`. Those names are its effective WebSocket topics.

| Event / topic name | Definition | Data type | Example | Usage context | Dependencies | Source |
|---|---|---|---|---|---|---|
| `connect.challenge` | connection bootstrap event | string event name | `"connect.challenge"` | handshake sequence | connect/auth flow | `server-methods-list.ts:149-175` |
| `agent` | agent output/event stream | string event name | `"agent"` | generic agent stream | agent execution | same |
| `chat` | chat run stream events | string event name | `"chat"` | delta/final/error messages | chat handlers | same |
| `session.message` | session transcript message event | string event name | `"session.message"` | session live updates | sessions + read scopes | same |
| `session.tool` | session tool event | string event name | `"session.tool"` | tool stream UI | sessions + read scopes | same |
| `sessions.changed` | session registry changed | string event name | `"sessions.changed"` | sessions list invalidation | read scopes | same |
| `presence` | presence updates | string event name | `"presence"` | instances/presence tab | presence state version | same |
| `tick` | periodic heartbeat tick | string event name | `"tick"` | keepalive | policy tickIntervalMs | same |
| `talk.mode` | talk mode changed | string event name | `"talk.mode"` | realtime voice state | talk feature | same |
| `shutdown` | gateway shutdown warning | string event name | `"shutdown"` | UI restart banners | shutdown notice | same |
| `health` | health snapshot changed | string event name | `"health"` | overview/debug | health versioning | same |
| `heartbeat` | heartbeat event | string event name | `"heartbeat"` | status display | gateway heartbeat | same |
| `cron` | cron activity | string event name | `"cron"` | cron tab refresh | cron engine | same |
| `node.pair.requested` / `node.pair.resolved` | node pairing workflow | string event names | — | nodes tab | pairing scopes | same |
| `node.invoke.request` | node command request | string event name | — | node invoke workflow | nodes | same |
| `device.pair.requested` / `device.pair.resolved` | device pairing workflow | string event names | — | devices UI | pairing scopes | same |
| `voicewake.changed` / `voicewake.routing.changed` | voicewake settings changed | string event names | — | voicewake UI | voicewake | same |
| `exec.approval.requested` / `exec.approval.resolved` | exec approval workflow | string event names | — | approval queue | approvals scope | same |
| `plugin.approval.requested` / `plugin.approval.resolved` | plugin approval workflow | string event names | — | approval queue | approvals scope | same |
| `update.available` | update notification | string event name | `"update.available"` | version/update UI | update payload | `events.ts`, `server-methods-list.ts` |

A crucial implementation detail for replacements: some events are scope-gated. The broadcaster enforces extra operator scopes for `exec.approval.*`, device/node pairing events, and session read events such as `sessions.changed`, `session.message`, and `session.tool`. citeturn15view4turn21view2turn21view3

### Config keys, env vars, and enums

The config and environment surface relevant to the dashboard is concentrated in `src/config/types.gateway.ts` and `.env.example`.

| Name | Category | Data type | Example | Definition / usage context |
|---|---|---|---|---|
| `gateway.port` | config key | number | `18789` | multiplexed port for gateway WS + HTTP |
| `gateway.mode` | config key | enum | `"local"` / `"remote"` | whether local gateway starts or remote mode is used |
| `gateway.bind` | config key | enum | `"loopback"`, `"lan"`, `"tailnet"` | bind policy |
| `gateway.customBindHost` | config key | string | `"192.168.1.10"` | bind host for custom mode |
| `gateway.controlUi.enabled` | config key | boolean | `true` | enable/disable served Control UI |
| `gateway.controlUi.basePath` | config key | string | `"/openclaw"` | UI mount prefix |
| `gateway.controlUi.root` | config key | string | `"/srv/control-ui"` | static asset root override |
| `gateway.controlUi.embedSandbox` | config key | enum | `"strict"`, `"scripts"`, `"trusted"` | hosted embed policy |
| `gateway.controlUi.allowExternalEmbedUrls` | config key | boolean | `false` | allow absolute external embed URLs |
| `gateway.controlUi.allowedOrigins` | config key | string[] | `["https://ui.example.com"]` | allowed browser origins for UI/webchat WS |
| `gateway.controlUi.dangerouslyAllowHostHeaderOriginFallback` | config key | boolean | `false` | retain host-header fallback |
| `gateway.controlUi.allowInsecureAuth` | config key | boolean | `false` | permit auth on insecure contexts |
| `gateway.controlUi.dangerouslyDisableDeviceAuth` | config key | boolean | `false` | disable device-identity checks |
| `gateway.auth.mode` | config key | enum | `"token"`, `"password"`, `"trusted-proxy"`, `"none"` | gateway auth mode |
| `gateway.auth.token` | config key | secret input | `"..."` | shared token |
| `gateway.auth.password` | config key | secret input | `"..."` | shared password |
| `gateway.auth.allowTailscale` | config key | boolean | `true` | allow tailnet identity headers |
| `gateway.auth.rateLimit.*` | config key | object | `{ maxAttempts, windowMs, lockoutMs }` | failed-auth throttling |
| `gateway.auth.trustedProxy.userHeader` | config key | string | `"x-forwarded-user"` | trusted-proxy user identity header |
| `gateway.auth.trustedProxy.requiredHeaders` | config key | string[] | `["x-forwarded-proto"]` | proxy verification headers |
| `gateway.auth.trustedProxy.allowUsers` | config key | string[] | `["admin@example.com"]` | user allowlist |
| `gateway.trustedProxies` | config key | string[] | `["127.0.0.1"]` | trusted reverse-proxy IPs |
| `gateway.allowRealIpFallback` | config key | boolean | `false` | allow `x-real-ip` fallback |
| `OPENCLAW_GATEWAY_TOKEN` | env var | string | hex token | token mode fallback |
| `OPENCLAW_GATEWAY_PASSWORD` | env var | string | password | password mode fallback |
| `OPENCLAW_STATE_DIR` | env var | string path | `~/.openclaw` | state root |
| `OPENCLAW_CONFIG_PATH` | env var | string path | `~/.openclaw/openclaw.json` | config path |
| `OPENCLAW_HOME` | env var | string path | `~` | home override |
| `OPENCLAW_LOAD_SHELL_ENV` | env var | `"1"` | `1` | import login-shell env |
| `OPENCLAW_SHELL_ENV_TIMEOUT_MS` | env var | integer-like string | `15000` | shell env load timeout |

The gateway can also expose itself through entity["company","Tailscale","vpn company"] modes and trusted-proxy auth, but those are deployment concerns rather than dashboard-specific UX concerns. Still, they matter if a replacement dashboard will be hosted behind a reverse proxy or cross-origin setup. citeturn15view11turn16view0

## Comparison matrix and replacement guidance

### Similar-name comparison table

| Similar names | Difference that matters | Replacement-dashboard implication |
|---|---|---|
| `chat.send` vs `sessions.send` | `chat.send` is the WebSocket-native chat surface used by the native dashboard; `sessions.send` is a broader session send surface in the protocol inventory | Preserve `chat.send` for native parity even if you also support `sessions.send` |
| `chat.abort` vs `sessions.abort` | native dashboard uses `chat.abort`; protocol also exposes `sessions.abort` | Keep native abort wired to `chat.abort` unless you fully validate semantics |
| `config.set` vs `config.patch` vs `config.apply` | `set` writes raw config; `patch`/`apply` include delivery/session/note/restart semantics | Use schema-driven forms with `patch` or `apply`; reserve `set` for raw editor mode |
| `tools.catalog` vs `tools.effective` | `catalog` is the available tool universe; `effective` is the agent/session-effective subset | Treat them as two distinct data sources, not one |
| `channels.start` vs `web.login.start` / `web.login.wait` | `channels.start` starts a channel runtime; `web.login.*` drives interactive WhatsApp/web login flows | Keep login flows separate from steady-state channel control |
| `agent.identity.get` vs `agents.list` | one returns display identity for one agent/session; the other is the global agent registry | Use `agents.list` for selection, `agent.identity.get` for avatar/name precision |
| `device.pair.*` vs `node.pair.*` | same approval pattern, different actor classes | Unify UI components, but preserve namespace distinctions |
| `sessions.changed` vs `session.message` vs `session.tool` | registry change vs transcript message vs tool streaming | Build separate stores/invalidation paths for list, transcript, and tool output |
| `/dreaming` vs `/dreams` | `/dreams` is only an alias | Use `/dreaming` as canonical; keep `/dreams` redirect/alias support |

The highest-leverage simplification for a replacement dashboard is to build around **namespaced method families** and **event families**, not one page-specific API layer per route. The original UI already trends in that direction; a replacement can push it further without changing gateway compatibility. citeturn13view0turn15view4turn18view7turn18view9turn18view10turn18view8

### What an optimized replacement should preserve exactly

A compatible replacement should preserve these names and contracts exactly:

- WS frame shape: `req` / `res` / `event`
- `connect` handshake payload keys and `hello-ok` response keys
- route paths from `TAB_PATHS` and the `/dreams` alias
- helper paths:
  - `/__openclaw/control-ui-config.json`
  - `/avatar/:agentId`
  - `/__openclaw__/assistant-media`
- event names from `GATEWAY_EVENTS`
- method names from `listGatewayMethods()`
- config namespace keys under `gateway.controlUi.*` and `gateway.auth.*` if the replacement will be configured through existing OpenClaw config files. citeturn20view8turn13view0turn15view7turn15view4turn15view11

### What can safely be redesigned

A replacement can safely change:

- visual grouping of tabs
- DOM structure and component library
- local state names
- charting and layout strategy
- whether some config subroutes remain separate navigation items, as long as they still map to the same config schema and patch surfaces
- caching, virtualization, and live-update batching strategies
- whether approval queues, node/device pairing, and logs are consolidated into operational consoles rather than separate screens. citeturn19view2turn18view9turn21view3

## Interaction flows and limitations

### Typical agent-dashboard interaction flow

```mermaid
sequenceDiagram
  participant U as User
  participant B as Browser UI
  participant H as HTTP helper surface
  participant W as Gateway WS
  participant G as Gateway handlers

  U->>B: Open http://127.0.0.1:18789
  B->>H: GET /__openclaw/control-ui-config.json
  H-->>B: bootstrap JSON

  B->>W: WebSocket connect
  B->>W: {type:"req", method:"connect", params:{client,role,scopes,auth,device,...}}
  W-->>B: {type:"res", ok:true, payload:{type:"hello-ok",features,snapshot,auth,...}}

  B->>W: req chat.history / sessions.list / health / channels.status ...
  W->>G: dispatch by method name
  G-->>W: res payload
  W-->>B: res frames

  U->>B: Send message
  B->>W: req chat.send
  W-->>B: event chat state=delta*
  W-->>B: event chat state=final
  W-->>B: event sessions.changed
  B->>W: req chat.history (optional refresh)
```

This sequence is directly supported by the browser transport layer, the frame schemas, the control-ui bootstrap flow, and the inbound method routing. citeturn18view2turn17view2turn20view8turn15view3

### Open questions and limitations

This report is high-confidence on the **native dashboard/gateway contract**, but a few items remain only partially resolved from the reviewed primary-source set:

- The exact literal path values of imported constants `A2UI_PATH`, `CANVAS_WS_PATH`, and `VOICECLAW_REALTIME_PATH` were referenced from `server-http.ts` but not opened in their defining files.
- Some tab-specific controller details were not fully expanded for `instances`, `debug`, and some config-subroute renderers; the route names are confirmed, but the exact per-tab request choreography is less fully resolved than for chat/config/sessions/cron/agents.
- The exact contents of `manifest.webmanifest` and `sw.js` were not recovered from the reviewed sources, although `index.html` and `main.ts` clearly reference them.
- Some dreaming/memory methods are clearly called by the dashboard, but their server-side schemas were not opened in the reviewed subset. Their names and client usage are still high-confidence because they are explicit in `controllers/dreaming.ts`. citeturn15view2turn23view5turn16view6turn16view5

Within those limits, the replacement-dashboard design target is clear: build a schema-aware SPA around **one HTTP bootstrap file**, **three Control UI helper paths**, and **a WS method/event bus whose naming is already stable enough to treat as the de facto dashboard API**. citeturn15view1turn15view4turn20view8
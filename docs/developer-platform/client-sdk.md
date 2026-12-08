---
title: TypeScript Client SDK
---

# TypeScript Client SDK

`@easy-bpm/client` is an experimental typed HTTP client for external EasyBPM applications. It wraps existing process, task, and message endpoints; it does not install Extensions or execute custom Actions. Node.js 22+, ESM, or a modern browser with fetch, URL, and AbortController is required. There are no runtime dependencies or CommonJS `require` exports.

## Build and install

The package is not published to npm. Build it from the EasyBPM checkout matching your server, inspect the tarball, and distribute that reviewed artifact:

```bash
cd client-sdk
npm ci
npm test
npm run check:examples
npm run check:package
npm pack
# From your application directory:
npm install /absolute/path/to/client-sdk/easy-bpm-client-0.1.0.tgz
```

Version 0.1.0 includes TypeScript declarations. Pin client/server versions together and repeat integration tests on upgrade. The SDK's package version is independent of the platform release number.

## Configure credentials and transport

```ts
import {EasyBpmClient, EasyBpmError} from '@easy-bpm/client';

const client = new EasyBpmClient({
  baseUrl: 'https://bpm.example.com/easybpm',
  bearer: async () => {
    const token = process.env.EASYBPM_TOKEN;
    if (!token) throw new Error('Credential unavailable');
    return token;
  },
  timeoutMs: 30_000,
});
```

This Node example reads an application-managed environment variable. In production, substitute your own secret-store/token provider. It is evaluated once per call, allowing application-owned rotation. The SDK does not log in, refresh tokens, store credentials, emit telemetry, or retry operations automatically.

Base URLs may include a reverse-proxy path but must use HTTP(S), without embedded credentials, query strings, or fragments. Use HTTPS outside trusted local testing. Redirects fail rather than forwarding credentials. A custom `fetch` must honor the native signature, abort signal, `redirect:error`, `credentials:omit`, and `cache:no-store`.

Browser use requires configured CORS and a suitable user-session bearer. The SDK sends no cookies. Keep machine credentials in an application backend, never in browser bundles or local storage.

## Permissions and supported operations

Provision scoped credentials through [API Clients](../api/api-clients.md). Scopes do not bypass task assignment, visibility, or candidate rules. API-client principals have no groups; a task operation can still return 403 despite its scope.

| Method | Existing route | Scope |
| --- | --- | --- |
| `startProcess(key, variables)` | `POST /processes/{key}/start` | `processes:write` |
| `getProcess(id)` | `GET /processes/instances/{id}` | `processes:read` |
| `listProcesses(paging)` | `GET /processes/instances` | `processes:read` |
| `getProcessVariables(id)` | `GET /processes/instances/{id}/variables` | `processes:read` |
| `listTasks(paging)` | `GET /tasks` | `tasks:read` |
| `getTask(id)` | `GET /tasks/{id}` | `tasks:read` |
| `searchTasks(filters, paging)` | `POST /tasks/search` | `tasks:read` |
| `claimTask(id)` / `unclaimTask(id)` | `POST /tasks/{id}/claim` or `/unclaim` | `tasks:write` |
| `saveTaskDraft(id, variables)` | `POST /tasks/{id}/draft` | `tasks:write` |
| `completeTask(id, variables)` | `POST /tasks/{id}/complete` | `tasks:write` |
| `publishMessage(message)` | `POST /processes/messages` | `messages:publish` |

There is no process-definition deployment, catalog, administrator, or generic HTTP method on this SDK. Deploy definitions and provision identities through the existing authorized platform workflow first.

## Tutorial: start, find, and complete human work

Deploy a process with a Human Task that your integration principal can see and claim. Use a dedicated development principal; configure candidate usernames/assignment accordingly, without relying on group membership for a machine principal. The following functions assume `client` is configured above:

```ts
async function startReview() {
  const instance = await client.startProcess('expense-approval', {
    amount: 1250.75, approved: false,
    details: {items: [1, null, 'travel']},
  });
  const tasks = await client.searchTasks([
    {field:'processInstanceId', operator:'EQUALS', value:instance.id},
    {field:'status', operator:'EQUALS', value:'PENDING'},
  ], {page:0, size:20, sort:['createdAt,desc','id,asc']});
  const task = tasks.content[0];
  if (!task) throw new Error('No visible pending task yet');
  // Claim only when unassigned and eligible; use an already-owned task directly.
  if (task.assignee === null) await client.claimTask(task.id);
  await client.saveTaskDraft(task.id, {approved:false, notes:{checks:[true,null]}});
  const result = await client.completeTask(task.id, {approved:true});
  const variables = await client.getProcessVariables(instance.id);
  return {instanceId:instance.id, taskId:task.id, result, variables};
}
```

Replace `expense-approval` and its form/output fields with your deployed contract. A task may not be immediately visible for an asynchronous process: inspect the instance and explicitly query again when appropriate instead of repeating start. Map Human Task outputs into process variables in the process definition. The SDK does not invent those mappings.

`completeTask` returns the string `Task completed successfully`; it does not return a Task object. Variable queries return an array of `ProcessVariable` records, not a name/value object. Pages use `{content, page:{totalElements,totalPages,number,size}}`; page numbers start at zero, sort entries are explicit, and the SDK never fetches additional pages automatically.

## Tutorial: correlate a message safely

Deploy a waiting message subscription whose name and correlation key match your application's event. Assign a stable `messageId` in your business record before publishing:

```ts
async function deliverReply(stableEventId: string, correlationKey: string) {
  const accepted = await client.publishMessage({
    messageId: stableEventId,
    messageName: 'reply',
    correlationKey,
    variables: {received:true},
  });
  return {status:accepted.status, correlated:accepted.correlated,
          duplicate:accepted.duplicate};
}
```

HTTP-200 statuses `success`, `unmatched`, `failed`, and `received` are typed acceptance results, not a guarantee of successful process correlation. After an uncertain result, deliberately resending the same event with the same `messageId` uses the backend's existing deduplication contract. Reusing an ID with a different payload still returns the original result. The SDK uses the body ID and does not require an Idempotency-Key header.

## JSON, timeouts, and cancellation

JSON preserves explicit null, booleans, nested objects, arrays, and strings. Undefined, sparse arrays, bigint, nonfinite numbers, negative zero, cycles, accessors, hidden properties, and non-plain objects are rejected before transport. JavaScript numeric precision applies; use a string business representation where exact identifiers/decimals require it, with a compatible process contract. Timestamps remain strings. Generic backend variable-query rendering can also limit decimal precision.

Every method accepts a final `{signal, timeoutMs}` option. Default timeout is 30,000 ms; overrides must be positive safe integers up to 2,147,483,647. The deadline includes credential resolution, fetch, and response consumption:

```ts
const controller = new AbortController();
const current = await client.getProcess(123, {
  signal: controller.signal, timeoutMs: 5_000,
});
```

Cancellation before dispatch sends no request. The SDK settles even if a provider/transport ignores abort, but it cannot forcibly stop application-owned work or interrupt synchronous blocking JavaScript.

## Errors, timeouts, and uncertain outcomes

Catch `EasyBpmError`; do not treat every error as safe to retry:

```ts
try {
  await client.completeTask(123, {approved:true});
} catch (error) {
  if (!(error instanceof EasyBpmError)) throw error;
  if (error.outcome === 'unknown') {
    // Inspect the known task/instance and incident before any deliberate repeat.
    // Keep credentials, business payloads, and raw responses out of diagnostics.
  }
  console.error({kind:error.kind, status:error.status, outcome:error.outcome});
}
```

| Error property | Interpretation |
| --- | --- |
| `kind` | configuration, authentication, forbidden, not_found, conflict, validation, limit, server, http, network, timeout, cancelled, or protocol. |
| `status` | HTTP status when available. |
| `outcome:not_dispatched` | No request was dispatched by the SDK. |
| `outcome:read_only` | A read/search was dispatched. |
| `outcome:unknown` | A dispatched mutation may already have committed. |

The client discards raw error bodies, URLs, credentials, payloads, and provider/transport causes; diagnostic messages are SDK-owned text. Successful business results can still contain sensitive variables, whose handling belongs to the caller.

A mutation can commit before a timeout, cancellation, network failure, malformed success, or HTTP error. Reconcile known instance/task IDs using reads before repeating. A start 422 can already have created a failed instance; there is no start idempotency key or business-key lookup in this contract, so external business-record/operator reconciliation may be required. Completion 409 can mean `TASK_COMPLETED_WITH_INCIDENT`: the task is already completed and needs administrator recovery, not another completion request. The SDK reports conflict and does not expose that server error body.

## Verification and troubleshooting

| Problem | Check |
| --- | --- |
| npm package cannot be found | Build and install the reviewed local tarball; no registry release is claimed. |
| 401 | Credential provider, expiry/rotation, correct backend URL, bearer type. |
| 403 on a task | Scope plus actual assignment/candidate/visibility rules; machine principals have no groups. |
| Protocol error on success | Verify server compatibility, actual response shape, and text completion contract. |
| Timeout during credential lookup | The deadline includes provider work; fix the provider rather than assuming the HTTP server was called. |
| Message unmatched | Check the deployed waiting subscription, message name, correlation key, and acceptance fields. |

For a real-backend integration fixture in the EasyBPM checkout, build `client-sdk`, then run with Java 21, Node 22+, and Docker:

```powershell
$env:EASYBPM_SDK_INTEGRATION='true'
./gradlew.bat :test --tests '*ClientSdkIntegrationTest' --console=plain
```

This opt-in fixture starts a secured backend and PostgreSQL, provisions short-lived API clients, and verifies process/task/message flows through the public package entry point. Its Rabbit publisher is mocked, so it does not certify asynchronous workers. Ordinary backend test runs skip this Node-dependent fixture.

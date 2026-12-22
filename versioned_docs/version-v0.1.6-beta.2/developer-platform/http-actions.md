---
title: HTTP Actions in the Modeler
---

# HTTP Actions in the Modeler

Use the bundled HTTP Action to configure an API task from versioned catalog metadata. The supported visual adapter is exactly `net.easybpm.http@1.0.0/request`. Other catalog entries can be visible but disabled; being installed does not create a generic editor automatically.

## Before you start

Run backend, worker, PostgreSQL, RabbitMQ, and the online Modeler. Sign in with Modeler permissions and verify [catalog access](../api/extensions.md). The worker must be able to reach the target URL; `localhost` inside a container refers to that container.

Download the [tutorial echo server](/examples/next/extensions/echo-server.mjs) and [HTTP Action BPMN](/examples/next/extensions/http-action.bpmn). The echo server accepts only synthetic tutorial data and returns typed fields without persisting requests.

```bash
node echo-server.mjs
```

The endpoint listens on port 18089 at `/action`. For a worker running directly on your host, use `http://127.0.0.1:18089/action`. For Docker Desktop, use `http://host.docker.internal:18089/action`. In a shared Compose network, use the echo service's DNS name, for example `http://echo:18089/action`. Set the endpoint explicitly for your topology.

## Tutorial: send typed data and map the response

1. Import the downloadable process, or create **Start Event → API Task → End Event** in the Modeler.
2. In **Process State**, define `current` as string and the result variables in the table below.
3. Select the **API Task**, then find **Actions** in its properties. Search for `HTTP`.
4. Select the `HTTP request` Action under `net.easybpm.http`, exact version `1.0.0`, and choose **Apply Action**. Selecting an entry alone does not change the task. Confirm replacement if the task already has HTTP settings.
5. Set the endpoint for your worker's network, **POST** method, and no authentication for this local echo example.
6. Choose the guided body mode and add these members. Use static values for every row except `current`.

![The exact HTTP Action and installed JVM Action in the live Modeler catalog; the JVM entry has no visual adapter](/img/screenshots/next/extensions/http-action-catalog.jpg)

The screenshots use a current-source test stack with an `echo` service on the worker's Docker network. Its URL is `http://echo:18089/action`; substitute the URL for your setup.

| Member | Type | Source | Editing value |
| --- | --- | --- | --- |
| `zero` | number | static | `0` |
| `off` | boolean | static | `false` |
| `empty` | string | static | Empty string. |
| `nothing` | json | static | `null` |
| `nested` | json | static | `{"items":[0,false,null]}` |
| `current` | string | process variable | Select `current`. |

![Guided object members preserving numeric zero, boolean false, and an empty string](/img/screenshots/next/extensions/http-action-body.jpg)

Add response mappings using response JSON paths and compatible declared process variables:

| Response path | Process variable | Type |
| --- | --- | --- |
| `count` | `responseCount` | number |
| `enabled` | `responseEnabled` | boolean |
| `empty` | `responseEmpty` | string |
| `nothing` | `responseNull` | json |
| `nested` | `responseNested` | json |
| `current` | `responseCurrent` | string |

![Response JSON paths mapped to declared process variables in the HTTP Action editor](/img/screenshots/next/extensions/http-action-mappings.jpg)

7. Export and re-import the BPMN to inspect that the Action reference and mappings survive. Reapplying the same reference retains values; **Reset Action** explicitly replaces them.
8. Deploy. Each deployment freshly verifies all referenced exact versions against the current backend/session. An old cached catalog response is insufficient.
9. Start `extension-http-action-fixture` with `{"variables":{"current":"runtime-value"}}` using the process API or your start interface.
10. In Admin, inspect the completed instance variables. Expect `0`, `false`, `""`, `null`, `{"items":[0,false,null]}`, and `"runtime-value"` in the mapped outputs. This checks that committed runtime values, rather than design-time defaults, were sent.

An API equivalent for steps 8–9, with an authorized bearer token:

```bash
curl -X POST "$BASE_URL/processes" \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/xml" \
  --data-binary @http-action.bpmn
curl -X POST "$BASE_URL/processes/extension-http-action-fixture/start" \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"variables":{"current":"runtime-value"}}'
```

## Body, URL, and authentication configuration

HTTP(S) endpoints and GET, POST, PUT, DELETE are supported. URL variables can appear after the host; they resolve from current committed process variables. Bodies can be static JSON, a whole declared process variable, or guided object members with typed static/variable bindings. Guided variables select exact declared names with compatible types. Literal resolver tokens and numeric literals that lose precision are rejected; use an explicit variable binding or a precision-safe representation.

Response mappings use the existing API-task JSON-path behavior. Selecting a type does not add remote-response schema validation or coerce incompatible data. Validate your actual endpoint contract before deployment.

| Authentication | Allowed reference | Runtime source |
| --- | --- | --- |
| Bearer / API key | `@secret:NAME` or `$ENV_NAME` | Active workspace secret or worker environment. |
| Basic | `$ENV_PREFIX` | Worker variables `ENV_PREFIX_USERNAME` and `ENV_PREFIX_PASSWORD`. |

Never enter a raw credential value. Private/personal secrets and stored Basic secrets are unsupported. Invalid credential text stays only in the active editing field; an invalid flag blocks deployment and the raw text is not exported. Reference existence and runtime environment availability are checked at execution, not guaranteed by catalog verification. See [workspace secrets](../api/workspace-secrets.md) for operator setup.

## Persistence, offline behavior, and detaching

The persisted artifact is an ordinary BPMN service task with `type:APITask`, concrete HTTP `properties`, and additive `extensionAction` authoring metadata. The metadata includes `extensionId`, `extensionVersion`, `actionId`, and body-editing state. The worker receives the materialized HTTP settings, not downloaded Extension code.

Action bodies carry `bodyEncoding:"json"`, preserving JSON primitive and null bodies. This marker remains after detaching. Unmarked legacy API tasks retain their existing behavior.

Offline save/export preserves the exact reference, materialized snapshot, and draft, including unknown future metadata. Guided editing and deployment require exact descriptor verification. An imported body/encoding conflict blocks deployment until explicit recompile/reapply or detach; it does not silently overwrite the saved snapshot.

**Detach Action** asks for confirmation, removes only the Action authoring metadata, and retains concrete HTTP settings and response mappings. The detached task no longer requires catalog verification. Detaching is a deliberate choice, not an automatic recovery from a missing version.

## Troubleshooting

| Symptom | Check and remedy |
| --- | --- |
| Catalog unavailable or access denied | Reconnect to the intended backend with Modeler/Admin authority, then use **Retry Actions catalog**. |
| Installed Action disabled | Only the bundled exact HTTP adapter has guided editing; use the JVM runtime's imported configuration for custom JVM code. |
| Deployment fails exact-version verification | Restore the referenced version or deliberately choose another compatible version. Do not silently upgrade. |
| Echo/API request cannot connect | Check the URL from the worker network, container DNS, service port, and response content type. |
| Draft/export works but deployment does not | Offline draft preservation is not execution validation. Resolve catalog, body, credential, and mapping errors. |
| Body differs after import | Resolve the reported snapshot/encoding conflict with explicit recompile/reapply or detach. |
| Output missing or incorrectly typed | Inspect the endpoint response shape and JSON paths; Modeler type choices do not coerce remote data. |

Use the existing process instance timeline and worker incident/error-boundary behavior for HTTP failures. See [API Tasks](../guides/api-tasks.md) for the underlying runtime.

---
title: Trusted JVM Extensions
---

# Trusted JVM Extensions

An Extension packages versioned Action descriptors and trusted JVM executors. Operators install the same approved JAR on every backend and worker replica. The backend validates deployment and captures invocation data; the worker executes code; only the backend applies outputs and advances the process.

The runtime is experimental and disabled by default. It requires Java 21, PostgreSQL, RabbitMQ, and matching backend/worker SDK contracts. It is not a hostile-code sandbox. Complete global payload protection, capacity validation, and operational rehearsal before production adoption.

## Build and install the customer example

From an EasyBPM source checkout, run:

```powershell
./gradlew.bat :extension-sdk:build :extension-example:build bootJar :worker:bootJar
```

On Linux/macOS, use `./gradlew` with the same tasks. The standalone SDK JAR is `extension-sdk/build/libs/extension-sdk-0.1.0-experimental.jar`; the sample package is `extension-example/build/libs/extension-example-1.0.0.jar`. Neither is published to Maven. Backend/worker production dependencies deliberately do not include the example.

1. Review the sample provider and record its JAR SHA-256 using `Get-FileHash` or `sha256sum`.
2. Copy the approved example JAR into a controlled `approved-extensions` directory, accessible to backend and worker. Include approved additional runtime dependencies if your own package needs them.
3. Use the application's matching SDK types. Do not shade or install a second SDK copy in the provider directory.
4. Apply the normal database migrations, including V49, through backend startup before workers execute Actions.
5. Launch both executable Boot JARs using PropertiesLauncher and enable runtime execution:

```text
java -Dloader.path=approved-extensions -cp build/libs/bpm-0.1.5-beta.2.jar org.springframework.boot.loader.launch.PropertiesLauncher --easybpm.extensions.runtime.enabled=true
java -Dloader.path=approved-extensions -cp worker/build/libs/worker-0.1.5-beta.2.jar org.springframework.boot.loader.launch.PropertiesLauncher --easybpm.extensions.runtime.enabled=true
```

Adjust artifact names to your checkout/release and provide the normal database, RabbitMQ, authentication, and vault-key configuration. A plain `java -jar` does not automatically scan an arbitrary plugin directory. Installing a JAR requires a controlled restart; there is no upload/install API or hot reload.

### Docker deployment pattern

Mount the executable JAR and approved provider directory read-only. Replace the image's entrypoint with the explicit Java launcher, and configure the usual backend/worker connections through environment variables or your deployment secret facility. For example, this backend fragment fits into a Compose deployment that already supplies database/broker settings:

```yaml
services:
  backend:
    image: eclipse-temurin:21-jdk
    volumes:
      - ./build/libs/bpm-0.1.5-beta.2.jar:/app/backend.jar:ro
      - ./approved-extensions:/approved-extensions:ro
    entrypoint: ["java"]
    command: ["-Dloader.path=/approved-extensions", "-cp", "/app/backend.jar",
              "org.springframework.boot.loader.launch.PropertiesLauncher"]
    environment:
      EASYBPM_EXTENSIONS_RUNTIME_ENABLED: "true"
```

Repeat the pattern for the worker executable JAR and the same approved packages. This fragment is not a complete platform deployment; retain normal service networking and configuration. Do not assume a prebuilt Docker image includes the latest source or installed example. Build from your selected commit and record that revision with the image/artifact checksum.

After startup, authenticate and query `/extensions/org.example.customer/versions/1.0.0`. Expect schema 2, Action `transform`, kind `jvm`. Check worker startup/package availability separately; the backend catalog cannot prove a package is installed on every worker.

## Tutorial: execute a customer transformation

Download [jvm-customer.bpmn](/examples/next/extensions/jvm-customer.bpmn). The sample `org.example.customer@1.0.0/transform` accepts `customer:json`, `amount:number`, and `enabled:boolean`. Optional configuration is `prefix:string` and `credential:secret-reference`.

1. Install the exact sample package in both processes and enable the runtime.
2. Import the BPMN in the Modeler. Its JVM runtime configuration is read-only; labels/layout can still be edited. Generic visual configuration of custom JVM Actions is not available.
3. Inspect the imported `ServiceTask` configuration, then deploy the process using a process-write-capable human account or API client.
4. Start `extension-customer-example`.
5. Query the process until it completes, then inspect process variables in Admin or through the API.

![The Modeler preserves imported JVM runtime configuration read-only](/img/screenshots/next/extensions/jvm-import-read-only.jpg)

```bash
curl -X POST "$BASE_URL/processes" \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/xml" \
  --data-binary @jvm-customer.bpmn
curl -X POST "$BASE_URL/processes/extension-customer-example/start" \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"variables":{}}'
```

The supplied static customer is `{"name":"Ana","items":[0,false,null]}`. Expected `transformedCustomer` contains the original data plus `"display-label":"Customer: Ana"`; `amount` is numerically `17.5`, `enabled` remains `false`, and `externalIdempotencyKey` holds the invocation UUID. The sample performs no external side effect. Its numeric copying does not deliberately convert BigDecimal/BigInteger precision; the existing generic variable-query rendering may still reduce precision for some decimals.

![Completed customer transformation with expanded JSON output and runtime history in Admin](/img/screenshots/next/extensions/jvm-result-admin.jpg)

## Author a provider

The standalone [Extension SDK](https://github.com/Easy-BPM/easyBPM/tree/master/extension-sdk) has no Spring dependency. A JVM package implements `ExtensionPackageProvider`; its `packages()` returns `ExtensionPackage(runtimeApiVersion = 1, descriptor = ..., executors = ...)`. Set the descriptor's `schemaVersion` to 2 and each Action's `kind` to `jvm`.

Register the provider's fully qualified class name in:

```text
META-INF/services/com.easy.bpm.extensions.sdk.ExtensionPackageProvider
```

The executor map keys must exactly match the descriptor's Action IDs; missing/extra/null executors, duplicates, invalid descriptors, or unsupported runtime API versions fail discovery safely. ServiceLoader validates and freezes package metadata and executor-map snapshots. Start from the independent [customer provider](https://github.com/Easy-BPM/easyBPM/tree/master/extension-example), which depends only on the SDK and Kotlin standard library.

A minimal provider for your own package follows this structure:

```kotlin
package org.example.easybpm

import com.easy.bpm.extensions.sdk.*

class EchoProvider : ExtensionPackageProvider {
    override fun packages() = listOf(ExtensionPackage(
        runtimeApiVersion = 1,
        descriptor = ExtensionDescriptor(
            schemaVersion = 2,
            id = "org.example.echo", version = "1.0.0", name = "Echo",
            actions = listOf(ActionDescriptor(
                id = "copy", name = "Copy value", kind = "jvm",
                inputs = listOf(FieldDescriptor("value", "Value", "json", true)),
                outputs = listOf(FieldDescriptor("result", "Result", "json", true))
            ))
        ),
        executors = mapOf("copy" to ActionExecutor { _, _, inputs ->
            mapOf("result" to inputs["value"])
        })
    ))
}
```

For this provider, the ServiceLoader resource contains `org.example.easybpm.EchoProvider`. In a module included in the EasyBPM Gradle build, depend on `implementation(project(":extension-sdk"))`; in an independent project, use the locally built SDK JAR and Kotlin standard library. Target Java 21 and package the provider classes plus ServiceLoader resource into a normal JAR. Do not bundle a second SDK implementation into the provider. Test discovery of the actual built JAR before installing it; compiling the class alone does not verify service registration.

`ActionExecutor` receives `(context, configuration, inputs)` and returns a string-keyed output map. `ActionExecutionContext` exposes `invocationId`, positive `attempt`, `deadline: Instant`, and `secret(configurationFieldId)`. Java uses the corresponding getters and `secret(...)`. The context exposes no process mutator, broker, database handle, or arbitrary credential resolver.

Pass `context.invocationId` as the idempotency key for external side effects. Respect the deadline and interruptions, but do not assume interruption can undo a remote request. Avoid hidden executor retries that duplicate effects.

### JSON and secret handling

`JsonValues.validate` accepts null, strings, booleans, finite primitive JVM numbers, BigDecimal/BigInteger, string-keyed maps, and ordered lists. It rejects arbitrary objects, binary/JVM arrays, sets, non-string map keys, cycles, NaN/infinity, and depth beyond 16. The runtime additionally checks declared fields/types and serialized sizes. It rejects invalid data rather than truncating it.

Declared `secret-reference` configuration fields accept active workspace `@secret:NAME` references only. For this JVM contract, `$ENV`, private user secrets, and literal credentials are unsupported. Resolve only declared fields with `context.secret("credential")`. Do not return, log, or embed resolved values in errors. Platform checks reject directly resolved secret values in managed outputs; malicious trusted code can still encode/exfiltrate data using its JVM/OS access.

## BPMN runtime configuration

Use an ordinary `bpmn:serviceTask` with `easy:node` JSON under the `https://easybpm.local/bpmn/extensions` namespace. Its node type is `ServiceTask`, and its `config` contains only `extensionInvocation`:

```json
{
  "extensionId": "org.example.customer",
  "extensionVersion": "1.0.0",
  "actionId": "transform",
  "configuration": {"prefix":"Customer: "},
  "inputs": [
    {"targetName":"customer","source":"variable","value":"customer"},
    {"targetName":"amount","source":"static","value":17.5},
    {"targetName":"enabled","source":"static","value":false}
  ],
  "outputs": [
    {"sourceName":"customer","targetVariable":"transformedCustomer"},
    {"sourceName":"amount","targetVariable":"amount"},
    {"sourceName":"enabled","targetVariable":"enabled"}
  ],
  "timeoutSeconds":30
}
```

This fragment is the value of `config.extensionInvocation`; the downloadable BPMN supplies a complete document using a static customer. Variable input bindings select an exact process-variable name, not an expression. Static values are typed JSON. Source/target field names must exist in the descriptor; output source and target names must be unique. All output mappings are validated before any variable writes. BPMN cannot supply a trusted descriptor fingerprint or install a package; the backend creates its own definition binding.

| Runtime limit | Value |
| --- | --- |
| Timeout | 1–120 seconds; default 30. |
| Fields/bindings | At most 100 in a group. |
| Individual JSON value | 256 KiB. |
| Captured invocation | 1 MiB. |
| Output map | 512 KiB. |
| JSON depth | 16. |
| Normalized number | At most 1,000 characters in PostgreSQL plain-number representation, including sign/decimal point. |

Byte limits count serialized UTF-8 JSON and normalized numeric expansion. `1e999` is supported within the number limit; `1e1000` is rejected. JSONB-incompatible data is rejected before persistence. Input/config errors are `INVALID_CONFIGURATION` (422 at deployment); invalid returned data is `INVALID_OUTPUT`; aggregate byte expansion fails with `PAYLOAD_LIMIT`.

## Runtime configuration and lifecycle

| Setting | Environment variable | Default / range |
| --- | --- | --- |
| `easybpm.extensions.runtime.enabled` | `EASYBPM_EXTENSIONS_RUNTIME_ENABLED` | false; enable in backend and worker. |
| `easybpm.extensions.runtime.concurrency` | `EASYBPM_EXTENSIONS_RUNTIME_CONCURRENCY` | 4; 1–32. |
| `easybpm.extensions.runtime.admission-wait-seconds` | `EASYBPM_EXTENSIONS_ADMISSION_WAIT_SECONDS` | 120; 1–600 seconds. |

The worker has bounded concurrency and no unbounded local admission queue. Backend recovery scanners redispatch pending hints and apply persisted results after interruption. Claims/results use attempt fencing in PostgreSQL; code runs outside the process transaction lock.

The backend scanner's `easybpm.extensions.runtime.scan-delay-ms` and `easybpm.extensions.runtime.initial-delay-ms` both default to 1,000 ms. Override them through normal Spring configuration, for example `--easybpm.extensions.runtime.scan-delay-ms=1000`. A notification can be repeated; increasing scanner frequency does not change external side-effect guarantees.

| Invocation state | Meaning |
| --- | --- |
| PENDING | Durable work waiting for admission. Admission expiry yields `DISPATCH_TIMEOUT`. |
| RUNNING | A fenced worker claim is executing. Worker loss/deadline can yield `OUTCOME_UNKNOWN`. |
| SUCCEEDED | Validated output is stored; backend application consumes it transactionally with process advancement. |
| FAILED / OUTCOME_UNKNOWN | A fixed-code failure is applied to the error boundary or a WORKER incident. Unknown work is not automatically executed again. |
| CANCELLED | Stop/move/delete or stale process state invalidated the invocation. Late results cannot revive the process. |

## Recovery and troubleshooting

Find the WORKER incident linked by `extension_invocation:<UUID>` in Admin and inspect the process timeline. There is no dedicated new Extension dashboard. Platform diagnostics retain bounded identities and reason codes, not arbitrary executor exception text, inputs, outputs, or resolved credentials.

| Symptom / reason | Recovery |
| --- | --- |
| `RUNTIME_DISABLED` | Enable the feature intentionally on both backend and worker, then restart with the approved packages. |
| `PACKAGE_UNAVAILABLE` / `PACKAGE_MISMATCH` | Restore the exact immutable approved artifacts on every replica. Do not substitute latest. |
| `DISPATCH_TIMEOUT` | Check worker availability, broker connectivity, runtime enablement, and admission capacity. Diagnose before administrator retry. |
| `OUTCOME_UNKNOWN` | Reconcile external effects using invocation UUID before deciding whether a manual retry is safe. |
| `INVALID_CONFIGURATION`, `INVALID_OUTPUT`, `PAYLOAD_LIMIT` | Correct the package/data/definition and use a valid new process entry; do not blindly retry an incompatible captured invocation. |
| Retry returns 409 | The invocation/attempt or process state changed, or another operator already retried it. Reload and inspect current state. |

Administrator retry retains exact package/schema/configuration/input/output-mapping snapshots and invocation UUID, increasing the attempt. Editing process variables does not rewrite captured inputs. A loop entry receives a new UUID. No exactly-once external guarantee exists: timed-out code may still finish a side effect, and a deliberate retry can repeat it.

Keep versions needed by pending/retryable invocations installed. Upgrade by coexisting exact versions and deploying new process references. Before removal, drain or retire affected work. For rollback, stop new JVM Action admission, retain the ledger/definition bindings, and restore a compatible runtime/package set; do not delete ledger tables or assume older binaries understand schema 2.

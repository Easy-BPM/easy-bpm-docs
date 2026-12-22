---
title: Developer Platform
---

# Developer Platform

The Developer Platform connects reusable integration metadata, process authoring, trusted worker code, and external applications. Choose the appropriate contract before building an integration:

| Capability | Audience | Artifact and execution |
| --- | --- | --- |
| [Extension catalog](../api/extensions.md) | Developers and process authors | Versioned descriptors expose Action configuration, inputs, and outputs. They contain metadata, not credentials or executable downloads. |
| [HTTP Actions](./http-actions.md) | Process authors | A guided Modeler editor materializes the bundled HTTP Action into an ordinary API task. The existing HTTP worker executes it. |
| [JVM Extensions](./jvm-extensions.md) | Extension developers and operators | An approved Java 21 JAR supplies schema-2 descriptors and executors. An opt-in worker runtime executes exact installed versions. |
| [TypeScript Client SDK](./client-sdk.md) | External application developers | A typed HTTP client starts/queries processes, handles human tasks, and publishes messages using existing authenticated APIs. |

These capabilities are experimental. The JVM runtime is disabled by default. The SDK artifacts are built and distributed locally; there is no published npm/Maven release or marketplace. Generic visual JVM Action configuration is not implemented: the Modeler preserves imported runtime configuration read-only, while guided HTTP Action authoring is available.

## Architecture and trust boundaries

```mermaid
flowchart LR
  Author[Process author] --> Modeler[Modeler HTTP Actions editor]
  Modeler --> Catalog[Authenticated exact-version catalog]
  Modeler --> XML[BPMN XML]
  Developer[Extension developer] --> JAR[Reviewed provider JAR]
  JAR --> Catalog
  JAR --> Executor[Worker JVM executor]
  XML --> API[Backend process runtime]
  App[External backend application] --> SDK[TypeScript Client SDK]
  SDK --> API
  API --> DB[(PostgreSQL state and invocation ledger)]
  DB --> Notify[RabbitMQ invocation hints]
  Notify --> Executor
  Executor --> DB
  DB --> Apply[Backend validates outputs and advances process]
```

The backend owns process state. BPMN XML remains the deployment/interchange format. PostgreSQL owns durable invocation identity, attempts, claims, deadlines, and results. RabbitMQ transports notifications; a broker acknowledgement is not proof that an Action completed.

HTTP Actions use the established API-task request/result path. JVM Actions use a separate durable invocation ledger and fenced claims. The Client SDK talks to the existing API and does not install Extensions, run code, manage authentication, or add Modeler controls.

Installed JVM code is trusted deployment code with ordinary OS/JVM privileges. Descriptor validation and output checks do not sandbox it. Operators review binaries and dependencies, control the installation directory, and verify matching checksums on every replica. Descriptor fingerprints check metadata compatibility, not binary authenticity.

## Setup and learning path

1. Check out the EasyBPM server version you intend to deploy. Use Java 21 for backend/worker/Extension builds and Node.js 22+ for the Client SDK and browser applications.
2. Start PostgreSQL, RabbitMQ, backend, worker, and frontends using the platform's [local setup](../getting-started/quick-start.md). Keep authentication enabled and use a development account with Modeler access.
3. Read the [catalog reference](../api/extensions.md) and verify the bundled `net.easybpm.http@1.0.0/request` Action.
4. Complete the [typed HTTP tutorial](./http-actions.md) with synthetic data before adding real credentials or side effects.
5. For custom code, build and install the [customer JVM Extension](./jvm-extensions.md), enable the runtime in both processes, and execute its BPMN example.
6. Integrate an external backend using the [Client SDK journey](./client-sdk.md), with administrator-provisioned API-client scopes.

Do not treat a descriptor appearing in the catalog as proof of an executable Modeler adapter or a healthy worker installation. Catalog access, supported visual authoring, and executable package availability are separate checks.

## Versioning and rollout

An Action reference identifies `extensionId`, exact `extensionVersion`, and `actionId`. Versions are release `major.minor.patch` values; ranges, prerelease suffixes, build suffixes, and automatic latest selection are unsupported. Keep old versions installed while active or retryable work still needs them.

HTTP Actions preserve their exact reference and concrete HTTP snapshot through offline import/export, but deployment requires fresh catalog verification. JVM deployment creates a server-owned descriptor binding. At runtime, configuration, inputs, and output mappings are captured; a retry keeps those captured values and its invocation UUID while incrementing the attempt. Re-entering a node through a loop creates a new invocation.

Publishing a new package does not rewrite a deployed reference. Deploy new process definitions to adopt a new Action version. Never overwrite an existing released package with different code.

## Scope and operational limits

The platform does not provide arbitrary code upload, hot reload, hostile-code isolation, a per-tenant catalog, automatic external retries, or exactly-once external side effects. Production adoption of the experimental JVM runtime also requires global payload protection, representative capacity testing, and operational rehearsal; local runtime payload limits are not a platform-wide capacity guarantee.

For failures, start with the relevant [HTTP troubleshooting](./http-actions.md#troubleshooting), [runtime recovery](./jvm-extensions.md#recovery-and-troubleshooting), or [SDK outcome guidance](./client-sdk.md#errors-timeouts-and-uncertain-outcomes).

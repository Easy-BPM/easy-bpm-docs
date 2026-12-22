---
title: Extensions Catalog API
---

# Extensions Catalog API

The catalog lets an authorized author discover approved Extension versions and inspect exact Action descriptors. It is read-only: there is no install, upload, update, delete, or execution endpoint. Operators install metadata/providers through the deployment, as described in [JVM Extensions](../developer-platform/jvm-extensions.md).

## Authentication and permissions

Send `Authorization: Bearer $TOKEN` using a human session with `ACCESS_BPM_MODELER` or `ACCESS_BPM_ADMIN`. Anonymous requests receive 401. Portal-only users and scoped machine API clients receive 403; granting process/task scopes does not grant catalog access. The Client SDK does not expose catalog methods.

## Operations

| Method | Path | Result |
| --- | --- | --- |
| `GET` | `/extensions` | Installed version summaries. |
| `GET` | `/extensions/{id}/versions/{version}` | Exact descriptor; never resolves latest. |

### List installed versions

```bash
curl "$BASE_URL/extensions" -H "Authorization: Bearer $TOKEN"
```

Example response with only the bundled HTTP Extension:

```json
{
  "extensions": [{
    "id": "net.easybpm.http", "version": "1.0.0", "name": "HTTP",
    "description": null, "actionCount": 1
  }]
}
```

Entries are ordered by ID ascending, then numeric version descending. Installing a provider can add more entries. The list contains summaries; fetch a descriptor to inspect its Action fields. The catalog supports up to 100 installed Extension versions, each descriptor bounded to 1 MiB of backend-serialized UTF-8 JSON.

### Inspect a descriptor

```bash
curl "$BASE_URL/extensions/net.easybpm.http/versions/1.0.0" \
  -H "Authorization: Bearer $TOKEN"
```

The bundled descriptor has `schemaVersion:1`, `id:"net.easybpm.http"`, `version:"1.0.0"`, `name:"HTTP"`, and one Action:

```json
{
  "id": "request", "name": "HTTP request", "description": null, "kind": "http",
  "configuration": [
    {"id":"endpoint","label":"Endpoint","type":"string","required":true,"help":null},
    {"id":"method","label":"Method","type":"string","required":true,"help":"GET, POST, PUT or DELETE"},
    {"id":"auth-reference","label":"Authentication reference","type":"secret-reference","required":false,"help":null},
    {"id":"body","label":"Body","type":"json","required":false,"help":null}
  ],
  "inputs": [], "outputs": []
}
```

This is the Action object inside `actions`, not the entire descriptor response. The enclosing descriptor fields are `schemaVersion`, `id`, `version`, `name`, `description`, and `actions`. Descriptors declare field names/types/requirements and help text; they contain no actual endpoint value, credential, configuration default, script, icon, or binary URL. Preserve Action array order and render metadata as escaped text.

## Descriptor contract

| Field | Rule |
| --- | --- |
| `schemaVersion` | `1` for HTTP metadata; `2` for executable JVM packages. |
| Extension `id` | Lowercase ASCII identity, up to 128 characters, containing a dot or hyphen separator. |
| `version` | Exact `major.minor.patch`; components at most 2,147,483,647; no leading zeros or suffixes. |
| Action / field `id` | Lowercase ASCII identifiers up to 64 characters; optional hyphen/underscore separators. |
| Names / labels | Nonblank, up to 120 characters. |
| Description / help | Optional, up to 2,000 characters. |
| `actions` | 1–100 Actions; each configuration/input/output field group has at most 100 fields. |
| Field `type` | `string`, `number`, `boolean`, `json`; `secret-reference` is configuration-only. |
| Action `kind` | Schema 1 accepts `http`; schema 2 accepts `jvm`. |

The standalone JVM SDK constructs typed descriptors; it is not a general-purpose parser for untrusted descriptor JSON. Validation returns deterministic `path`, `code`, and `message` issues, capped at 100, without echoing rejected values. Invalid/duplicate providers or incompatible runtime registration fail startup instead of silently replacing an installed version.

## Error responses

| Condition | Status / code | Remedy |
| --- | --- | --- |
| Missing authentication | 401 | Sign in and send the human bearer token. |
| Insufficient authority | 403 | Use an authorized Modeler/Admin account. |
| Malformed ID or version | 400 / `INVALID_EXTENSION_REFERENCE` | Supply the exact valid identity and release version. |
| Version absent | 404 / `EXTENSION_NOT_FOUND` | Install the approved exact version; do not substitute latest. |

For example, a missing valid version returns `{"code":"EXTENSION_NOT_FOUND","message":"Extension version not found"}`. Error messages do not echo supplied references. Querying the catalog never executes an Action.

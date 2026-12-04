---
title: API Overview
---

# API Overview

This API reference is synchronized with the backend OpenAPI contract exposed at `/v3/api-docs`. The same contract powers Swagger UI at `/swagger-ui.html`.

## Base URL

Local development:

```text
http://localhost:8080
```

Customer environments should replace this with the HTTPS API origin for that deployment.

## Authentication

Product endpoints accept a human bearer token or a scoped API client credential where supported. See [API Clients API](./api-clients) for integration credentials. Sign in with `POST /auth/login` and send the returned token as:

```http
Authorization: Bearer <token>
```

OIDC-enabled environments can inspect the active sign-in provider with `GET /auth/config`.

## Interactive API tools

| Resource | URL |
| --- | --- |
| Swagger UI | `/swagger-ui.html` |
| OpenAPI JSON | `/v3/api-docs` |
| Static OpenAPI copy in this docs site | [Download JSON](/openapi/easybpm-openapi.json) |

## API groups

The [Extensions Catalog API](./extensions.md) adds authenticated exact-version Action discovery. Its source-verified reference includes descriptor fields, permissions, and request/response examples; these new operations are not yet included in the downloadable OpenAPI snapshot above.

| Group | Operations | Page |
| --- | ---: | --- |
| API Clients | 8 | [API Clients API](./api-clients) |
| SLA | 1 | [SLA API](./sla) |
| Authentication | 4 | [Authentication API](./authentication) |
| Agent Processes | 5 | [Agent Processes API](./agent-processes) |
| Processes | 16 | [Processes API](./processes) |
| Tasks | 11 | [Tasks API](./tasks) |
| Forms | 5 | [Forms API](./forms) |
| Documents | 6 | [Documents API](./documents) |
| Code Tasks | 4 | [Code Tasks API](./code-tasks) |
| Incidents | 9 | [Incidents API](./incidents) |
| Admin Security | 11 | [Admin Security API](./admin-security) |
| Admin Maintenance | 7 | [Admin Maintenance API](./admin-maintenance) |
| Workspace Secrets | 11 | [Workspace Secrets API](./workspace-secrets) |

## Endpoint index

| Method | Path | Operation | Request DTO | Response DTO | Group |
| --- | --- | --- | --- | --- | --- |
| `GET` | `/admin/api-clients` | [listApiClients](./api-clients) | - | [PageApiClientResponse](./schemas) | [API Clients API](./api-clients) |
| `POST` | `/admin/api-clients` | [createApiClient](./api-clients) | [CreateApiClientRequest](./schemas) | [ApiClientCredentialResponse](./schemas) | [API Clients API](./api-clients) |
| `GET` | `/admin/api-clients/{id}` | [getApiClient](./api-clients) | - | [ApiClientResponse](./schemas) | [API Clients API](./api-clients) |
| `PATCH` | `/admin/api-clients/{id}` | [updateApiClient](./api-clients) | [UpdateApiClientRequest](./schemas) | [ApiClientResponse](./schemas) | [API Clients API](./api-clients) |
| `GET` | `/admin/api-clients/{id}/audit` | [auditApiClient](./api-clients) | - | [PageApiClientAuditResponse](./schemas) | [API Clients API](./api-clients) |
| `POST` | `/admin/api-clients/{id}/revoke` | [revokeApiClient](./api-clients) | - | `No body` | [API Clients API](./api-clients) |
| `POST` | `/admin/api-clients/{id}/rotate` | [rotateApiClient](./api-clients) | [RotateApiClientRequest](./schemas) | [ApiClientCredentialResponse](./schemas) | [API Clients API](./api-clients) |
| `GET` | `/admin/api-clients/assignable-scopes` | [assignableScopes](./api-clients) | - | [AssignableScopeList](./schemas) | [API Clients API](./api-clients) |
| `GET` | `/admin/sla/metrics` | [getSlaMetrics](./sla) | - | [PageSlaMetricRow](./schemas) | [SLA API](./sla) |
| `GET` | `/api/users/me` | [me_1](./authentication) | - | [CurrentUserResponse](./schemas) | [Authentication API](./authentication) |
| `GET` | `/auth/config` | [config](./authentication) | - | [AuthProviderConfigResponse](./schemas) | [Authentication API](./authentication) |
| `POST` | `/auth/login` | [login](./authentication) | [LoginRequest](./schemas) | [LoginResponse](./schemas) | [Authentication API](./authentication) |
| `GET` | `/auth/me` | [me](./authentication) | - | [CurrentUserResponse](./schemas) | [Authentication API](./authentication) |
| `GET` | `/agent-processes` | [Get latest agent process definitions](./agent-processes) | - | [AgentProcessDefinition](./schemas)[] | [Agent Processes API](./agent-processes) |
| `POST` | `/agent-processes` | [Deploy an agent process definition](./agent-processes) | [JsonNode](./schemas) | [AgentProcessDefinition](./schemas) | [Agent Processes API](./agent-processes) |
| `GET` | `/agent-processes/{key}` | [Get latest agent process definition by key](./agent-processes) | - | [AgentProcessDefinition](./schemas) | [Agent Processes API](./agent-processes) |
| `GET` | `/agent-processes/{key}/versions` | [Get all versions for an agent process key](./agent-processes) | - | [AgentProcessDefinition](./schemas)[] | [Agent Processes API](./agent-processes) |
| `POST` | `/agent-processes/simulate` | [simulateAgentProcess](./agent-processes) | [AgentProcessSimulationRequest](./schemas) | [AgentProcessSimulationResponse](./schemas) | [Agent Processes API](./agent-processes) |
| `GET` | `/processes` | [Get latest process definitions](./processes) | - | [PageProcessDefinition](./schemas) | [Processes API](./processes) |
| `POST` | `/processes` | [Deploy a process definition](./processes) | `string` | [ProcessDefinition](./schemas) | [Processes API](./processes) |
| `POST` | `/processes/{processId}/start` | [Start a process instance](./processes) | [JsonNode](./schemas) | `object` | [Processes API](./processes) |
| `GET` | `/processes/definitions/{id}` | [Get process definition by ID](./processes) | - | [ProcessDefinition](./schemas) | [Processes API](./processes) |
| `GET` | `/processes/instances` | [Get process instances](./processes) | - | [PageProcessInstance](./schemas) | [Processes API](./processes) |
| `DELETE` | `/processes/instances/{id}` | [Delete process instance](./processes) | - | `No body` | [Processes API](./processes) |
| `GET` | `/processes/instances/{id}` | [Get process instance by ID](./processes) | - | [ProcessInstance](./schemas) | [Processes API](./processes) |
| `GET` | `/processes/instances/{id}/children` | [Get child process instances](./processes) | - | [ProcessInstance](./schemas)[] | [Processes API](./processes) |
| `POST` | `/processes/instances/{id}/move-node` | [Move process token](./processes) | [MoveNodeRequest](./schemas) | [ProcessInstance](./schemas) | [Processes API](./processes) |
| `GET` | `/processes/instances/{id}/parent` | [Get parent process instance](./processes) | - | [ProcessInstance](./schemas) | [Processes API](./processes) |
| `POST` | `/processes/instances/{id}/stop` | [Stop process instance](./processes) | - | [ProcessInstance](./schemas) | [Processes API](./processes) |
| `GET` | `/processes/instances/{id}/timeline` | [Get process instance timeline](./processes) | - | [ProcessInstanceEvent](./schemas)[] | [Processes API](./processes) |
| `GET` | `/processes/instances/{id}/variables` | [Get process variables](./processes) | - | [ProcessVariable](./schemas)[] | [Processes API](./processes) |
| `PUT` | `/processes/instances/{id}/variables` | [Assign process variables](./processes) | [AssignProcessVariablesRequest](./schemas) | [ProcessVariable](./schemas)[] | [Processes API](./processes) |
| `GET` | `/processes/instances/{parentId}/children/{childId}/mapping` | [Get call activity mapping](./processes) | - | [CallActivityMappingResponse](./schemas) | [Processes API](./processes) |
| `POST` | `/processes/messages` | [Send a message](./processes) | `object` | `object` | [Processes API](./processes) |
| `GET` | `/tasks` | [Get all tasks](./tasks) | - | [PageTaskResponseDto](./schemas) | [Tasks API](./tasks) |
| `GET` | `/tasks/{id}` | [Get task by ID](./tasks) | - | [TaskResponseDto](./schemas) | [Tasks API](./tasks) |
| `PUT` | `/tasks/{id}/assignee` | [Reassign a task](./tasks) | `object` | [TaskResponseDto](./schemas) | [Tasks API](./tasks) |
| `POST` | `/tasks/{id}/claim` | [Claim a task](./tasks) | - | [TaskResponseDto](./schemas) | [Tasks API](./tasks) |
| `POST` | `/tasks/{id}/complete` | [Complete a task](./tasks) | `object` | `string` | [Tasks API](./tasks) |
| `POST` | `/tasks/{id}/draft` | [Save a task draft](./tasks) | `object` | [TaskResponseDto](./schemas) | [Tasks API](./tasks) |
| `GET` | `/tasks/{id}/sla/events` | [listTaskSlaEvents](./tasks) | - | [PageSlaEventDto](./schemas) | [Tasks API](./tasks) |
| `POST` | `/tasks/{id}/unclaim` | [Unclaim a task](./tasks) | - | [TaskResponseDto](./schemas) | [Tasks API](./tasks) |
| `GET` | `/tasks/search` | [Search tasks](./tasks) | - | [PageTaskResponseDto](./schemas) | [Tasks API](./tasks) |
| `POST` | `/tasks/search` | [Search tasks with structured filters](./tasks) | [TaskSearchRequestDto](./schemas) | [PageTaskResponseDto](./schemas) | [Tasks API](./tasks) |
| `POST` | `/tasks/sla/summary` | [summarizeTaskSla](./tasks) | [TaskSearchRequestDto](./schemas) | [SlaSummary](./schemas) | [Tasks API](./tasks) |
| `GET` | `/forms` | [Get all form versions](./forms) | - | [Form](./schemas)[] | [Forms API](./forms) |
| `POST` | `/forms` | [Deploy a form](./forms) | [DeployFormRequest](./schemas) | [Form](./schemas) | [Forms API](./forms) |
| `GET` | `/forms/{id}` | [Get form by ID](./forms) | - | [Form](./schemas) | [Forms API](./forms) |
| `GET` | `/forms/latest` | [Get latest form version](./forms) | - | [Form](./schemas) | [Forms API](./forms) |
| `GET` | `/forms/latest-list` | [Get latest form definitions](./forms) | - | [Form](./schemas)[] | [Forms API](./forms) |
| `GET` | `/api/documents` | [List documents](./documents) | - | [DocumentResponseDto](./schemas)[] | [Documents API](./documents) |
| `POST` | `/api/documents` | [Upload a document](./documents) | `object` | [DocumentResponseDto](./schemas) | [Documents API](./documents) |
| `DELETE` | `/api/documents/{id}` | [Delete a document](./documents) | - | `No body` | [Documents API](./documents) |
| `GET` | `/api/documents/{id}` | [Get document metadata](./documents) | - | [DocumentResponseDto](./schemas) | [Documents API](./documents) |
| `GET` | `/api/documents/{id}/download` | [Download a document](./documents) | - | `string(binary)` | [Documents API](./documents) |
| `GET` | `/api/documents/{id}/preview` | [Preview a document inline](./documents) | - | `string(binary)` | [Documents API](./documents) |
| `GET` | `/code-tasks/executions` | [getExecutions](./code-tasks) | - | [ExecutionAuditPageResponse](./schemas) | [Code Tasks API](./code-tasks) |
| `GET` | `/code-tasks/jar/{jarId}/classes` | [getJarClasses](./code-tasks) | - | [JarClassesResponse](./schemas) | [Code Tasks API](./code-tasks) |
| `GET` | `/code-tasks/jar/{jarId}/classes/{className}/methods` | [getClassMethods](./code-tasks) | - | [ClassMetadataResponse](./schemas) | [Code Tasks API](./code-tasks) |
| `POST` | `/code-tasks/upload` | [uploadJar](./code-tasks) | `object` | [CodeTaskJarUploadResponse](./schemas) | [Code Tasks API](./code-tasks) |
| `GET` | `/incidents` | [List incidents](./incidents) | - | [PageIncident](./schemas) | [Incidents API](./incidents) |
| `GET` | `/incidents/{id}` | [Get incident by ID](./incidents) | - | [Incident](./schemas) | [Incidents API](./incidents) |
| `POST` | `/incidents/{id}/acknowledge` | [Acknowledge incident](./incidents) | [IncidentAcknowledgementRequest](./schemas) | [Incident](./schemas) | [Incidents API](./incidents) |
| `GET` | `/incidents/{id}/events` | [Get incident timeline](./incidents) | - | [IncidentEvent](./schemas)[] | [Incidents API](./incidents) |
| `POST` | `/incidents/{id}/reopen` | [Reopen incident](./incidents) | - | [Incident](./schemas) | [Incidents API](./incidents) |
| `POST` | `/incidents/{id}/resolve` | [Resolve incident](./incidents) | [IncidentResolutionRequest](./schemas) | [Incident](./schemas) | [Incidents API](./incidents) |
| `POST` | `/incidents/{id}/retry` | [Retry incident](./incidents) | [IncidentRetryRequest](./schemas) | [Incident](./schemas) | [Incidents API](./incidents) |
| `GET` | `/incidents/process-instances/{processInstanceId}` | [Get incidents for process instance](./incidents) | - | [Incident](./schemas)[] | [Incidents API](./incidents) |
| `GET` | `/incidents/summary` | [Get incident summary](./incidents) | - | [IncidentSummaryResponse](./schemas) | [Incidents API](./incidents) |
| `GET` | `/admin/groups` | [listGroups](./admin-security) | - | [GroupResponse](./schemas)[] | [Admin Security API](./admin-security) |
| `POST` | `/admin/groups` | [createGroup](./admin-security) | [CreateGroupRequest](./schemas) | [GroupResponse](./schemas) | [Admin Security API](./admin-security) |
| `DELETE` | `/admin/groups/{id}` | [deleteGroup](./admin-security) | - | `No body` | [Admin Security API](./admin-security) |
| `PUT` | `/admin/groups/{id}` | [updateGroup](./admin-security) | [UpdateGroupRequest](./schemas) | [GroupResponse](./schemas) | [Admin Security API](./admin-security) |
| `GET` | `/admin/groups/{id}/users` | [getGroupUsers](./admin-security) | - | [UserResponse](./schemas)[] | [Admin Security API](./admin-security) |
| `PUT` | `/admin/groups/{id}/users` | [updateGroupUsers](./admin-security) | [UpdateGroupUsersRequest](./schemas) | [UserResponse](./schemas)[] | [Admin Security API](./admin-security) |
| `GET` | `/admin/users` | [listUsers](./admin-security) | - | [UserResponse](./schemas)[] | [Admin Security API](./admin-security) |
| `POST` | `/admin/users` | [createUser](./admin-security) | [CreateUserRequest](./schemas) | [UserResponse](./schemas) | [Admin Security API](./admin-security) |
| `DELETE` | `/admin/users/{id}` | [deleteUser](./admin-security) | - | `No body` | [Admin Security API](./admin-security) |
| `PUT` | `/admin/users/{id}` | [updateUser](./admin-security) | [UpdateUserRequest](./schemas) | [UserResponse](./schemas) | [Admin Security API](./admin-security) |
| `PUT` | `/admin/users/{id}/password` | [resetPassword](./admin-security) | [ResetPasswordRequest](./schemas) | `No body` | [Admin Security API](./admin-security) |
| `DELETE` | `/admin/maintenance/process-definitions/{id}` | [Delete process definition](./admin-maintenance) | - | [MaintenanceCleanupSummary](./schemas) | [Admin Maintenance API](./admin-maintenance) |
| `POST` | `/admin/maintenance/purge-completed-instances` | [Purge completed instances](./admin-maintenance) | [PurgeCompletedInstancesRequest](./schemas) | [MaintenanceCleanupSummary](./schemas) | [Admin Maintenance API](./admin-maintenance) |
| `POST` | `/admin/maintenance/purge-completed-tasks` | [Purge completed tasks](./admin-maintenance) | [PurgeCompletedTasksRequest](./schemas) | [MaintenanceCleanupSummary](./schemas) | [Admin Maintenance API](./admin-maintenance) |
| `GET` | `/admin/maintenance/retention` | [Get data retention settings](./admin-maintenance) | - | [DataRetentionSettingsResponse](./schemas) | [Admin Maintenance API](./admin-maintenance) |
| `PUT` | `/admin/maintenance/retention` | [Update data retention settings](./admin-maintenance) | [UpdateDataRetentionSettingsRequest](./schemas) | [DataRetentionSettingsResponse](./schemas) | [Admin Maintenance API](./admin-maintenance) |
| `POST` | `/admin/maintenance/retention/preview` | [Preview configured retention](./admin-maintenance) | - | [MaintenanceCleanupSummary](./schemas) | [Admin Maintenance API](./admin-maintenance) |
| `POST` | `/admin/maintenance/retention/run` | [Run configured retention](./admin-maintenance) | - | [MaintenanceCleanupSummary](./schemas) | [Admin Maintenance API](./admin-maintenance) |
| `GET` | `/admin/secrets` | [listSecrets](./workspace-secrets) | - | [AICredentialResponseDto](./schemas)[] | [Workspace Secrets API](./workspace-secrets) |
| `POST` | `/admin/secrets` | [createSecret](./workspace-secrets) | [AICredentialCreateRequestDto](./schemas) | [AICredentialResponseDto](./schemas) | [Workspace Secrets API](./workspace-secrets) |
| `DELETE` | `/admin/secrets/{id}` | [deleteSecret](./workspace-secrets) | - | `No body` | [Workspace Secrets API](./workspace-secrets) |
| `PUT` | `/admin/secrets/{id}` | [updateSecret](./workspace-secrets) | [AICredentialUpdateRequestDto](./schemas) | [AICredentialResponseDto](./schemas) | [Workspace Secrets API](./workspace-secrets) |
| `GET` | `/ai/credentials` | [listCredentials](./workspace-secrets) | - | [AICredentialResponseDto](./schemas)[] | [Workspace Secrets API](./workspace-secrets) |
| `POST` | `/ai/credentials` | [createCredential](./workspace-secrets) | [AICredentialCreateRequestDto](./schemas) | [AICredentialResponseDto](./schemas) | [Workspace Secrets API](./workspace-secrets) |
| `DELETE` | `/ai/credentials/{id}` | [deleteCredential](./workspace-secrets) | - | `No body` | [Workspace Secrets API](./workspace-secrets) |
| `GET` | `/ai/credentials/{id}` | [getCredential](./workspace-secrets) | - | [AICredentialResponseDto](./schemas) | [Workspace Secrets API](./workspace-secrets) |
| `GET` | `/ai/credentials/{id}/valid` | [isCredentialValid](./workspace-secrets) | - | `object` | [Workspace Secrets API](./workspace-secrets) |
| `GET` | `/ai/credentials/available` | [listAvailableCredentials](./workspace-secrets) | - | [AICredentialResponseDto](./schemas)[] | [Workspace Secrets API](./workspace-secrets) |
| `GET` | `/secrets/available` | [listAvailableSecrets](./workspace-secrets) | - | [AICredentialResponseDto](./schemas)[] | [Workspace Secrets API](./workspace-secrets) |

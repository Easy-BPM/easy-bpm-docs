---
title: Conditions
---

# Conditions

Conditions use current process variables to decide which sequence flows qualify. An exclusive gateway chooses one route. An inclusive gateway takes every matching route. Leave the outgoing flows of an event-based gateway free of conditions.

```text
Approved path: ${approved} == true
Rejected path: ${approved} == false
```

The `${...}` form reads a process variable. A condition evaluates to `true` when its flow is eligible.

## Common patterns

```text
${status} == "APPROVED"
${amount} > 1000
${country} != "BR"
${approved} == true && ${amount} <= 5000
```

Use quotes for text, but not for numbers or booleans. Variable names are case-sensitive.

Make exclusive conditions mutually exclusive. For an inclusive split, test overlapping conditions and the case where none match. An unconditional non-default flow always qualifies, so it prevents the default from running. Initialize variables before evaluating them and test boundary values.

Conditions select a path; they should not perform the business operation. See [Variables](./variables.md) and [Connections and conditions](../platform/modeler.md#connections-and-conditions).

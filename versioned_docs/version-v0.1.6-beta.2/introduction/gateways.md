---
title: Gateways
---

# Gateways

Gateways control how execution branches or joins. They do not perform business work; they decide which connected paths can continue.

| Gateway | When to use it |
| --- | --- |
| Exclusive (XOR) | Choose one outcome from known data, such as approval or rejection. |
| Parallel (AND) | Start every branch or synchronize all incoming branches. |
| [Inclusive (OR)](../platform/modeler.md#inclusive-gateway) | Start every applicable review and wait for the reviews that can still arrive. |
| [Event-based](../platform/modeler.md#event-based-gateway) | Wait for the first eligible event, such as a payment message or a timeout. |

:::important Running the new gateways in v0.1.6-beta.2
Both Inclusive and Event-based Gateway execution require the backend setting `EASYBPM_OCCURRENCES_ADMISSION_ENABLED=true`. It defaults to `false`. Review [the rollout steps](../getting-started/configuration.md#gateway-execution) before starting a test instance.
:::

## Which reviews apply?

An order over 1,000 needs a finance review. An international order needs a customs review. An inclusive split can start both. If only finance applies, the inclusive join can continue when finance finishes. If neither applies, a default flow can bypass review.

## What happens first?

An order awaits payment. An event-based gateway opens a message wait and a timer together. A matching payment can advance the order immediately. If the timer wins, the process sends a reminder and cancels the payment wait for this visit. Add a new wait after the reminder if late payments should still be accepted.

See [Conditions](./conditions.md) and [Gateway components](../platform/modeler.md#gateway-components) for configuration and test cases.

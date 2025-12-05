# Agentic Venture Lab (AVL) Coding Directives

- **Deterministic behavior only**: Avoid non-deterministic logic.
- **Domain logic isolated from UI**: Keep business logic in `src/domain`.
- **Explicit state transitions**: Use the defined actions and reducers.
- **Strict TypeScript everywhere**: No `any`, strict null checks.
- **No improvisation or speculative APIs**: Stick to the defined contracts.

## Core Contracts
- VentureState
- Ledger
- Action
- Task
- SupplierMessage
- OversightSignal
- LogEvent

/** Raised when a business rule is broken. Framework-agnostic on purpose. */
export class DomainRuleError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DomainRuleError";
  }
}

export function assertRule(condition: unknown, message: string): asserts condition {
  if (!condition) throw new DomainRuleError(message);
}

/** Generic finite-state machine guard used by every lifecycle in the domain. */
export function canTransition<S extends string>(
  transitions: Record<S, readonly S[]>,
  from: S,
  to: S,
): boolean {
  return transitions[from].includes(to);
}

export function assertTransition<S extends string>(
  transitions: Record<S, readonly S[]>,
  from: S,
  to: S,
  subject: string,
) {
  assertRule(canTransition(transitions, from, to), `${subject} cannot move from "${from}" to "${to}".`);
}

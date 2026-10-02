import type { DbExecutor } from "@/db";
import { auditRepository } from "@/infrastructure/persistence/drizzle/repositories";

export interface AuditActor {
  id: string | null;
  name: string;
  email?: string;
}

export const SYSTEM_ACTOR: AuditActor = { id: null, name: "System" };

/** Every privileged action leaves a trail. */
export const auditService = {
  record(
    actor: AuditActor,
    action: string,
    entity: { type: string; id?: string | null },
    metadata: Record<string, unknown> = {},
    executor?: DbExecutor,
  ) {
    return auditRepository.record(
      {
        actorId: actor.id,
        actorLabel: actor.email ? `${actor.name} <${actor.email}>` : actor.name,
        action,
        entityType: entity.type,
        entityId: entity.id ?? null,
        metadata,
      },
      executor,
    );
  },
  list: auditRepository.list,
};

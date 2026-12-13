/** Structured output transport (§10.4): one JSON object, fields in stage order, via `json_schema`. */
import { emptyTurn, parseTurnObject, type TurnArtifacts, type TurnResult } from '@advanced-preset/protocol';
import type { ReadState } from '../reader';
import { parsePartialObject } from '../partial-json';
import { artifactsOf, baseBody, usesEnvelope, type Driver, type DriverInput } from './base';
import type { GenerationContext } from '../context';

/**
 * Caller-schema task turns: the envelope's thinking field goes to the first text stage.
 * `enveloped: false` — the object is the caller result itself and no stage gets text.
 */
export function envelopeTurn(ctx: GenerationContext, art: TurnArtifacts, obj: Record<string, unknown> | null, final: boolean, enveloped = true): TurnResult {
  const r = emptyTurn(ctx.stages);
  const first = ctx.stages.find((s) => s.kind === 'text');
  const thinking = enveloped ? obj?.[art.envelopeKeys.thinking] : undefined;
  if (first && typeof thinking === 'string') r.stages[first.id] = { text: thinking, status: final ? 'done' : 'streaming' };
  for (const s of ctx.stages) if (final && r.stages[s.id]!.status !== 'done') r.stages[s.id]!.status = s.optional ? 'pending' : 'missing';
  r.current = final ? null : first?.id ?? null;
  return r;
}

export function structuredDriver(input: DriverInput): Driver {
  const { ctx, caller } = input;
  const art = artifactsOf(ctx);
  const turn = art.schema();
  const enveloped = usesEnvelope(ctx);
  const schema = caller.schema ? (enveloped ? art.envelope(caller.schema.value) : caller.schema.value) : turn.value;
  let last: ReadState = { text: '', reasoning: '', toolCalls: [] };
  let value: Record<string, unknown> | null = null;
  const source = (r: ReadState) => r.text.trim() || r.toolCalls[0]?.arguments || '';
  const parse = (r: ReadState, final: boolean): TurnResult => {
    const po = parsePartialObject(source(r), final);
    value = po.value;
    if (caller.schema) return envelopeTurn(ctx, art, po.value, final, enveloped);
    return parseTurnObject(po.value, { stages: ctx.stages, structures: ctx.structures, final, openKey: po.openKey, fieldOf: art.fieldOf, stageBaseOf: art.stageBaseOf, structureFieldOf: art.structureFieldOf });
  };
  const jsonSchema = caller.schema
    ? { name: caller.schema.name ?? turn.name, value: schema, strict: false }
    : { name: turn.name, ...(turn.description ? { description: turn.description } : {}), value: schema, strict: false };
  return {
    body: () => baseBody(input, { json_schema: jsonSchema }),
    progress: (read, final) => { last = read; return parse(read, final); },
    complete: () => ({ done: true }),
    result: () => parse(last, true),
    rawText: () => last.text,
    callerResult: () => (enveloped ? value?.[art.envelopeKeys.result] : value ?? undefined),
  };
}

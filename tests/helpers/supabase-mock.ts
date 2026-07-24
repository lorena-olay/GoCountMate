import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/types';

export interface RecordedCall {
  method: string;
  args: unknown[];
}

export interface QueryResult {
  data?: unknown;
  error?: { code?: string; message: string; details?: string; hint?: string } | null;
  count?: number | null;
}

/**
 * Constructor de consultas falso.
 *
 * Imita el encadenamiento de PostgREST (`.select().eq().single()`) y registra
 * las llamadas para poder comprobar en los tests que el repositorio filtra por
 * el usuario correcto y envia las columnas que toca.
 */
class FakeQueryBuilder {
  readonly calls: RecordedCall[] = [];

  constructor(private readonly result: QueryResult) {}

  private record(method: string, args: unknown[]): this {
    this.calls.push({ method, args });
    return this;
  }

  select = (...args: unknown[]) => this.record('select', args);
  insert = (...args: unknown[]) => this.record('insert', args);
  update = (...args: unknown[]) => this.record('update', args);
  upsert = (...args: unknown[]) => this.record('upsert', args);
  delete = (...args: unknown[]) => this.record('delete', args);
  eq = (...args: unknown[]) => this.record('eq', args);
  gte = (...args: unknown[]) => this.record('gte', args);
  lte = (...args: unknown[]) => this.record('lte', args);
  or = (...args: unknown[]) => this.record('or', args);
  order = (...args: unknown[]) => this.record('order', args);
  limit = (...args: unknown[]) => this.record('limit', args);

  single = () => {
    this.record('single', []);
    return Promise.resolve(this.settle());
  };

  maybeSingle = () => {
    this.record('maybeSingle', []);
    return Promise.resolve(this.settle());
  };

  /** Permite `await supabase.from(...).select(...)` sin metodo terminal. */
  then<TResult1 = QueryResult, TResult2 = never>(
    onFulfilled?: ((value: QueryResult) => TResult1 | PromiseLike<TResult1>) | null,
    onRejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
  ): Promise<TResult1 | TResult2> {
    return Promise.resolve(this.settle()).then(onFulfilled, onRejected);
  }

  private settle(): QueryResult {
    return {
      data: this.result.data ?? null,
      error: this.result.error ?? null,
      count: this.result.count ?? null,
    };
  }
}

export interface SupabaseMock {
  client: SupabaseClient<Database>;
  /** Constructores creados, en orden de llamada a .from(). */
  builders: FakeQueryBuilder[];
  tables: string[];
}

/**
 * Cliente Supabase falso.
 *
 * `results` es la cola de respuestas: la primera llamada a .from() usa la
 * primera, la segunda la segunda, y asi. Si se agota, se responde vacio.
 */
export function createSupabaseMock(results: QueryResult[] = []): SupabaseMock {
  const queue = [...results];
  const builders: FakeQueryBuilder[] = [];
  const tables: string[] = [];

  const client = {
    from(table: string) {
      tables.push(table);
      const builder = new FakeQueryBuilder(queue.shift() ?? { data: [], error: null });
      builders.push(builder);
      return builder;
    },
  } as unknown as SupabaseClient<Database>;

  return { client, builders, tables };
}

/** Argumentos de la primera llamada al metodo indicado, en el builder dado. */
export function argsOf(
  builder: FakeQueryBuilder,
  method: string,
): unknown[] | undefined {
  return builder.calls.find((call) => call.method === method)?.args;
}

export type { FakeQueryBuilder };

// An in-memory stand-in for the Prisma client, keyed exactly like the real
// tables, so "which rows can this caller see" stays the thing under test.
// It supports only the query shapes the money services actually use.

type Row = Record<string, unknown> & { id: string; userId?: string };
type Where = Record<string, unknown> | undefined;

export type Db = {
  user: Row[];
  transaction: Row[];
  incomeSource: Row[];
  financialProfile: Row[];
  budget: Row[];
  savingsGoal: Row[];
  savingsContribution: Row[];
  conversation: Row[];
  message: Row[];
  bankStatement: Row[];
};

export const db: Db = {
  user: [],
  transaction: [],
  incomeSource: [],
  financialProfile: [],
  budget: [],
  savingsGoal: [],
  savingsContribution: [],
  conversation: [],
  message: [],
  bankStatement: [],
};

export function resetDb(): void {
  for (const table of Object.values(db)) table.length = 0;
}

function matches(row: Row, where: Where): boolean {
  if (!where) return true;
  for (const [key, value] of Object.entries(where)) {
    if (key === "OR") {
      const branches = value as Where[];
      if (!branches.some((branch) => matches(row, branch))) return false;
      continue;
    }
    const cell = row[key];
    if (value !== null && typeof value === "object" && !(value instanceof Date)) {
      const condition = value as Record<string, unknown>;
      if (typeof condition.contains === "string") {
        const haystack = String(cell ?? "");
        const needle =
          condition.mode === "insensitive" ? condition.contains.toLowerCase() : condition.contains;
        const compared = condition.mode === "insensitive" ? haystack.toLowerCase() : haystack;
        if (!compared.includes(needle)) return false;
      }
      const time = cell instanceof Date ? cell.getTime() : 0;
      if (condition.gte instanceof Date && time < condition.gte.getTime()) return false;
      if (condition.lt instanceof Date && time >= condition.lt.getTime()) return false;
      if (condition.lte instanceof Date && time > condition.lte.getTime()) return false;
      continue;
    }
    if (cell !== value) return false;
  }
  return true;
}

/** Dates, booleans and strings all sort; the mock never sees nested values. */
function toComparable(value: unknown): string | number {
  if (value instanceof Date) return value.getTime();
  if (typeof value === "boolean") return value ? 1 : 0;
  if (typeof value === "number") return value;
  return String(value ?? "");
}

function applyOrder(rows: Row[], orderBy: unknown): Row[] {
  if (!orderBy) return rows;
  const clauses = Array.isArray(orderBy) ? orderBy : [orderBy];
  return [...rows].sort((left, right) => {
    for (const clause of clauses) {
      const entry = Object.entries(clause as Record<string, string>)[0];
      if (!entry) continue;
      const [key, direction] = entry;
      const a = toComparable(left[key]);
      const b = toComparable(right[key]);
      if (a === b) continue;
      const result = a < b ? -1 : 1;
      return direction === "desc" ? -result : result;
    }
    return 0;
  });
}

type FindArgs = { where?: Where; orderBy?: unknown; skip?: number; take?: number };

function makeModel(table: Row[], defaults: Partial<Row> = {}) {
  return {
    findMany: async (args: FindArgs = {}) => {
      let rows = applyOrder(
        table.filter((row) => matches(row, args.where)),
        args.orderBy,
      );
      if (args.skip) rows = rows.slice(args.skip);
      if (args.take !== undefined) rows = rows.slice(0, args.take);
      return rows.map((row) => ({ ...row }));
    },
    findFirst: async ({ where }: { where?: Where } = {}) => {
      const row = table.find((candidate) => matches(candidate, where));
      return row ? { ...row } : null;
    },
    findUnique: async ({ where }: { where?: Where } = {}) => {
      const row = table.find((candidate) => matches(candidate, where));
      return row ? { ...row } : null;
    },
    count: async ({ where }: { where?: Where } = {}) =>
      table.filter((row) => matches(row, where)).length,
    create: async ({ data }: { data: Partial<Row> }) => {
      const row: Row = {
        ...defaults,
        id: `row-${table.length + 1}`,
        createdAt: new Date(),
        updatedAt: new Date(),
        ...data,
      };
      table.push(row);
      return { ...row };
    },
    update: async ({ where, data }: { where: Where; data: Partial<Row> }) => {
      const row = table.find((candidate) => matches(candidate, where));
      if (!row) throw new Error("Record not found");
      Object.assign(row, data, { updatedAt: new Date() });
      return { ...row };
    },
    updateMany: async ({ where, data }: { where: Where; data: Partial<Row> }) => {
      const rows = table.filter((candidate) => matches(candidate, where));
      for (const row of rows) Object.assign(row, data, { updatedAt: new Date() });
      return { count: rows.length };
    },
    deleteMany: async ({ where }: { where?: Where } = {}) => {
      const keep = table.filter((candidate) => !matches(candidate, where));
      const count = table.length - keep.length;
      table.length = 0;
      table.push(...keep);
      return { count };
    },
    delete: async ({ where }: { where: Where }) => {
      const index = table.findIndex((candidate) => matches(candidate, where));
      if (index < 0) throw new Error("Record not found");
      const [row] = table.splice(index, 1);
      return { ...row };
    },
  };
}

const models = {
  user: makeModel(db.user),
  transaction: makeModel(db.transaction, { status: "CONFIRMED" }),
  incomeSource: makeModel(db.incomeSource),
  financialProfile: makeModel(db.financialProfile),
  budget: makeModel(db.budget),
  savingsGoal: makeModel(db.savingsGoal),
  savingsContribution: makeModel(db.savingsContribution),
  conversation: makeModel(db.conversation),
  message: makeModel(db.message),
  bankStatement: makeModel(db.bankStatement),
};

type PrismaMock = typeof models & {
  $transaction: (fn: (tx: PrismaMock) => Promise<unknown>) => Promise<unknown>;
};

const prisma: PrismaMock = {
  ...models,
  $transaction: async (fn) => fn(prisma),
};

export { prisma };

export const operations = ['add', 'subtract', 'multiply', 'divide', 'power', 'sqrt', 'percentage'] as const;

export type Operation = (typeof operations)[number];

export type CalculationRequest = {
  operation: Operation;
  operands: number[];
};

export type CalculationRecord = CalculationRequest & {
  id: number;
  result: number;
  createdAt: string;
};

export type HistoryPagination = {
  limit: number;
  offset: number;
  total: number;
};

export type HistoryResponse = {
  items: CalculationRecord[];
  pagination: HistoryPagination;
};

export type HistoryOptions = {
  limit?: number;
  offset?: number;
  signal?: AbortSignal;
};

export const operationLabels: Record<Operation, string> = {
  add: 'Adição',
  subtract: 'Subtração',
  multiply: 'Multiplicação',
  divide: 'Divisão',
  power: 'Exponenciação',
  sqrt: 'Raiz quadrada',
  percentage: 'Porcentagem',
};

export const operationSymbols: Record<Operation, string> = {
  add: '+',
  subtract: '−',
  multiply: '×',
  divide: '÷',
  power: '^',
  sqrt: '√',
  percentage: '%',
};

export function operandCount(operation: Operation): 1 | 2 {
  return operation === 'sqrt' ? 1 : 2;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 10 }).format(value);
}

export function formatExpression(calculation: Pick<CalculationRecord, 'operation' | 'operands'>): string {
  const [first = 0, second = 0] = calculation.operands;
  switch (calculation.operation) {
    case 'sqrt':
      return `√(${formatNumber(first)})`;
    case 'percentage':
      return `${formatNumber(first)} × ${formatNumber(second)}%`;
    default:
      return `${formatNumber(first)} ${operationSymbols[calculation.operation]} ${formatNumber(second)}`;
  }
}

export function safeCreatedAt(createdAt: string): Date | null {
  const date = new Date(createdAt);
  return Number.isNaN(date.getTime()) ? null : date;
}

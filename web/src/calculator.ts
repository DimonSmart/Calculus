export type Calculation = { value: number | null; error: string | null; incomplete: boolean };

type Token = { type: 'number' | 'operator'; value: string };

const openingQuotes: Record<string, string> = { "'": "'", '"': '"', '«': '»', '“': '”' };

function removeQuotedComments(input: string): string {
  let output = '';
  for (let i = 0; i < input.length; i++) {
    const opener = input[i];
    const closer = openingQuotes[opener];
    if (!closer) {
      output += opener;
      continue;
    }
    const end = input.indexOf(closer, i + 1);
    if (end === -1) throw new Error('Unclosed quotation mark');
    i = end;
  }
  return output;
}

function tokenize(input: string): Token[] {
  const clean = removeQuotedComments(input);
  const tokens: Token[] = [];
  let i = 0;
  while (i < clean.length) {
    const rest = clean.slice(i);
    const number = rest.match(/^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/);
    if (number) {
      tokens.push({ type: 'number', value: number[0] });
      i += number[0].length;
      continue;
    }
    const char = clean[i];
    if ('+-*/()'.includes(char)) {
      tokens.push({ type: 'operator', value: char });
    }
    i++;
  }

  const normalized: Token[] = [];
  for (const token of tokens) {
    const previous = normalized.at(-1);
    if (token.type === 'number' && previous?.type === 'number') {
      normalized.push({ type: 'operator', value: '+' });
    }
    normalized.push(token);
  }
  return normalized;
}

export function calculate(expression: string): Calculation {
  if (!expression.trim()) return { value: null, error: null, incomplete: true };

  let tokens: Token[];
  try {
    tokens = tokenize(expression);
  } catch (error) {
    return { value: null, error: error instanceof Error ? error.message : 'Invalid expression', incomplete: true };
  }
  if (tokens.length === 0) return { value: null, error: null, incomplete: true };

  let position = 0;
  const peek = () => tokens[position];
  const consume = () => tokens[position++];

  const parsePrimary = (): number => {
    const token = consume();
    if (!token) throw new Error('Expected a number');
    if (token.value === '(') {
      const value = parseExpression();
      if (peek()?.value !== ')') throw new Error('Missing closing parenthesis');
      consume();
      return value;
    }
    if (token.value === '+' || token.value === '-') {
      const value = parsePrimary();
      return token.value === '-' ? -value : value;
    }
    if (token.type !== 'number') throw new Error('Expected a number');
    const value = Number(token.value);
    if (!Number.isFinite(value)) throw new Error('Number is out of range');
    return value;
  };

  const parseMultiplication = (): number => {
    let value = parsePrimary();
    while (peek()?.value === '*' || peek()?.value === '/') {
      const operator = consume().value;
      const right = parsePrimary();
      if (operator === '/' && right === 0) throw new Error('Division by zero');
      value = operator === '*' ? value * right : value / right;
    }
    return value;
  };

  const parseExpression = (): number => {
    let value = parseMultiplication();
    while (peek()?.value === '+' || peek()?.value === '-') {
      const operator = consume().value;
      const right = parseMultiplication();
      value = operator === '+' ? value + right : value - right;
    }
    return value;
  };

  try {
    const value = parseExpression();
    if (position !== tokens.length) throw new Error('Unsupported or invalid syntax');
    if (!Number.isFinite(value)) throw new Error('Result is out of range');
    return { value, error: null, incomplete: false };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Invalid expression';
    const incomplete = /Expected a number|Missing closing parenthesis/.test(message) ||
      ['+', '-', '*', '/', '('].includes(tokens.at(-1)?.value ?? '');
    return { value: null, error: message, incomplete };
  }
}

export function formatNumber(value: number): string {
  if (Object.is(value, -0)) return '0';
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 10 }).format(value);
}

export type SheetRow = { id: string; expression: string; unit: string };
export type UnitTotal = { unit: string; value: number };

export function aggregate(rows: SheetRow[]): UnitTotal[] {
  const totals = new Map<string, UnitTotal>();
  for (const row of rows) {
    const unit = row.unit.trim();
    const result = calculate(row.expression);
    if (!unit || result.value === null || result.error) continue;
    const key = unit.toLocaleLowerCase();
    const existing = totals.get(key);
    if (existing) existing.value += result.value;
    else totals.set(key, { unit, value: result.value });
  }
  return [...totals.values()];
}
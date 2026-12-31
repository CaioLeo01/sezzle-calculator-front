import { useCallback, useEffect, useState } from 'react';
import { ArrowUpRight, Clock3, Delete, Equal, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/button/Button';
import { Card } from '../../components/card/Card';
import { Toggle } from '../../components/toggle/Toggle';
import { Typography } from '../../components/typography/Typography';
import { useCalculateMutation, useHealthQuery, useHistoryQuery } from '../../queries/calculation.queries';
import { formatExpression, formatNumber, operationLabels, operationSymbols } from '../../types/calculation';
import type { Operation } from '../../types/calculation';
import classes from './CalculatorPage.module.css';

const basicOperations: Operation[] = ['add', 'subtract', 'multiply', 'divide'];
const advancedOperations: Operation[] = ['power', 'sqrt', 'percentage'];
const operationButtonText: Record<Operation, string> = {
  add: '+',
  subtract: '−',
  multiply: '×',
  divide: '÷',
  power: 'xʸ',
  sqrt: '√x',
  percentage: 'x% de',
};

function visibleInput(value: string): string {
  return value.replace('.', ',');
}

function parseInput(value: string): number {
  return Number(value.replace(',', '.'));
}

function describeError(error: unknown): string {
  if (typeof error !== 'object' || error === null || !('status' in error)) {
    return 'Não foi possível conectar à API. Verifique a conexão e tente novamente.';
  }
  const status = Number(error.status);
  if (status === 400) return 'Confira os valores digitados e tente novamente.';
  if (status === 422) return 'Expressão inválida — edite ou pressione AC.';
  return 'Não foi possível concluir o cálculo. Tente novamente.';
}

export function CalculatorPage() {
  const [currentInput, setCurrentInput] = useState('');
  const [firstOperand, setFirstOperand] = useState<string | null>(null);
  const [operation, setOperation] = useState<Operation | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [resultLabel, setResultLabel] = useState<string | null>(null);
  const mutation = useCalculateMutation();
  const history = useHistoryQuery({ limit: 3, offset: 0 });
  const apiHealth = useHealthQuery('ready');
  const result = mutation.data;

  const clear = useCallback(() => {
    setCurrentInput('');
    setFirstOperand(null);
    setOperation(null);
    setFormError(null);
    setResultLabel(null);
    mutation.reset();
  }, [mutation]);

  const appendDigit = useCallback((digit: string) => {
    setFormError(null);
    setResultLabel(null);
    if (result) {
      mutation.reset();
      setFirstOperand(null);
      setOperation(null);
      setCurrentInput(digit === ',' ? '0.' : digit);
      return;
    }
    setCurrentInput((previous) => {
      if (digit === ',' || digit === '.') return previous.includes('.') ? previous : `${previous || '0'}.`;
      if (previous.length >= 24) return previous;
      return `${previous}${digit}`;
    });
  }, [mutation, result]);

  const selectOperation = useCallback((nextOperation: Operation) => {
    setFormError(null);
    setResultLabel(null);
    const candidate = result ? String(result.result) : currentInput;
    if (candidate === '' && firstOperand === null) {
      setFormError('Digite um valor antes de escolher a operação.');
      return;
    }
    if (candidate !== '') setFirstOperand(candidate);
    setCurrentInput('');
    setOperation(nextOperation);
    mutation.reset();
  }, [currentInput, firstOperand, mutation, result]);

  const backspace = useCallback(() => {
    setFormError(null);
    setResultLabel(null);
    if (result) {
      mutation.reset();
      setCurrentInput(String(result.result));
      return;
    }
    setCurrentInput((previous) => previous.slice(0, -1));
  }, [mutation, result]);

  const toggleSign = useCallback(() => {
    setCurrentInput((previous) => (previous.startsWith('-') ? previous.slice(1) : `-${previous || '0'}`));
    setFormError(null);
    setResultLabel(null);
  }, []);

  const calculate = useCallback(async () => {
    if (mutation.isPending) return;
    setFormError(null);
    setResultLabel(null);
    if (!operation) {
      setFormError('Escolha uma operação para continuar.');
      return;
    }

    const rawOperands = operation === 'sqrt'
      ? [firstOperand ?? currentInput]
      : [firstOperand ?? '', currentInput];
    if (rawOperands.some((value) => value.trim() === '')) {
      setFormError('Digite todos os valores antes de calcular.');
      return;
    }

    const operands = rawOperands.map(parseInput);
    if (operands.some((value) => !Number.isFinite(value))) {
      setFormError('Digite valores numéricos válidos.');
      return;
    }

    try {
      const calculation = await mutation.mutateAsync({ operation, operands });
      setCurrentInput(String(calculation.result));
      setResultLabel(`Salvo no histórico #${calculation.id}`);
    } catch (error) {
      setFormError(describeError(error));
    }
  }, [currentInput, firstOperand, mutation, operation]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target;
      if (target instanceof HTMLElement && target.closest('button, input, textarea, select, [contenteditable="true"]')) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (/^[0-9]$/.test(event.key)) {
        event.preventDefault();
        appendDigit(event.key);
      } else if (event.key === '.' || event.key === ',') {
        event.preventDefault();
        appendDigit(',');
      } else if (event.key === '+') {
        event.preventDefault();
        selectOperation('add');
      } else if (event.key === '-') {
        event.preventDefault();
        selectOperation('subtract');
      } else if (event.key === '*') {
        event.preventDefault();
        selectOperation('multiply');
      } else if (event.key === '/') {
        event.preventDefault();
        selectOperation('divide');
      } else if (event.key === 'Enter' || event.key === '=') {
        event.preventDefault();
        void calculate();
      } else if (event.key === 'Escape') {
        event.preventDefault();
        clear();
      } else if (event.key === 'Backspace') {
        event.preventDefault();
        backspace();
      } else if (event.key.toLowerCase() === 'f') {
        setShowAdvanced((value) => !value);
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [appendDigit, backspace, calculate, clear, selectOperation]);

  const expression = result
    ? `${formatExpression(result)} =`
    : operation && firstOperand !== null
      ? operation === 'sqrt'
        ? `√(${visibleInput(firstOperand)})`
        : `${visibleInput(firstOperand)} ${operationSymbols[operation]} ${visibleInput(currentInput) || '…'}`
      : visibleInput(currentInput) || 'Digite um número';

  return (
    <div className={classes.page}>
      <section className={classes.intro}>
        <div>
          <Typography as="p" className={classes.eyebrow} variant="label">CALCULADORA DE PRECISÃO</Typography>
          <Typography as="h1" variant="headline">Uma conta de cada vez.</Typography>
        </div>
        <div aria-live="polite" className={classes.apiStatus}>
          <span aria-hidden="true" className={[classes.statusDot, apiHealth.isSuccess ? classes.online : classes.offline].join(' ')} />
          {apiHealth.isSuccess ? 'API pronta' : 'API indisponível'}
        </div>
      </section>

      <div className={classes.contentGrid}>
        <Card className={classes.calculatorCard}>
          <div className={classes.displayHeader}>
            {formError ? (
              <p className={classes.errorMessage} role="alert">{formError}</p>
            ) : resultLabel ? (
              <p className={classes.successMessage} role="status">{resultLabel}</p>
            ) : (
              <Typography as="p" variant="label">Expressão atual</Typography>
            )}
            <Button aria-label="Limpar tudo" iconOnly onClick={clear} variant="quiet">
              <RotateCcw aria-hidden="true" size={17} />
            </Button>
          </div>
          <div aria-live="polite" className={classes.display}>
            <Typography aria-label="Expressão atual" className={classes.expression} variant="mono">{expression}</Typography>
            <Typography aria-label="Visor da calculadora" className={classes.result} variant="display">
              {result ? formatNumber(result.result) : visibleInput(currentInput) || '0'}
            </Typography>
          </div>
          <div className={classes.modeRow}>
            <div>
              <Typography as="p" variant="title">Operações</Typography>
              <Typography as="p" variant="body">Atalhos: Enter calcula · Esc limpa · F alterna operações</Typography>
            </div>
            <div className={classes.modeLabel}>
              <span>{showAdvanced ? 'Científica' : 'Padrão'}</span>
              <Toggle checked={showAdvanced} label="Mostrar operações avançadas" onChange={setShowAdvanced} />
            </div>
          </div>

          <div aria-label="Operações aritméticas" className={classes.operationRow}>
            {basicOperations.map((item) => (
              <Button
                aria-label={operationLabels[item]}
                aria-pressed={operation === item}
                className={operation === item ? classes.selectedOperator : ''}
                key={item}
                onClick={() => selectOperation(item)}
                variant="secondary"
              >
                {operationButtonText[item]}
              </Button>
            ))}
          </div>

          {showAdvanced && (
            <div aria-label="Operações avançadas" className={classes.advancedRow}>
              {advancedOperations.map((item) => (
                <Button
                  aria-label={operationLabels[item]}
                  aria-pressed={operation === item}
                  className={operation === item ? classes.selectedOperator : ''}
                  key={item}
                  onClick={() => selectOperation(item)}
                  variant="quiet"
                >
                  {operationButtonText[item]}
                </Button>
              ))}
            </div>
          )}

          <div aria-label="Teclado numérico" className={classes.keypad}>
            <Button aria-label="Limpar entrada" onClick={clear} variant="danger">AC</Button>
            <Button aria-label="Alternar sinal" onClick={toggleSign} variant="key">±</Button>
            <Button aria-label="Apagar último dígito" onClick={backspace} variant="key"><Delete aria-hidden="true" size={19} /></Button>
            {['7', '8', '9', '4', '5', '6', '1', '2', '3', '0', ','].map((digit) => (
              <Button aria-label={digit === ',' ? 'Separador decimal' : digit} key={digit} onClick={() => appendDigit(digit)} variant="key">
                {digit}
              </Button>
            ))}
            <Button aria-label="Calcular" className={classes.equals} disabled={mutation.isPending} onClick={() => void calculate()} variant="primary">
              {mutation.isPending ? 'Calculando…' : <><Equal aria-hidden="true" size={20} /><span>Calcular</span></>}
            </Button>
          </div>
        </Card>

        <aside className={classes.recentPanel}>
          <div className={classes.recentHeader}>
            <div className={classes.recentTitle}>
              <Clock3 aria-hidden="true" size={18} />
              <Typography as="h2" variant="title">Recentes</Typography>
            </div>
            <Link className={classes.viewAll} to="/history">Ver tudo <ArrowUpRight aria-hidden="true" size={15} /></Link>
          </div>
          {history.isPending && <p className={classes.muted} role="status">Carregando histórico…</p>}
          {history.isError && <p className={classes.muted} role="status">Histórico indisponível no momento.</p>}
          {history.isSuccess && history.data.items.length === 0 && <p className={classes.muted}>Nenhum cálculo recente.</p>}
          {history.isSuccess && history.data.items.length > 0 && (
            <ul className={classes.recentList}>
              {history.data.items.map((item) => (
                <li key={item.id}>
                  <Link className={classes.recentItem} to={`/history/${item.id}`}>
                    <span>
                      <span className={classes.recentExpression}>{formatExpression(item)}</span>
                      <span className={classes.recentOperation}>{operationLabels[item.operation]}</span>
                    </span>
                    <span className={classes.recentResult}>{formatNumber(item.result)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <div className={classes.keyboardHint}>
            <Typography as="p" variant="label">Atalhos de teclado</Typography>
            <p><kbd>Enter</kbd> calcular <kbd>Esc</kbd> limpar</p>
          </div>
        </aside>
      </div>
    </div>
  );
}

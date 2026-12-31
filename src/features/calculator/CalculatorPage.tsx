import { useCallback, useEffect, useRef, useState } from 'react';
import { Delete, Equal } from 'lucide-react';
import { Button } from '../../components/button/Button';
import { Card } from '../../components/card/Card';
import { Toast } from '../../components/toast/Toast';
import type { ToastVariant } from '../../components/toast/Toast';
import { Toggle } from '../../components/toggle/Toggle';
import { Typography } from '../../components/typography/Typography';
import { useCalculateMutation } from '../../queries/calculation.queries';
import { formatExpression, formatNumber, operationLabels, operationSymbols } from '../../types/calculation';
import type { Operation } from '../../types/calculation';
import classes from './CalculatorPage.module.css';

const advancedOperations: Operation[] = ['power', 'sqrt', 'percentage'];
type ToastState = { id: number; variant: ToastVariant; title: string; message: string };
type ToastPayload = Omit<ToastState, 'id'>;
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
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastSequence = useRef(0);
  const presentToast = useCallback((nextToast: ToastPayload) => {
    toastSequence.current += 1;
    setToast({ ...nextToast, id: toastSequence.current });
  }, []);
  const dismissToast = useCallback(() => setToast(null), []);
  const mutation = useCalculateMutation();
  const result = mutation.data;

  const clear = useCallback(() => {
    setCurrentInput('');
    setFirstOperand(null);
    setOperation(null);
    setToast(null);
    mutation.reset();
  }, [mutation]);

  const appendDigit = useCallback((digit: string) => {
    setToast(null);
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
    setToast(null);
    const candidate = result ? String(result.result) : currentInput;
    if (candidate === '' && firstOperand === null) {
      presentToast({ variant: 'error', title: 'Digite um valor', message: 'Informe um número antes de escolher a operação.' });
      return;
    }
    if (candidate !== '') setFirstOperand(candidate);
    setCurrentInput('');
    setOperation(nextOperation);
    mutation.reset();
  }, [currentInput, firstOperand, mutation, presentToast, result]);

  const backspace = useCallback(() => {
    setToast(null);
    if (result) {
      mutation.reset();
      setCurrentInput(String(result.result));
      return;
    }
    setCurrentInput((previous) => previous.slice(0, -1));
  }, [mutation, result]);

  const toggleSign = useCallback(() => {
    setCurrentInput((previous) => (previous.startsWith('-') ? previous.slice(1) : `-${previous || '0'}`));
    setToast(null);
  }, []);

  const calculate = useCallback(async () => {
    if (mutation.isPending) return;
    setToast(null);
    if (!operation) {
      presentToast({ variant: 'error', title: 'Escolha uma operação', message: 'Selecione uma operação para continuar o cálculo.' });
      return;
    }

    const rawOperands = operation === 'sqrt'
      ? [firstOperand ?? currentInput]
      : [firstOperand ?? '', currentInput];
    if (rawOperands.some((value) => value.trim() === '')) {
      presentToast({ variant: 'error', title: 'Faltam valores', message: 'Digite todos os valores antes de calcular.' });
      return;
    }

    const operands = rawOperands.map(parseInput);
    if (operands.some((value) => !Number.isFinite(value))) {
      presentToast({ variant: 'error', title: 'Valor inválido', message: 'Digite valores numéricos válidos.' });
      return;
    }

    try {
      presentToast({ variant: 'default', title: 'Calculando', message: 'Aguardando resposta da API.' });
      const calculation = await mutation.mutateAsync({ operation, operands });
      setCurrentInput(String(calculation.result));
      presentToast({
        variant: 'success',
        title: 'Cálculo salvo',
        message: `Resultado ${formatNumber(calculation.result)} · histórico #${calculation.id}.`,
      });
    } catch (error) {
      presentToast({ variant: 'error', title: 'Não foi possível calcular', message: describeError(error) });
    }
  }, [currentInput, firstOperand, mutation, operation, presentToast]);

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
  const renderOperation = (item: Operation) => (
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
  );

  return (
    <div className={classes.page}>
      <section className={classes.intro}>
        <div>
          <Typography as="p" className={classes.eyebrow} variant="label">CALCULADORA DE PRECISÃO</Typography>
          <Typography as="h1" variant="headline">Uma conta de cada vez.</Typography>
        </div>
      </section>

      <div className={classes.contentGrid}>
        <Card className={classes.calculatorCard}>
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

          <div aria-label="Teclado da calculadora" className={classes.keypad} role="group">
            <Button aria-label="AC, limpar entrada" onClick={clear} variant="danger">AC</Button>
            <Button aria-label="Alternar sinal" onClick={toggleSign} variant="key">±</Button>
            <Button aria-label="Apagar último dígito" onClick={backspace} variant="key"><Delete aria-hidden="true" size={19} /></Button>
            {renderOperation('divide')}
            {['7', '8', '9'].map((digit) => (
              <Button aria-label={digit === ',' ? 'Separador decimal' : digit} key={digit} onClick={() => appendDigit(digit)} variant="key">
                {digit}
              </Button>
            ))}
            {renderOperation('multiply')}
            {['4', '5', '6'].map((digit) => (
              <Button aria-label={digit} key={digit} onClick={() => appendDigit(digit)} variant="key">{digit}</Button>
            ))}
            {renderOperation('subtract')}
            {['1', '2', '3'].map((digit) => (
              <Button aria-label={digit} key={digit} onClick={() => appendDigit(digit)} variant="key">{digit}</Button>
            ))}
            {renderOperation('add')}
            <Button aria-label="0" className={classes.zero} onClick={() => appendDigit('0')} variant="key">0</Button>
            <Button aria-label="Separador decimal" onClick={() => appendDigit(',')} variant="key">,</Button>
            <Button aria-label="Calcular" className={classes.equals} disabled={mutation.isPending} onClick={() => void calculate()} variant="primary">
              {mutation.isPending ? 'Calculando…' : <><Equal aria-hidden="true" size={20} /><span>Calcular</span></>}
            </Button>
          </div>
        </Card>

      </div>
      {toast && (
        <Toast
          key={toast.id}
          message={toast.message}
          onClose={dismissToast}
          title={toast.title}
          variant={toast.variant}
        />
      )}
    </div>
  );
}

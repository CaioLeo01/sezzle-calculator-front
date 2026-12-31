import { useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowUpRight, ClipboardCopy, Search } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from '../../components/button/Button';
import { Card } from '../../components/card/Card';
import { Typography } from '../../components/typography/Typography';
import { useCalculationQuery, useHistoryQuery } from '../../queries/calculation.queries';
import { formatExpression, formatNumber, operationLabels, operationSymbols, safeCreatedAt } from '../../types/calculation';
import classes from './HistoryPage.module.css';

const pageSize = 10;

function formatDateTime(value: string): string {
  const date = safeCreatedAt(value);
  if (!date) return 'Data indisponível';
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

function formatTime(value: string): string {
  const date = safeCreatedAt(value);
  if (!date) return '—';
  return new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(date);
}

function HistoryDetails({ id }: { id: number }) {
  const calculation = useCalculationQuery(id);
  const [copied, setCopied] = useState(false);

  async function copyResult() {
    if (!calculation.data || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(String(calculation.data.result));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className={classes.detailLayout}>
      <Link className={classes.backLink} to="/history"><ArrowLeft aria-hidden="true" size={17} /> Voltar ao histórico</Link>
      <Card className={classes.detailCard}>
        {calculation.isPending && <p className={classes.statusText} role="status">Carregando detalhes…</p>}
        {calculation.isError && (
          <div className={classes.statusBlock} role="alert">
            <Typography as="h2" variant="title">Cálculo não encontrado</Typography>
            <p>Esse registro não está disponível. Volte ao histórico e tente outro item.</p>
          </div>
        )}
        {calculation.isSuccess && (
          <>
            <div className={classes.detailHeader}>
              <div>
                <Typography as="p" variant="label">DETALHES DO CÁLCULO</Typography>
                <Typography as="h2" variant="headline">Cálculo #{calculation.data.id}</Typography>
              </div>
              <span className={classes.operationBadge}>{operationLabels[calculation.data.operation]}</span>
            </div>
            <p className={classes.detailDate}>{formatDateTime(calculation.data.createdAt)}</p>
            <div className={classes.detailExpression}>{formatExpression(calculation.data)}</div>
            <Typography as="p" className={classes.resultLabel} variant="label">RESULTADO</Typography>
            <Typography as="p" className={classes.detailResult} variant="display">{formatNumber(calculation.data.result)}</Typography>
            <div className={classes.detailActions}>
              <Button onClick={() => void copyResult()} variant="quiet"><ClipboardCopy aria-hidden="true" size={17} />{copied ? 'Resultado copiado' : 'Copiar resultado'}</Button>
              <Link className={classes.openCalculator} to="/">Abrir calculadora <ArrowUpRight aria-hidden="true" size={16} /></Link>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}

export function HistoryPage() {
  const navigate = useNavigate();
  const params = useParams<{ id: string }>();
  const routeId = params.id ? Number(params.id) : null;
  const [offset, setOffset] = useState(0);
  const [searchId, setSearchId] = useState('');
  const [searchError, setSearchError] = useState<string | null>(null);
  const history = useHistoryQuery({ limit: pageSize, offset });

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id = Number(searchId);
    if (!Number.isInteger(id) || id <= 0) {
      setSearchError('Digite um número de cálculo válido.');
      return;
    }
    setSearchError(null);
    navigate(`/history/${id}`);
  }

  if (routeId !== null) {
    if (!Number.isInteger(routeId) || routeId <= 0) {
      return (
        <section className={classes.page}>
          <Link className={classes.backLink} to="/history"><ArrowLeft aria-hidden="true" size={17} /> Voltar ao histórico</Link>
          <p className={classes.statusText} role="alert">Identificador de cálculo inválido.</p>
        </section>
      );
    }
    return <section className={classes.page}><HistoryDetails id={routeId} /></section>;
  }

  const pagination = history.data?.pagination;
  const total = pagination?.total ?? 0;
  const currentPage = Math.floor(offset / pageSize) + 1;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));

  return (
    <section className={classes.page}>
      <div className={classes.heading}>
        <div>
          <Typography as="p" className={classes.eyebrow} variant="label">SEUS CÁLCULOS</Typography>
          <Typography as="h1" variant="headline">Histórico</Typography>
          <Typography as="p" className={classes.subtitle} variant="body">Consulte os resultados processados pela API.</Typography>
        </div>
        <Link className={classes.backLink} to="/"><ArrowLeft aria-hidden="true" size={17} /> Voltar à calculadora</Link>
      </div>

      <Card className={classes.historyCard}>
        <div className={classes.filters}>
          <div className={classes.filterTitle}>
            <Typography as="h2" variant="title">Todos os cálculos</Typography>
            {pagination && <span className={classes.count}>{pagination.total} registros</span>}
          </div>
          <form className={classes.searchForm} onSubmit={submitSearch}>
            <label className={classes.srOnly} htmlFor="calculation-id">Buscar pelo número do cálculo</label>
            <input
              autoComplete="off"
              id="calculation-id"
              inputMode="numeric"
              onChange={(event) => setSearchId(event.currentTarget.value)}
              placeholder="Buscar por ID"
              type="search"
              value={searchId}
            />
            <Button aria-label="Buscar cálculo" iconOnly type="submit" variant="quiet"><Search aria-hidden="true" size={17} /></Button>
          </form>
        </div>
        {searchError && <p className={classes.inlineError} role="alert">{searchError}</p>}

        {history.isPending && <p className={classes.statusText} role="status">Carregando histórico…</p>}
        {history.isError && (
          <div className={classes.emptyState} role="alert">
            <Typography as="h3" variant="title">Não foi possível carregar o histórico</Typography>
            <p>Confira a conexão com a API e tente novamente.</p>
            <Button onClick={() => void history.refetch()} variant="quiet">Tentar novamente</Button>
          </div>
        )}
        {history.isSuccess && history.data.items.length === 0 && (
          <div className={classes.emptyState}>
            <span aria-hidden="true" className={classes.emptyIcon}>∅</span>
            <Typography as="h3" variant="title">Nenhum cálculo encontrado</Typography>
            <p>Faça um novo cálculo para que ele apareça aqui.</p>
            <Link className={classes.openCalculator} to="/">Ir para a calculadora <ArrowUpRight aria-hidden="true" size={16} /></Link>
          </div>
        )}
        {history.isSuccess && history.data.items.length > 0 && (
          <>
            <ul className={classes.historyList}>
              {history.data.items.map((item) => (
                <li key={item.id}>
                  <Link aria-label={`Abrir cálculo ${item.id}: ${formatExpression(item)} igual a ${formatNumber(item.result)}`} className={classes.historyRow} to={`/history/${item.id}`}>
                    <span className={classes.historyIcon} aria-hidden="true">{operationSymbols[item.operation]}</span>
                    <span className={classes.rowExpression}>
                      <span className={classes.expressionText}>{formatExpression(item)}</span>
                      <span className={classes.operationText}>{operationLabels[item.operation]} · {formatDateTime(item.createdAt)}</span>
                    </span>
                    <span className={classes.rowResult}>
                      <strong>= {formatNumber(item.result)}</strong>
                      <time dateTime={item.createdAt}>{formatTime(item.createdAt)}</time>
                    </span>
                    <ArrowUpRight aria-hidden="true" className={classes.rowArrow} size={16} />
                  </Link>
                </li>
              ))}
            </ul>
            <div className={classes.pagination}>
              <span aria-live="polite">Página {currentPage} de {pageCount}</span>
              <div>
                <Button disabled={offset === 0 || history.isFetching} onClick={() => setOffset(Math.max(0, offset - pageSize))} variant="quiet">Anterior</Button>
                <Button disabled={offset + pageSize >= total || history.isFetching} onClick={() => setOffset(offset + pageSize)} variant="quiet">Próxima</Button>
              </div>
            </div>
          </>
        )}
      </Card>
    </section>
  );
}

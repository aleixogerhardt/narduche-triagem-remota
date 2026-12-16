import { useQuery } from '@tanstack/react-query'
import { motion } from 'motion/react'
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardList,
  Printer,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  Card,
  EmptyState,
  PageHeader,
  Spinner,
  StatusBadge,
} from '../components/ui'
import { useAuth } from '../context/useAuth'
import { formatDate } from '../lib/utils'
import { useTicketRealtime } from '../lib/useTicketRealtime'
import {
  listCompanies,
  listPrinters,
  listTickets,
} from '../services/api'

export function DashboardPage() {
  const { profile } = useAuth()

  useTicketRealtime()

  const tickets = useQuery({
    queryKey: ['tickets'],
    queryFn: listTickets,
  })

  const printers = useQuery({
    queryKey: ['printers'],
    queryFn: listPrinters,
  })

  const companies = useQuery({
    queryKey: ['companies'],
    queryFn: listCompanies,
    enabled: profile?.role === 'admin',
  })

  if (tickets.isLoading || printers.isLoading) return <Spinner />

  const open = (tickets.data ?? []).filter(t =>
    ['open', 'in_progress', 'waiting_customer'].includes(t.status),
  ).length

  const resolved = (tickets.data ?? []).filter(
    t => t.status === 'resolved',
  ).length

  const isAdmin = profile?.role === 'admin'

  const stats =
    isAdmin
      ? ([
          [Building2, 'Empresas', companies.data?.length ?? 0],
          [Printer, 'Equipamentos', printers.data?.length ?? 0],
          [ClipboardList, 'Chamados ativos', open],
          [CheckCircle2, 'Resolvidos', resolved],
        ] as const)
      : ([
          [Printer, 'Equipamentos', printers.data?.length ?? 0],
          [ClipboardList, 'Chamados ativos', open],
          [CheckCircle2, 'Resolvidos', resolved],
        ] as const)

  return (
    <div className="w-full min-w-0 max-w-full">
      <PageHeader
        eyebrow="Narduche"
        title={isAdmin ? 'Painel administrativo' : 'Olá, ' + (profile?.full_name?.split(' ')[0] ?? 'usuário')}
        description={
          isAdmin
            ? 'Gerencie empresas e equipamentos e acompanhe os chamados técnicos em um só lugar.'
            : profile?.role === 'client'
              ? 'Faça uma triagem antes de abrir um chamado. O diagnóstico fica registrado para a equipe técnica.'
              : 'Acompanhe os chamados e organize os atendimentos técnicos.'
        }
        action={
          profile?.role === 'client' ? (
            <Link
              to="/triagem"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white"
            >
              Iniciar triagem
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : undefined
        }
      />

      <div className="grid w-full min-w-0 max-w-full grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(([Icon, label, value], i) => {
          const C = Icon

          return (
            <motion.div
              key={label}
              className="min-w-0"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className="h-full w-full min-w-0">
                <div className="flex min-w-0 items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm text-slate-500">{label}</div>
                    <div className="mt-2 text-3xl font-black text-white">
                      {value}
                    </div>
                  </div>

                  <div className="shrink-0 rounded-xl bg-indigo-500/10 p-2.5 text-indigo-300">
                    <C className="h-5 w-5" />
                  </div>
                </div>
              </Card>
            </motion.div>
          )
        })}
      </div>

      <div className="mx-auto mt-6 w-full min-w-0 max-w-5xl">
        <Card className="w-full min-w-0 max-w-full">
          <div className="mb-5 flex min-w-0 flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-bold text-white">Chamados recentes</h2>
              <p className="mt-1 text-sm text-slate-400">
                Consulte os atendimentos registrados e acompanhe o andamento de cada solicitação.
              </p>
            </div>

            <Link
              to="/chamados"
              className="shrink-0 text-sm font-semibold text-indigo-300"
            >
              Ver todos
            </Link>
          </div>

          {(tickets.data?.length ?? 0) === 0 ? (
            <EmptyState
              title="Nenhum chamado"
              description="Quando uma triagem for encaminhada para atendimento, o chamado aparecerá aqui."
            />
          ) : (
            <div className="w-full min-w-0 space-y-3">
              {tickets.data!.slice(0, 5).map(t => (
                <Link
                  key={t.id}
                  to={'/chamados/' + t.id}
                  className="flex w-full min-w-0 items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/30 p-4 transition hover:border-slate-700"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-slate-200 sm:text-base">
                      {t.ticket_number} · {t.issue_categories?.name ?? 'Chamado'}
                    </div>

                    <div className="mt-1 truncate text-xs text-slate-400 sm:text-sm">
                      {t.printers?.name} · {formatDate(t.created_at)}
                    </div>
                  </div>

                  <div className="shrink-0">
                    <StatusBadge status={t.status} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}

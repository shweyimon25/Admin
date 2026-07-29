import { FolderKanban, Loader2, Package, Shield, Users } from "lucide-react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useOverviewStats } from "@/api-config/queries/overview.queries"
import { formatEnumLabel } from "@/pages/projects/schema/project.constants"
import { formatPercentage } from "@/lib/format-percentage"

const STATUS_COLORS: Record<string, string> = {
  OPEN: "#94a3b8",
  ON_TRACK: "#10b981",
  INDICATION_OF_DELAY: "#f59e0b",
  DELAYED: "#ef4444",
  COMPLETED: "#0ea5e9",
  CLOSE: "#64748b",
}

const STAGE_COLORS = [
  "#0ea5e9",
  "#6366f1",
  "#14b8a6",
  "#8b5cf6",
  "#64748b",
]

function toChartData(record: Record<string, number> | undefined) {
  if (!record) return []
  return Object.entries(record).map(([key, value]) => ({
    key,
    name: formatEnumLabel(key),
    value,
  }))
}

export function DashboardPage() {
  const { data, isLoading, isError, error } = useOverviewStats()

  const statusData = toChartData(data?.projects.byStatus)
  const stageData = toChartData(data?.projects.byStage)
  const deliverableStatusData = toChartData(data?.deliveriables.byStatus)

  const summaryCards = [
    {
      title: "Users",
      value: data?.users.total ?? 0,
      detail: `${data?.users.active ?? 0} active · ${data?.users.inactive ?? 0} inactive`,
      icon: Users,
    },
    {
      title: "Roles",
      value: data?.roles.total ?? 0,
      detail: "Total roles configured",
      icon: Shield,
    },
    {
      title: "Projects",
      value: data?.projects.total ?? 0,
      detail: `Avg progress ${formatPercentage(data?.projects.averagePercentage ?? 0)}`,
      icon: FolderKanban,
    },
    {
      title: "Deliverables",
      value: data?.deliveriables.total ?? 0,
      detail: "Across all projects",
      icon: Package,
    },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Dashboard
        </h1>
        <p className="mt-1 text-muted-foreground">
          Portfolio overview across users, roles, projects, and deliverables.
        </p>
      </div>

      {isError ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-8 text-center">
          <p className="text-sm font-medium text-destructive">
            Failed to load overview
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {error instanceof Error ? error.message : "Something went wrong."}
          </p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {summaryCards.map((card) => (
              <Card key={card.title} className="overflow-hidden">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {card.title}
                  </CardTitle>
                  <card.icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  ) : (
                    <>
                      <div className="text-2xl font-bold tabular-nums">
                        {card.value}
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {card.detail}
                      </p>
                    </>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Projects by status</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Distribution across delivery statuses
                </p>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  {isLoading ? (
                    <div className="flex h-full items-center justify-center">
                      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={statusData} margin={{ left: -10, right: 8 }}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          className="stroke-muted"
                        />
                        <XAxis
                          dataKey="name"
                          tick={{ fontSize: 11 }}
                          interval={0}
                          angle={-20}
                          textAnchor="end"
                          height={60}
                        />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                        <Tooltip
                          cursor={{ fill: "hsl(var(--muted))" }}
                          contentStyle={{
                            borderRadius: "var(--radius)",
                            border: "1px solid hsl(var(--border))",
                            background: "hsl(var(--popover))",
                          }}
                        />
                        <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                          {statusData.map((entry) => (
                            <Cell
                              key={entry.key}
                              fill={STATUS_COLORS[entry.key] ?? "#94a3b8"}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Projects by stage</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Where projects sit in the lifecycle
                </p>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  {isLoading ? (
                    <div className="flex h-full items-center justify-center">
                      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={stageData} margin={{ left: -10, right: 8 }}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          className="stroke-muted"
                        />
                        <XAxis
                          dataKey="name"
                          tick={{ fontSize: 11 }}
                          interval={0}
                          angle={-20}
                          textAnchor="end"
                          height={60}
                        />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                        <Tooltip
                          cursor={{ fill: "hsl(var(--muted))" }}
                          contentStyle={{
                            borderRadius: "var(--radius)",
                            border: "1px solid hsl(var(--border))",
                            background: "hsl(var(--popover))",
                          }}
                        />
                        <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                          {stageData.map((entry, index) => (
                            <Cell
                              key={entry.key}
                              fill={STAGE_COLORS[index % STAGE_COLORS.length]}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Deliverables by status</CardTitle>
              <p className="text-sm text-muted-foreground">
                Checkpoint health across the portfolio
              </p>
            </CardHeader>
            <CardContent>
              <div className="h-[280px]">
                {isLoading ? (
                  <div className="flex h-full items-center justify-center">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={deliverableStatusData}
                      margin={{ left: -10, right: 8 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        className="stroke-muted"
                      />
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 11 }}
                        interval={0}
                        angle={-20}
                        textAnchor="end"
                        height={60}
                      />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip
                        cursor={{ fill: "hsl(var(--muted))" }}
                        contentStyle={{
                          borderRadius: "var(--radius)",
                          border: "1px solid hsl(var(--border))",
                          background: "hsl(var(--popover))",
                        }}
                      />
                      <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                        {deliverableStatusData.map((entry) => (
                          <Cell
                            key={entry.key}
                            fill={STATUS_COLORS[entry.key] ?? "#94a3b8"}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}

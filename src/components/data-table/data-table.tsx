import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type PaginationState,
} from "@tanstack/react-table"
import { Users } from "lucide-react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { DataTablePagination } from "@/components/data-table/data-table-pagination"
import { cn } from "@/lib/utils"

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  isLoading?: boolean
  pageCount?: number
  totalCount?: number
  pagination?: PaginationState
  onPaginationChange?: (pagination: PaginationState) => void
  emptyMessage?: string
  className?: string
}

function getStickyColumnClass(columnId: string, type: "head" | "cell") {
  if (columnId === "actions") {
    return cn(
      "sticky right-0 z-20 border-l border-border",
      type === "head" && "bg-muted",
      type === "cell" && "bg-card group-hover:bg-muted"
    )
  }

  return undefined
}

function TableSkeleton({ columns, rows = 5 }: { columns: number; rows?: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <TableRow key={rowIndex} className="hover:bg-transparent">
          {Array.from({ length: columns }).map((_, colIndex) => (
            <TableCell key={colIndex}>
              <div
                className={cn(
                  "h-4 animate-pulse rounded bg-muted",
                  colIndex === 0 && "w-24",
                  colIndex !== 0 && "w-full max-w-[120px]"
                )}
              />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  )
}

export function DataTable<TData, TValue>({
  columns,
  data,
  isLoading = false,
  pageCount = 0,
  totalCount = 0,
  pagination,
  onPaginationChange,
  emptyMessage = "No results found.",
  className,
}: DataTableProps<TData, TValue>) {
  const table = useReactTable({
    data,
    columns,
    pageCount,
    state: pagination ? { pagination } : undefined,
    onPaginationChange: onPaginationChange
      ? (updater) => {
          const next =
            typeof updater === "function"
              ? updater(pagination ?? { pageIndex: 0, pageSize: 10 })
              : updater
          onPaginationChange(next)
        }
      : undefined,
    manualPagination: true,
    getCoreRowModel: getCoreRowModel(),
  })

  return (
    <div className={cn("space-y-4", className)}>
      <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <Table className="min-w-[900px]">
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow
                key={headerGroup.id}
                className="border-b bg-muted/30 hover:bg-muted/30"
              >
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    className={cn(
                      "h-12 whitespace-nowrap text-sm font-medium text-muted-foreground",
                      getStickyColumnClass(header.column.id, "head")
                    )}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableSkeleton columns={columns.length} />
            ) : table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  className="group border-b last:border-0"
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className={cn(
                        "py-4",
                        getStickyColumnClass(cell.column.id, "cell")
                      )}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={columns.length} className="h-52 p-0">
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                      <Users className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <p className="text-sm font-medium text-foreground">
                      {emptyMessage}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Try adjusting your search or filters.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {onPaginationChange && (
        <DataTablePagination
          table={table}
          totalCount={totalCount}
          onPageSizeChange={(pageSize) =>
            onPaginationChange({ pageIndex: 0, pageSize })
          }
        />
      )}
    </div>
  )
}

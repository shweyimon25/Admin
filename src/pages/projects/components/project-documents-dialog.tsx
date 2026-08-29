import { useRef, useState } from "react"
import {
  Download,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  Loader2,
  Trash2,
  Upload,
} from "lucide-react"
import type { Project } from "@/api-config/types"
import {
  useDeleteProjectDocument,
  useProjectDocuments,
  useUploadProjectDocuments,
} from "@/api-config/queries/project-documents.queries"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useToast } from "@/components/ui/toast"
import { crudToast } from "@/lib/crud-toast"
import { formatDate } from "@/lib/format-date"
import { resolveMediaUrl } from "@/lib/media"
import { cn } from "@/lib/utils"
import { usePermissions } from "@/hooks/use-permissions"

interface ProjectDocumentsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  project: Project | null
}

function getFormatBadgeClass(format: string) {
  switch (format.toUpperCase()) {
    case "PDF":
      return "border-red-200 bg-red-50 text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
    case "DOC":
    case "DOCX":
      return "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900/50 dark:bg-blue-950/40 dark:text-blue-300"
    case "XLS":
    case "XLSX":
    case "CSV":
      return "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300"
    case "PPT":
    case "PPTX":
      return "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-300"
    default:
      return "border-border bg-muted/40 text-muted-foreground"
  }
}

function DocumentFileIcon({ format }: { format: string }) {
  const normalized = format.toUpperCase()

  if (["XLS", "XLSX", "CSV"].includes(normalized)) {
    return <FileSpreadsheet className="size-4 shrink-0 text-amber-600" />
  }

  return <FileText className="size-4 shrink-0 text-blue-600" />
}

export function ProjectDocumentsDialog({
  open,
  onOpenChange,
  project,
}: ProjectDocumentsDialogProps) {
  const { canEditProject } = usePermissions()
  const toast = useToast()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const projectId = project?.id ?? null
  const canManage = project ? canEditProject(project) : false

  const { data: documents = [], isLoading } = useProjectDocuments(
    projectId,
    open,
  )
  const uploadMutation = useUploadProjectDocuments()
  const deleteMutation = useDeleteProjectDocument()

  const handleUploadClick = () => {
    fileInputRef.current?.click()
  }

  const handleFilesSelected = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ""

    if (!projectId || files.length === 0) return

    try {
      await uploadMutation.mutateAsync({ projectId, files })
      toast.success({
        title: "Documents uploaded",
        description: `${files.length} file${files.length === 1 ? "" : "s"} uploaded successfully.`,
      })
    } catch {
      // Error toast handled by API interceptor.
    }
  }

  const handleDelete = async (documentId: number, name: string) => {
    if (!projectId) return

    setDeletingId(documentId)
    try {
      await deleteMutation.mutateAsync({ projectId, documentId })
      toast.success(crudToast.deleted("Document", name))
    } catch {
      // Error toast handled by API interceptor.
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl gap-0 overflow-hidden p-0">
        <DialogHeader className="border-b border-border/60 px-6 py-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <DialogTitle className="flex items-center gap-2">
                <FolderOpen className="size-5 text-violet-600" />
                Document Repository
              </DialogTitle>
              <DialogDescription className="mt-1">
                {project
                  ? `Manage documents for ${project.name}`
                  : "Upload and manage project documents"}
              </DialogDescription>
            </div>
            {canManage ? (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  className="hidden"
                  onChange={handleFilesSelected}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="shrink-0"
                  onClick={handleUploadClick}
                  disabled={uploadMutation.isPending}
                >
                  {uploadMutation.isPending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Upload className="size-4" />
                  )}
                  Upload
                </Button>
              </>
            ) : null}
          </div>
        </DialogHeader>

        <div className="max-h-[28rem] overflow-auto px-6 py-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-16 text-muted-foreground">
              <Loader2 className="mr-2 size-5 animate-spin" />
              Loading documents...
            </div>
          ) : documents.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border/70 bg-muted/20 px-4 py-12 text-center">
              <FolderOpen className="mx-auto size-8 text-muted-foreground/70" />
              <p className="mt-3 text-sm font-medium text-foreground">
                No documents yet
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {canManage
                  ? "Upload project files using the Upload button above."
                  : "No documents have been uploaded for this project."}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Document Name</TableHead>
                  <TableHead>Format</TableHead>
                  <TableHead>Last Updated</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {documents.map((document) => {
                  const downloadUrl = resolveMediaUrl(document.filePath)

                  return (
                    <TableRow key={document.id}>
                      <TableCell>
                        <div className="flex min-w-[12rem] items-center gap-2">
                          <DocumentFileIcon format={document.format} />
                          <span className="font-medium text-foreground">
                            {document.name}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={cn(
                            "font-semibold",
                            getFormatBadgeClass(document.format),
                          )}
                        >
                          {document.format}
                        </Badge>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-muted-foreground">
                        {formatDate(document.updatedAt)}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {document.owner || "—"}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          {downloadUrl ? (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="size-8"
                              asChild
                            >
                              <a
                                href={downloadUrl}
                                download={document.originalName}
                                target="_blank"
                                rel="noreferrer"
                              >
                                <Download className="size-4" />
                              </a>
                            </Button>
                          ) : null}
                          {canManage ? (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="size-8 text-destructive hover:text-destructive"
                              onClick={() =>
                                handleDelete(document.id, document.name)
                              }
                              disabled={deletingId === document.id}
                            >
                              {deletingId === document.id ? (
                                <Loader2 className="size-4 animate-spin" />
                              ) : (
                                <Trash2 className="size-4" />
                              )}
                            </Button>
                          ) : null}
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </div>

        <DialogFooter className="border-t border-border/60 px-6 py-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

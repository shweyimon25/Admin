import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import type { Task } from "@/api-config/types"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useUpdateTask } from "@/api-config/queries/tasks.queries"
import { TaskFormFields } from "@/pages/tasks/components/task-form-fields"
import {
  taskSchema,
  defaultTaskFormValues,
  taskToFormValues,
  formValuesToPayload,
  type TaskFormValues,
} from "@/pages/tasks/schema/task.schema"
import { useToast } from "@/components/ui/toast"
import { crudToast } from "@/lib/crud-toast"

interface EditTaskDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  task: Task | null
}

export function EditTaskDialog({
  open,
  onOpenChange,
  task,
}: EditTaskDialogProps) {
  const { mutate: updateTask, isPending } = useUpdateTask()
  const toast = useToast()

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: defaultTaskFormValues,
  })

  useEffect(() => {
    if (!open || !task) return
    reset(taskToFormValues(task))
  }, [open, task, reset])

  const onSubmit = (values: TaskFormValues) => {
    if (!task) return

    updateTask(
      { id: task.id, payload: formValuesToPayload(values) },
      { onSuccess: () => {
          toast.success(crudToast.updated("Task", values.name))
          onOpenChange(false)
        } }
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit Task</DialogTitle>
          <DialogDescription>
            Update task details and progress.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <TaskFormFields
            idPrefix="edit-task"
            selectKey={task?.id}
            register={register}
            control={control}
            errors={errors}
            watch={watch}
            setValue={setValue}
          />

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending || !task}>
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save changes"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

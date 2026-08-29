import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useCreateTask } from "@/api-config/queries/tasks.queries"
import { TaskFormFields } from "@/pages/tasks/components/task-form-fields"
import {
  taskSchema,
  defaultTaskFormValues,
  formValuesToPayload,
  type TaskFormValues,
} from "@/pages/tasks/schema/task.schema"
import { useToast } from "@/components/ui/toast"
import { crudToast } from "@/lib/crud-toast"

interface CreateTaskDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreateTaskDialog({
  open,
  onOpenChange,
}: CreateTaskDialogProps) {
  const { mutate: createTask, isPending } = useCreateTask()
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
    if (open) {
      reset(defaultTaskFormValues)
    }
  }, [open, reset])

  const onSubmit = (values: TaskFormValues) => {
    createTask(formValuesToPayload(values), {
      onSuccess: () => {
        toast.success(crudToast.created("Task", values.name))
        onOpenChange(false)
      },
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Add Task</DialogTitle>
          <DialogDescription>
            Create a new task linked to a project.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <TaskFormFields
            idPrefix="create-task"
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
            <Button type="submit" disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                "Create task"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

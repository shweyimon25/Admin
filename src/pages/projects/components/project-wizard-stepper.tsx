import { Check } from "lucide-react"
import { cn } from "@/lib/utils"

const STEPS = [
  { number: 1, label: "Basic Information" },
  { number: 2, label: "Alignment & Resources" },
  { number: 3, label: "Review" },
] as const

interface ProjectWizardStepperProps {
  currentStep: number
  className?: string
}

export function ProjectWizardStepper({
  currentStep,
  className,
}: ProjectWizardStepperProps) {
  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex items-start justify-between gap-6">
        <div className="flex min-w-0 flex-1 items-start">
          {STEPS.map((step, index) => {
            const isActive = currentStep === step.number
            const isCompleted = currentStep > step.number

            return (
              <div
                key={step.number}
                className="flex min-w-0 flex-1 flex-col items-center"
              >
                <div className="flex w-full items-center">
                  <div
                    className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 text-sm font-semibold transition-all",
                      isActive &&
                        "border-primary bg-primary text-primary-foreground shadow-sm",
                      isCompleted &&
                        "border-primary/60 bg-primary/10 text-primary",
                      !isActive &&
                        !isCompleted &&
                        "border-muted-foreground/25 bg-background text-muted-foreground"
                    )}
                    aria-current={isActive ? "step" : undefined}
                  >
                    {isCompleted ? (
                      <Check className="h-4 w-4" strokeWidth={2.5} />
                    ) : (
                      step.number
                    )}
                  </div>
                  {index < STEPS.length - 1 ? (
                    <div
                      className={cn(
                        "mx-2 h-0.5 min-w-[20px] flex-1 rounded-full transition-colors",
                        isCompleted ? "bg-primary/50" : "bg-border"
                      )}
                    />
                  ) : null}
                </div>
                <p
                  className={cn(
                    "mt-2 hidden max-w-[7rem] text-center text-xs leading-tight sm:block",
                    isActive && "font-medium text-foreground",
                    isCompleted && "text-muted-foreground",
                    !isActive && !isCompleted && "text-muted-foreground/70"
                  )}
                >
                  {step.label}
                </p>
              </div>
            )
          })}
        </div>
        <p className="shrink-0 pt-1 text-xs font-medium text-muted-foreground">
          Step {currentStep} of {STEPS.length}
        </p>
      </div>
      <div className="rounded-lg border bg-muted/30 px-4 py-3">
        <p className="text-sm font-semibold text-foreground">
          {STEPS[currentStep - 1]?.label}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {currentStep === 1 &&
            "Enter the core project details and assign project managers."}
          {currentStep === 2 &&
            "Link strategic alignments and assign project resources."}
          {currentStep === 3 &&
            "Review your entries, then create the project."}
        </p>
      </div>
    </div>
  )
}

export const PROJECT_CREATE_STEP_COUNT = STEPS.length

export const PROJECT_CREATE_STEP_FIELDS = {
  1: ["name", "department", "stage", "ownerIds"] as const,
  2: ["strategicAlignmentIds", "projectResourceIds"] as const,
} as const

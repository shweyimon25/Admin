import { Briefcase, LayoutDashboard, ShieldCheck } from "lucide-react";
import { AppLogo } from "@/components/app-logo";
import { LoginForm } from "@/pages/auth/components/login-form";

const highlights = [
  {
    icon: LayoutDashboard,
    title: "Portfolio overview",
    description:
      "Track projects, milestones, and delivery health in one place.",
  },
  {
    icon: Briefcase,
    title: "Team collaboration",
    description: "Keep stakeholders aligned with centralized PMO workflows.",
  },
  {
    icon: ShieldCheck,
    title: "Secure access",
    description: "Enterprise-ready authentication for your organization.",
  },
];

export function AuthLoginPage() {
  return (
    <div className="relative flex min-h-dvh overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,hsl(var(--primary)/0.08),transparent_45%),radial-gradient(circle_at_bottom_left,hsl(var(--muted-foreground)/0.08),transparent_40%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--border)/0.35)_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border)/0.35)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />

      {/* Hero */}
      <div className="relative hidden w-1/2 overflow-hidden lg:flex">
        <img
          src="https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=1200&q=80"
          alt=""
          className="absolute inset-0 h-full w-full scale-105 object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-black/80 via-black/55 to-black/30" />
        <div className="absolute -left-20 top-20 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute bottom-10 right-10 h-56 w-56 rounded-full bg-white/10 blur-3xl" />

        <div className="relative z-10 flex w-full flex-col justify-between p-12 text-white">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 p-2 pr-4 backdrop-blur-sm">
              <AppLogo size="sm" className="rounded-lg bg-white" />
              <span className="text-xs font-medium">PMO Project Portfolio</span>
            </div>
            <div className="max-w-lg space-y-3">
              <h2 className="text-4xl font-semibold text-white/90">
                Manage projects with clarity and confidence
              </h2>
              <p className="text-sm leading-relaxed text-white/75">
                A modern workspace for portfolio planning, delivery tracking,
                and executive visibility.
              </p>
            </div>
          </div>

          <div className="grid max-w-xl gap-3">
            {highlights.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="flex items-start gap-3 rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur-md"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-medium">{title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-white/70">
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="relative flex flex-1 items-center justify-center px-4 py-10 sm:px-8 lg:px-12">
        <div className="w-full max-w-[420px]">
          <div className="mb-8 flex justify-center lg:hidden">
            <div className="inline-flex items-center gap-3 rounded-2xl border bg-card px-3 py-2 shadow-sm">
              <AppLogo size="sm" />
              <span className="text-xs font-medium text-muted-foreground">
                PMO Project Portfolio
              </span>
            </div>
          </div>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}

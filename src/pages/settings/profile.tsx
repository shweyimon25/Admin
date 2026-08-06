import { useEffect, useRef, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Camera, Check, Loader2, Upload } from "lucide-react"
import { useToast } from "@/components/ui/toast"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { PasswordInput } from "@/components/ui/password-input"
import {
  useProfile,
  useUpdateProfile,
} from "@/api-config/queries/auth.queries"
import { useAvatars } from "@/api-config/queries/avatars.queries"
import {
  profileSchema,
  type ProfileFormValues,
} from "@/pages/settings/schema/profile.schema"
import { resolveMediaUrl } from "@/lib/media"
import { cn } from "@/lib/utils"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/)
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
  }
  return name.slice(0, 2).toUpperCase()
}

export function SettingsProfilePage() {
  const { data: profile, isLoading, isError } = useProfile()
  const { data: avatars = [], isLoading: areAvatarsLoading } = useAvatars()
  const { mutate: updateProfile, isPending } = useUpdateProfile()
  const toast = useToast()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isAvatarPickerOpen, setIsAvatarPickerOpen] = useState(false)
  const [selectedAvatarUrl, setSelectedAvatarUrl] = useState<string | null>(null)
  const [profileCoverFile, setProfileCoverFile] = useState<File | null>(null)
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: "",
      email: "",
      employeeId: "",
      password: "",
      passwordConfirm: "",
    },
  })

  useEffect(() => {
    if (profile) {
      reset({
        name: profile.name,
        email: profile.email,
        employeeId: profile.employeeId,
        password: "",
        passwordConfirm: "",
      })
    }
  }, [profile, reset])

  useEffect(() => {
    if (!profileCoverFile) {
      setLocalPreviewUrl(null)
      return
    }

    const previewUrl = URL.createObjectURL(profileCoverFile)
    setLocalPreviewUrl(previewUrl)
    return () => URL.revokeObjectURL(previewUrl)
  }, [profileCoverFile])

  const avatarSrc =
    localPreviewUrl ??
    selectedAvatarUrl ??
    resolveMediaUrl(profile?.profileCover) ??
    undefined

  const onSubmit = (values: ProfileFormValues) => {
    updateProfile(
      {
        name: values.name,
        email: values.email,
        employeeId: values.employeeId,
        ...(values.password ? { password: values.password } : {}),
        ...(values.password
          ? { passwordConfirm: values.passwordConfirm }
          : {}),
        ...(profileCoverFile
          ? { profileCover: profileCoverFile }
          : selectedAvatarUrl
            ? { profileCover: selectedAvatarUrl }
            : {}),
      },
      {
        onSuccess: () => {
          toast.success({
            title: "Profile updated successfully",
            description: "Your changes have been saved.",
          })
          setSelectedAvatarUrl(null)
          setProfileCoverFile(null)
          reset({
            name: values.name,
            email: values.email,
            employeeId: values.employeeId,
            password: "",
            passwordConfirm: "",
          })
        },
      }
    )
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex h-48 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    )
  }

  if (isError || !profile) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <p className="text-sm text-destructive">Failed to load profile.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile</CardTitle>
        <CardDescription>
          Update your photo, display name, and account details.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-6"
          noValidate
        >
          <div className="flex items-center gap-4">
            <div className="relative">
              <Avatar className="h-16 w-16">
                {avatarSrc ? (
                  <AvatarImage
                    src={avatarSrc}
                    alt={profile.name}
                    className="object-cover"
                  />
                ) : (
                  <AvatarFallback className="bg-primary/10 text-primary text-lg font-medium">
                    {getInitials(profile.name)}
                  </AvatarFallback>
                )}
              </Avatar>
              <Button
                type="button"
                variant="secondary"
                size="icon"
                className="absolute -bottom-1 -right-1 h-7 w-7 rounded-full border shadow-sm"
                onClick={() => setIsAvatarPickerOpen(true)}
                aria-label="Change profile photo"
              >
                <Camera className="h-3.5 w-3.5" />
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0] ?? null
                  setProfileCoverFile(file)
                  setSelectedAvatarUrl(null)
                  setIsAvatarPickerOpen(false)
                  event.target.value = ""
                }}
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-foreground">{profile.name}</p>
              <p className="text-sm text-muted-foreground">
                {profile.role.name}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsAvatarPickerOpen(true)}
                >
                  Change photo
                </Button>
                {selectedAvatarUrl || profileCoverFile ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setSelectedAvatarUrl(null)
                      setProfileCoverFile(null)
                    }}
                  >
                    Remove selected
                  </Button>
                ) : null}
              </div>
              {selectedAvatarUrl || profileCoverFile ? (
                <p className="mt-1 text-xs text-muted-foreground">
                  {profileCoverFile
                    ? `Selected: ${profileCoverFile.name}`
                    : "New avatar selected."} Save changes to apply it.
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="profile-name">Name</Label>
              <Input
                id="profile-name"
                className={cn(errors.name && "border-danger")}
                {...register("name")}
              />
              {errors.name && (
                <p className="text-sm text-danger">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-email">Email</Label>
              <Input
                id="profile-email"
                type="email"
                className={cn(errors.email && "border-danger")}
                {...register("email")}
              />
              {errors.email && (
                <p className="text-sm text-danger">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-employee-id">Employee ID</Label>
              <Input
                id="profile-employee-id"
                className={cn(errors.employeeId && "border-danger")}
                {...register("employeeId")}
              />
              {errors.employeeId && (
                <p className="text-sm text-danger">
                  {errors.employeeId.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-role">Role</Label>
              <Input id="profile-role" value={profile.role.name} readOnly />
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-password">New Password (optional)</Label>
              <PasswordInput
                id="profile-password"
                placeholder="Leave blank to keep current"
                className={cn(errors.password && "border-danger")}
                autoComplete="new-password"
                {...register("password")}
              />
              {errors.password && (
                <p className="text-sm text-danger">{errors.password.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-password-confirm">Confirm Password</Label>
              <PasswordInput
                id="profile-password-confirm"
                placeholder="Confirm new password"
                className={cn(errors.passwordConfirm && "border-danger")}
                autoComplete="new-password"
                {...register("passwordConfirm")}
              />
              {errors.passwordConfirm && (
                <p className="text-sm text-danger">
                  {errors.passwordConfirm.message}
                </p>
              )}
            </div>
          </div>

          <Button type="submit" disabled={isPending}>
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              "Save changes"
            )}
          </Button>
        </form>
      </CardContent>
      <Dialog open={isAvatarPickerOpen} onOpenChange={setIsAvatarPickerOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Choose a profile photo</DialogTitle>
            <DialogDescription>
              Select an avatar, then save your profile changes.
            </DialogDescription>
          </DialogHeader>
          <Button
            type="button"
            variant="outline"
            className="mt-5 w-full"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-4 w-4" />
            Upload from computer
          </Button>
          <p className="mt-2 text-center text-xs text-muted-foreground">
            PNG, JPG, WEBP, or GIF
          </p>
          {areAvatarsLoading ? (
            <div className="flex h-36 items-center justify-center">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : avatars.length ? (
            <div className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
              {avatars.map((avatar) => {
                const isSelected = avatar.url === avatarSrc

                return (
                  <button
                    key={avatar.url}
                    type="button"
                    className={cn(
                      "group relative aspect-square overflow-hidden rounded-full border-2 bg-muted transition hover:border-primary focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
                      isSelected ? "border-primary" : "border-transparent"
                    )}
                    onClick={() => {
                      setSelectedAvatarUrl(avatar.url)
                      setProfileCoverFile(null)
                      setIsAvatarPickerOpen(false)
                    }}
                    aria-label={`Use ${avatar.name} as profile photo`}
                    aria-pressed={isSelected}
                  >
                    <img
                      src={avatar.url}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                    {isSelected ? (
                      <span className="absolute inset-0 flex items-center justify-center bg-primary/45 text-primary-foreground">
                        <Check className="h-6 w-6" aria-hidden="true" />
                      </span>
                    ) : null}
                  </button>
                )
              })}
            </div>
          ) : (
            <p className="mt-5 text-sm text-muted-foreground">
              No avatars are available right now.
            </p>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  )
}

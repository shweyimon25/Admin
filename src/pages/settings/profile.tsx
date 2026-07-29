import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { PasswordInput } from "@/components/ui/password-input";
import {
  useProfile,
  useUpdateProfile,
} from "@/api-config/queries/auth.queries";
import {
  profileSchema,
  type ProfileFormValues,
} from "@/pages/settings/schema/profile.schema";
import { cn } from "@/lib/utils";

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export function SettingsProfilePage() {
  const { data: profile, isLoading, isError } = useProfile();
  const { mutate: updateProfile, isPending } = useUpdateProfile();
  const toast = useToast();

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
  });

  useEffect(() => {
    if (profile) {
      reset({
        name: profile.name,
        email: profile.email,
        employeeId: profile.employeeId,
        password: "",
        passwordConfirm: "",
      });
    }
  }, [profile, reset]);

  const onSubmit = (values: ProfileFormValues) => {
    updateProfile(
      {
        name: values.name,
        email: values.email,
        employeeId: values.employeeId,
        ...(values.password ? { password: values.password } : {}),
        ...(values.passwordConfirm
          ? { passwordConfirm: values.passwordConfirm }
          : {}),
      },
      {
        onSuccess: () => {
          toast.success({
            title: "Profile updated successfully",
            description: "Your changes have been saved.",
          });
          reset({
            name: values.name,
            email: values.email,
            employeeId: values.employeeId,
            password: "",
            passwordConfirm: "",
          });
        },
        onError: (err) => {
          toast.error({
            title: "Failed to update profile",
            description: err.message,
          });
        },
      },
    );
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex h-48 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  if (isError || !profile) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <p className="text-sm text-destructive">Failed to load profile.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile</CardTitle>
        <CardDescription>Update your display name and email.</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-6"
          noValidate
        >
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarFallback className="bg-primary/10 text-primary text-lg font-medium">
                {getInitials(profile.name)}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold text-foreground">{profile.name}</p>
              <p className="text-sm text-muted-foreground">
                {profile.role.name}
              </p>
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
    </Card>
  );
}

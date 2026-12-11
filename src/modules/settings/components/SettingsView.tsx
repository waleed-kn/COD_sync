"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Globe,
  KeyRound,
  LogOut,
  Save,
  User as UserIcon,
} from "lucide-react";
import { Button, Card, Input, Toast } from "@/shared/components/ui";
import type { Result } from "@/shared/lib/result";

export interface SettingsViewProps {
  profile: {
    name: string;
    email: string;
    joinedLabel: string;
  };
  updateProfileAction: (input: unknown) => Promise<Result<{ name: string }>>;
  changePasswordAction: (input: unknown) => Promise<Result<{ updated: true }>>;
  logoutAction: () => Promise<void>;
}

export function SettingsView({
  profile,
  updateProfileAction,
  changePasswordAction,
  logoutAction,
}: SettingsViewProps) {
  const router = useRouter();

  // Profile form state
  const [name, setName] = React.useState(profile.name);
  const [profileErrors, setProfileErrors] = React.useState<
    Record<string, string>
  >({});
  const [isSavingProfile, setIsSavingProfile] = React.useState(false);

  // Password form state
  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [showCurrent, setShowCurrent] = React.useState(false);
  const [showNew, setShowNew] = React.useState(false);
  const [showConfirm, setShowConfirm] = React.useState(false);
  const [passwordErrors, setPasswordErrors] = React.useState<
    Record<string, string>
  >({});
  const [isSavingPassword, setIsSavingPassword] = React.useState(false);

  // Logout transition
  const [isLoggingOut, startLogout] = React.useTransition();

  // Toast feedback
  const [toast, setToast] = React.useState<{
    variant: "success" | "error";
    title: string;
    description?: string;
  } | null>(null);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    setProfileErrors({});
    setToast(null);

    const res = await updateProfileAction({ name });
    setIsSavingProfile(false);

    if (!res.ok) {
      if (res.fieldErrors) {
        const flat: Record<string, string> = {};
        for (const [k, msgs] of Object.entries(res.fieldErrors)) {
          if (msgs?.[0]) flat[k] = msgs[0];
        }
        setProfileErrors(flat);
      }
      setToast({
        variant: "error",
        title: "Could not update profile",
        description: res.error,
      });
      return;
    }

    setName(res.data.name);
    setToast({
      variant: "success",
      title: "Profile updated",
      description: `Your store name is now "${res.data.name}".`,
    });
    router.refresh();
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingPassword(true);
    setPasswordErrors({});
    setToast(null);

    const res = await changePasswordAction({
      currentPassword,
      newPassword,
      confirmPassword,
    });
    setIsSavingPassword(false);

    if (!res.ok) {
      if (res.fieldErrors) {
        const flat: Record<string, string> = {};
        for (const [k, msgs] of Object.entries(res.fieldErrors)) {
          if (msgs?.[0]) flat[k] = msgs[0];
        }
        setPasswordErrors(flat);
      }
      setToast({
        variant: "error",
        title: "Could not update password",
        description: res.error,
      });
      return;
    }

    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setToast({
      variant: "success",
      title: "Password updated",
      description: "Use your new password the next time you sign in.",
    });
  };

  const handleLogout = () => {
    if (isLoggingOut) return;
    startLogout(async () => {
      await logoutAction();
    });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Header with explicit Back to Dashboard / Home link */}
      <div className="space-y-1">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:text-primary-hover"
        >
          <ArrowLeft
            className="h-3.5 w-3.5"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span>Back to Dashboard</span>
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight text-text">
          Settings
        </h1>
        <p className="text-sm text-text-muted">
          Manage your store profile, password, and workspace preferences.
        </p>
      </div>

      {toast && (
        <div className="flex justify-end">
          <Toast
            variant={toast.variant}
            title={toast.title}
            description={toast.description}
            onDismiss={() => setToast(null)}
          />
        </div>
      )}

      {/* Store Profile Card */}
      <Card>
        <div className="mb-4 flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-control bg-primary-soft text-primary">
            <UserIcon className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-text">Store Profile</h2>
            <p className="text-xs text-text-muted">
              Member since {profile.joinedLabel}
            </p>
          </div>
        </div>

        <form onSubmit={handleProfileSubmit} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Store / Full Name"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (profileErrors.name) setProfileErrors({});
              }}
              error={profileErrors.name}
              disabled={isSavingProfile}
            />
            <Input
              label="Email Address"
              type="email"
              value={profile.email}
              disabled
              hint="Your sign-in email cannot be changed here."
            />
          </div>

          <div className="flex justify-end border-t border-border pt-4">
            <Button
              type="submit"
              loading={isSavingProfile}
              disabled={name.trim() === profile.name.trim() || !name.trim()}
              leftIcon={<Save className="h-4 w-4" strokeWidth={1.5} />}
            >
              {isSavingProfile ? "Saving..." : "Save Profile"}
            </Button>
          </div>
        </form>
      </Card>

      {/* Change Password Card */}
      <Card>
        <div className="mb-4 flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-control bg-accent-soft text-accent">
            <KeyRound className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-text">
              Change Password
            </h2>
            <p className="text-xs text-text-muted">
              Choose a strong password between 8 and 72 characters.
            </p>
          </div>
        </div>

        <form onSubmit={handlePasswordSubmit} className="space-y-4" noValidate>
          <Input
            label="Current Password"
            required
            type={showCurrent ? "text" : "password"}
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => {
              setCurrentPassword(e.target.value);
              if (passwordErrors.currentPassword) {
                setPasswordErrors((p) => ({ ...p, currentPassword: "" }));
              }
            }}
            error={passwordErrors.currentPassword}
            disabled={isSavingPassword}
            rightElement={
              <button
                type="button"
                aria-label={showCurrent ? "Hide current password" : "Show current password"}
                onClick={() => setShowCurrent((v) => !v)}
                className="text-text-muted hover:text-text cursor-pointer"
              >
                {showCurrent ? (
                  <EyeOff className="h-4 w-4" strokeWidth={1.5} />
                ) : (
                  <Eye className="h-4 w-4" strokeWidth={1.5} />
                )}
              </button>
            }
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="New Password"
              required
              type={showNew ? "text" : "password"}
              autoComplete="new-password"
              hint="At least 8 characters"
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                if (passwordErrors.newPassword) {
                  setPasswordErrors((p) => ({ ...p, newPassword: "" }));
                }
              }}
              error={passwordErrors.newPassword}
              disabled={isSavingPassword}
              rightElement={
                <button
                  type="button"
                  aria-label={showNew ? "Hide new password" : "Show new password"}
                  onClick={() => setShowNew((v) => !v)}
                  className="text-text-muted hover:text-text cursor-pointer"
                >
                  {showNew ? (
                    <EyeOff className="h-4 w-4" strokeWidth={1.5} />
                  ) : (
                    <Eye className="h-4 w-4" strokeWidth={1.5} />
                  )}
                </button>
              }
            />

            <Input
              label="Confirm New Password"
              required
              type={showConfirm ? "text" : "password"}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (passwordErrors.confirmPassword) {
                  setPasswordErrors((p) => ({ ...p, confirmPassword: "" }));
                }
              }}
              error={passwordErrors.confirmPassword}
              disabled={isSavingPassword}
              rightElement={
                <button
                  type="button"
                  aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
                  onClick={() => setShowConfirm((v) => !v)}
                  className="text-text-muted hover:text-text cursor-pointer"
                >
                  {showConfirm ? (
                    <EyeOff className="h-4 w-4" strokeWidth={1.5} />
                  ) : (
                    <Eye className="h-4 w-4" strokeWidth={1.5} />
                  )}
                </button>
              }
            />
          </div>

          <div className="flex justify-end border-t border-border pt-4">
            <Button
              type="submit"
              loading={isSavingPassword}
              disabled={!currentPassword || !newPassword || !confirmPassword}
            >
              {isSavingPassword ? "Updating..." : "Update Password"}
            </Button>
          </div>
        </form>
      </Card>

      {/* Workspace Defaults Card */}
      <Card>
        <div className="mb-4 flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-control bg-sand/70 text-text">
            <Globe className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-text">
              Workspace &amp; Defaults
            </h2>
            <p className="text-xs text-text-muted">
              Regional settings applied across orders, dashboard, and reconciliation.
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <div className="rounded-control border border-border bg-bg/50 p-3">
            <dt className="text-xs font-medium text-text-muted">Time Zone</dt>
            <dd className="mt-1 font-medium text-text">
              Asia/Karachi (PKT, UTC+5)
            </dd>
          </div>
          <div className="rounded-control border border-border bg-bg/50 p-3">
            <dt className="text-xs font-medium text-text-muted">Currency</dt>
            <dd className="mt-1 font-medium text-text">
              PKR (Whole Pakistani Rupees)
            </dd>
          </div>
          <div className="rounded-control border border-border bg-bg/50 p-3">
            <dt className="text-xs font-medium text-text-muted">
              CSV Upload Limits
            </dt>
            <dd className="tnum mt-1 font-medium text-text">
              2 MB / 2,000 rows per file
            </dd>
          </div>
          <div className="rounded-control border border-border bg-bg/50 p-3">
            <dt className="text-xs font-medium text-text-muted">Plan</dt>
            <dd className="mt-1 flex items-center justify-between gap-2 font-medium text-text">
              <span>Free (Demo)</span>
              <Link
                href="/pricing"
                className="text-xs font-medium text-primary hover:text-primary-hover hover:underline"
              >
                View plans
              </Link>
            </dd>
          </div>
        </dl>
      </Card>

      {/* Session / Sign Out Card */}
      <Card>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-text">Session</h2>
            <p className="mt-0.5 text-xs text-text-muted">
              Sign out of CODSync on this browser.
            </p>
          </div>
          <Button
            variant="destructive"
            onClick={handleLogout}
            loading={isLoggingOut}
            leftIcon={<LogOut className="h-4 w-4" strokeWidth={1.5} />}
            className="w-full sm:w-auto"
          >
            {isLoggingOut ? "Logging out..." : "Log out"}
          </Button>
        </div>
      </Card>
    </div>
  );
}

"use client";

import type React from "react";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Building2, ListTodo, Loader2, UserPlus } from "lucide-react";
import { Button } from "@taskShivManager/components/ui/button";
import { Input } from "@taskShivManager/components/ui/input";
import { Label } from "@taskShivManager/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@taskShivManager/components/ui/card";
import { apiFetch } from "@taskShivManager/lib/api";
import {
  AuthUser,
  Organization,
  useAuthStore,
} from "@taskShivManager/store/authStore";

function SignupFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setSession = useAuthStore((s) => s.setSession);

  const [mode, setMode] = useState<"create" | "join">("create");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    orgName: "",
    industry: "Technology",
    inviteCode: "",
    inviteToken: "",
    fullName: "",
    username: "",
    jobTitle: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  useEffect(() => {
    const modeParam = searchParams.get("mode");
    const tokenParam = searchParams.get("inviteToken");
    const emailParam = searchParams.get("email");
    const codeParam = searchParams.get("code");

    if (modeParam === "join" || tokenParam || codeParam) {
      setMode("join");
    }
    setFormData((prev) => ({
      ...prev,
      inviteToken: tokenParam || prev.inviteToken,
      email: emailParam || prev.email,
      inviteCode: codeParam || prev.inviteCode,
    }));
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsLoading(true);
    try {
      const endpoint =
        mode === "create" ? "/api/auth/register-org" : "/api/auth/register-invite";
      const payload =
        mode === "create"
          ? {
              orgName: formData.orgName,
              industry: formData.industry,
              fullName: formData.fullName || formData.username,
              username: formData.username,
              jobTitle: formData.jobTitle || "Founder & Owner",
              email: formData.email,
              password: formData.password,
            }
          : {
              inviteCode: formData.inviteCode,
              inviteToken: formData.inviteToken,
              fullName: formData.fullName || formData.username,
              username: formData.username,
              jobTitle: formData.jobTitle || "Team Member",
              email: formData.email,
              password: formData.password,
            };

      const data = await apiFetch<{
        token: string;
        user: AuthUser;
        organization: Organization;
        permissions: string[];
      }>(endpoint, {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setSession(data);
      router.push("/dashboard");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not complete registration"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4 py-12">
      <Link href="/" className="absolute left-4 top-4 md:left-8 md:top-8">
        <Button variant="ghost" size="sm">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Home
        </Button>
      </Link>

      <Link href="/" className="mb-6 flex items-center gap-2 font-bold text-slate-900">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white">
          <ListTodo className="h-5 w-5" />
        </span>
        <span className="text-xl tracking-tight">TaskSignOff</span>
      </Link>

      <Card className="w-full max-w-lg border-slate-200 bg-white shadow-sm">
        <CardHeader>
          <div className="mb-4 grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setMode("create");
                setError("");
              }}
              className={`flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                mode === "create"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Building2 className="h-4 w-4" />
              Create Org
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("join");
                setError("");
              }}
              className={`flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                mode === "join"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <UserPlus className="h-4 w-4" />
              Join Org
            </button>
          </div>

          <CardTitle className="text-xl">
            {mode === "create"
              ? "Launch your organization workspace"
              : "Join your team's workspace"}
          </CardTitle>
          <CardDescription>
            {mode === "create"
              ? "You'll start as the Organization Owner with full RBAC & team management."
              : "Enter your organization invite code or use the invite link sent by your admin."}
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "create" ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="orgName">Organization Name</Label>
                  <Input
                    id="orgName"
                    placeholder="Acme Corp"
                    value={formData.orgName}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, orgName: e.target.value }))
                    }
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="industry">Industry</Label>
                  <Input
                    id="industry"
                    placeholder="Technology"
                    value={formData.industry}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, industry: e.target.value }))
                    }
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-1.5">
                <Label htmlFor="inviteCode">
                  {formData.inviteToken
                    ? "Invitation Token (Detected)"
                    : "Organization Invite Code"}
                </Label>
                {formData.inviteToken ? (
                  <Input
                    id="inviteToken"
                    value={formData.inviteToken}
                    readOnly
                    className="bg-slate-50 font-mono text-xs"
                  />
                ) : (
                  <Input
                    id="inviteCode"
                    placeholder="e.g. A1B2C3D4"
                    className="font-mono uppercase"
                    value={formData.inviteCode}
                    onChange={(e) =>
                      setFormData((p) => ({
                        ...p,
                        inviteCode: e.target.value.toUpperCase(),
                      }))
                    }
                    required
                  />
                )}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  placeholder="Priya Nair"
                  value={formData.fullName}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, fullName: e.target.value }))
                  }
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  placeholder="priya.nair"
                  value={formData.username}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, username: e.target.value }))
                  }
                  required
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="email">Work Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="priya@acme.com"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, email: e.target.value }))
                  }
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="jobTitle">Job Title</Label>
                <Input
                  id="jobTitle"
                  placeholder={mode === "create" ? "CTO / Owner" : "Engineer"}
                  value={formData.jobTitle}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, jobTitle: e.target.value }))
                  }
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Min 6 characters"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, password: e.target.value }))
                  }
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="Repeat password"
                  value={formData.confirmPassword}
                  onChange={(e) =>
                    setFormData((p) => ({
                      ...p,
                      confirmPassword: e.target.value,
                    }))
                  }
                  required
                />
              </div>
            </div>

            {error && (
              <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                {error}
              </div>
            )}

            <Button
              className="w-full bg-slate-900 text-white hover:bg-slate-800"
              type="submit"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Setting up workspace...
                </>
              ) : mode === "create" ? (
                "Create Organization"
              ) : (
                "Join Organization"
              )}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="flex justify-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link href="/login" className="ml-1 font-semibold text-blue-700 hover:underline">
            Sign in
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50">
          <Loader2 className="h-6 w-6 animate-spin text-slate-600" />
        </div>
      }
    >
      <SignupFormContent />
    </Suspense>
  );
}

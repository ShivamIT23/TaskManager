"use client";

import type React from "react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, Loader2, Save, ShieldCheck } from "lucide-react";
import Navbar from "@taskShivManager/components/DashBoard/NavBar";
import { Badge } from "@taskShivManager/components/ui/badge";
import { Button } from "@taskShivManager/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@taskShivManager/components/ui/card";
import { Input } from "@taskShivManager/components/ui/input";
import { Label } from "@taskShivManager/components/ui/label";
import { apiFetch } from "@taskShivManager/lib/api";
import { Organization, useAuthStore } from "@taskShivManager/store/authStore";

export default function SettingsPage() {
  const router = useRouter();
  const { user, organization, initialized, loadMe, can, setOrganization } =
    useAuthStore();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [industry, setIndustry] = useState("");
  const [requireApprovalForUpdate, setRequireApprovalForUpdate] = useState(false);
  const [requireApprovalForDelete, setRequireApprovalForDelete] = useState(true);
  const [allowMembersToCreateTasks, setAllowMembersToCreateTasks] = useState(true);

  useEffect(() => {
    const init = async () => {
      const ok = initialized ? Boolean(user) : await loadMe();
      if (!ok) {
        router.replace("/login");
        return;
      }
      const org = useAuthStore.getState().organization;
      if (org) {
        setName(org.name);
        setIndustry(org.industry || "");
        setRequireApprovalForUpdate(Boolean(org.settings?.requireApprovalForUpdate));
        setRequireApprovalForDelete(org.settings?.requireApprovalForDelete !== false);
        setAllowMembersToCreateTasks(org.settings?.allowMembersToCreateTasks !== false);
      }
      setLoading(false);
    };
    init();
  }, [initialized, loadMe, router]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice("");
    setError("");
    try {
      const res = await apiFetch<{ organization: Organization; message: string }>(
        "/api/org",
        {
          method: "PATCH",
          body: JSON.stringify({
            name: name.trim(),
            industry: industry.trim(),
            settings: {
              requireApprovalForUpdate,
              requireApprovalForDelete,
              allowMembersToCreateTasks,
            },
          }),
        }
      );
      setOrganization(res.organization);
      setNotice("Organization settings saved.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-slate-50">
        <Navbar />
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-slate-600" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 py-8">
        <div className="container mx-auto max-w-3xl px-4 sm:px-6 space-y-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Organization Settings
            </h1>
            <p className="text-sm text-slate-500">
              Configure workspace profile, approval policies, and plan details.
            </p>
          </div>

          {!can("org:update") ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
              Only Organization Owners and Admins can update organization settings.
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-6">
              <Card className="border-slate-200 bg-white">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Building2 className="h-4 w-4 text-slate-900" />
                    Workspace Identity
                  </CardTitle>
                  <CardDescription>
                    Slug:{" "}
                    <span className="font-mono font-semibold text-slate-700">
                      {organization?.slug}
                    </span>
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="orgName">Organization Name</Label>
                    <Input
                      id="orgName"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="industry">Industry</Label>
                    <Input
                      id="industry"
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-slate-200 bg-white">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <ShieldCheck className="h-4 w-4 text-emerald-700" />
                    Governance &amp; Approval Policies
                  </CardTitle>
                  <CardDescription>
                    Control how task edits, deletions, and creation behave across your org.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <label className="flex items-start justify-between gap-4 rounded-lg border border-slate-200 p-4 cursor-pointer">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        Require approval for task updates
                      </p>
                      <p className="text-xs text-slate-500">
                        Non-admin edits are queued as pending requests for the creator or manager.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      className="mt-1 h-4 w-4 accent-slate-900"
                      checked={requireApprovalForUpdate}
                      onChange={(e) => setRequireApprovalForUpdate(e.target.checked)}
                    />
                  </label>

                  <label className="flex items-start justify-between gap-4 rounded-lg border border-slate-200 p-4 cursor-pointer">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        Require approval for task deletions
                      </p>
                      <p className="text-xs text-slate-500">
                        Prevents accidental deletion by requiring manager/admin sign-off.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      className="mt-1 h-4 w-4 accent-slate-900"
                      checked={requireApprovalForDelete}
                      onChange={(e) => setRequireApprovalForDelete(e.target.checked)}
                    />
                  </label>

                  <label className="flex items-start justify-between gap-4 rounded-lg border border-slate-200 p-4 cursor-pointer">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        Allow members to create self-assigned tasks
                      </p>
                      <p className="text-xs text-slate-500">
                        Standard members can track their own deliverables inside the org.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      className="mt-1 h-4 w-4 accent-slate-900"
                      checked={allowMembersToCreateTasks}
                      onChange={(e) => setAllowMembersToCreateTasks(e.target.checked)}
                    />
                  </label>
                </CardContent>
                <CardFooter className="flex items-center justify-between border-t border-slate-100 pt-4">
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <span>Current Plan:</span>
                    <Badge className="bg-slate-900 text-white capitalize">
                      {organization?.plan || "enterprise"}
                    </Badge>
                    <span>({organization?.maxMembers || 250} seats)</span>
                  </div>
                  <Button
                    type="submit"
                    className="bg-slate-900 text-white hover:bg-slate-800"
                    disabled={saving}
                  >
                    {saving ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="mr-2 h-4 w-4" />
                        Save Settings
                      </>
                    )}
                  </Button>
                </CardFooter>
              </Card>

              {notice && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-800">
                  {notice}
                </div>
              )}
              {error && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-700">
                  {error}
                </div>
              )}
            </form>
          )}
        </div>
      </main>
    </div>
  );
}

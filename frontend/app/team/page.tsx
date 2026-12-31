"use client";

import type React from "react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Copy,
  KeyRound,
  Loader2,
  Mail,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UserPlus,
} from "lucide-react";
import Navbar from "@taskShivManager/components/DashBoard/NavBar";
import { Badge } from "@taskShivManager/components/ui/badge";
import { Button } from "@taskShivManager/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@taskShivManager/components/ui/card";
import { Input } from "@taskShivManager/components/ui/input";
import { Label } from "@taskShivManager/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@taskShivManager/components/ui/select";
import { apiFetch, formatRoleLabel } from "@taskShivManager/lib/api";
import { useAuthStore } from "@taskShivManager/store/authStore";

interface Member {
  _id: string;
  username: string;
  fullName: string;
  email: string;
  jobTitle: string;
  role: "owner" | "admin" | "manager" | "member" | "viewer";
  avatarColor?: string;
  isActive: boolean;
  lastLoginAt?: string | null;
}

interface Invitation {
  _id: string;
  email: string;
  role: string;
  token: string;
  status: string;
  invitedByName: string;
  createdAt: string;
}

export default function TeamPage() {
  const router = useRouter();
  const { user, organization, initialized, loadMe, can, setOrganization } =
    useAuthStore();

  const [loading, setLoading] = useState(true);
  const [members, setMembers] = useState<Member[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("member");
  const [inviteUrl, setInviteUrl] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [copiedCode, setCopiedCode] = useState(false);

  const loadData = async () => {
    const memberList = await apiFetch<Member[]>("/api/org/members");
    setMembers(memberList);
    if (useAuthStore.getState().can("org:invite")) {
      const invList = await apiFetch<Invitation[]>("/api/org/invitations");
      setInvitations(invList);
    }
  };

  useEffect(() => {
    const init = async () => {
      const ok = initialized ? Boolean(user) : await loadMe();
      if (!ok) {
        router.replace("/login");
        return;
      }
      try {
        await loadData();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load team");
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [initialized, loadMe, router]);

  const handleCopyInviteCode = async () => {
    if (!organization?.inviteCode) return;
    await navigator.clipboard.writeText(organization.inviteCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleRotateCode = async () => {
    try {
      const res = await apiFetch<{ inviteCode: string }>(
        "/api/org/rotate-invite-code",
        { method: "POST" }
      );
      if (organization) {
        setOrganization({ ...organization, inviteCode: res.inviteCode });
      }
      setNotice("Organization invite code rotated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not rotate code");
    }
  };

  const handleSendInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setInviteUrl("");
    try {
      const res = await apiFetch<{ inviteUrl: string; message: string }>(
        "/api/org/invitations",
        {
          method: "POST",
          body: JSON.stringify({ email: inviteEmail.trim(), role: inviteRole }),
        }
      );
      setInviteEmail("");
      setInviteUrl(res.inviteUrl);
      setNotice("Invitation link created! Share it with your teammate.");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to invite member");
    }
  };

  const handleRoleChange = async (memberId: string, newRole: string) => {
    setError("");
    setNotice("");
    try {
      await apiFetch(`/api/org/members/${memberId}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role: newRole }),
      });
      setNotice("Member role updated.");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update role");
    }
  };

  const handleToggleActive = async (memberId: string, isActive: boolean) => {
    setError("");
    setNotice("");
    try {
      await apiFetch(`/api/org/members/${memberId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ isActive }),
      });
      setNotice(`Member ${isActive ? "reactivated" : "deactivated"}.`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status");
    }
  };

  const handleRevokeInvite = async (id: string) => {
    try {
      await apiFetch(`/api/org/invitations/${id}`, { method: "DELETE" });
      await loadData();
    } catch {}
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 py-8">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Team &amp; RBAC Governance
            </h1>
            <p className="text-sm text-slate-500">
              Invite teammates, manage organization roles, and control access.
            </p>
          </div>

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

          {/* Join Code + Invite Form */}
          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="border-slate-200 bg-white">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <KeyRound className="h-4 w-4 text-blue-700" />
                  Organization Invite Code
                </CardTitle>
                <CardDescription>
                  Share this code so teammates can join as a Member.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-lg font-bold tracking-widest text-slate-900 text-center">
                    {organization?.inviteCode || "--------"}
                  </div>
                  <Button variant="outline" size="icon" onClick={handleCopyInviteCode}>
                    {copiedCode ? (
                      <Check className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                {can("org:update") && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={handleRotateCode}
                  >
                    <RefreshCw className="mr-2 h-3.5 w-3.5" />
                    Rotate Code
                  </Button>
                )}
              </CardContent>
            </Card>

            {can("org:invite") && (
              <Card className="lg:col-span-2 border-slate-200 bg-white">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <UserPlus className="h-4 w-4 text-emerald-700" />
                    Invite by Email with Specific Role
                  </CardTitle>
                  <CardDescription>
                    Generate a role-locked invitation link for a teammate.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form
                    onSubmit={handleSendInvite}
                    className="flex flex-col gap-3 sm:flex-row sm:items-end"
                  >
                    <div className="flex-1 space-y-1.5">
                      <Label htmlFor="inviteEmail">Work Email</Label>
                      <Input
                        id="inviteEmail"
                        type="email"
                        placeholder="colleague@company.com"
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                        required
                      />
                    </div>
                    <div className="w-full sm:w-40 space-y-1.5">
                      <Label>Role</Label>
                      <Select value={inviteRole} onValueChange={setInviteRole}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-white">
                          {["owner", "admin"].includes(user?.role || "") && (
                            <SelectItem value="admin">Admin</SelectItem>
                          )}
                          {["owner", "admin"].includes(user?.role || "") && (
                            <SelectItem value="manager">Manager</SelectItem>
                          )}
                          <SelectItem value="member">Member</SelectItem>
                          <SelectItem value="viewer">Viewer</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button
                      type="submit"
                      className="bg-slate-900 text-white hover:bg-slate-800"
                    >
                      <Mail className="mr-2 h-4 w-4" />
                      Create Invite
                    </Button>
                  </form>

                  {inviteUrl && (
                    <div className="mt-4 flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 p-2.5 text-xs">
                      <input
                        readOnly
                        value={inviteUrl}
                        className="flex-1 bg-transparent font-mono text-blue-900 outline-none"
                      />
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => navigator.clipboard.writeText(inviteUrl)}
                      >
                        Copy Link
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Members Table */}
          <Card className="border-slate-200 bg-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ShieldCheck className="h-4 w-4 text-slate-900" />
                Organization Members ({members.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              {loading ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="h-6 w-6 animate-spin text-slate-600" />
                </div>
              ) : (
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="py-2.5 pr-4">Member</th>
                      <th className="py-2.5 pr-4">Title</th>
                      <th className="py-2.5 pr-4">Role</th>
                      <th className="py-2.5 pr-4">Status</th>
                      <th className="py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {members.map((m) => {
                      const canEditThisRole =
                        can("org:manage-roles") &&
                        m._id !== user?._id &&
                        (user?.role === "owner" || m.role !== "owner");

                      return (
                        <tr key={m._id}>
                          <td className="py-3 pr-4">
                            <div className="flex items-center gap-2.5">
                              <span
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                                style={{
                                  backgroundColor: m.avatarColor || "#0f172a",
                                }}
                              >
                                {(m.fullName || m.username).charAt(0).toUpperCase()}
                              </span>
                              <div>
                                <p className="font-semibold text-slate-900">
                                  {m.fullName || m.username}
                                  {m._id === user?._id && (
                                    <span className="ml-1.5 text-[11px] font-normal text-slate-400">
                                      (You)
                                    </span>
                                  )}
                                </p>
                                <p className="text-xs text-slate-500">{m.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 pr-4 text-slate-600">{m.jobTitle}</td>
                          <td className="py-3 pr-4">
                            {canEditThisRole ? (
                              <Select
                                value={m.role}
                                onValueChange={(v) => handleRoleChange(m._id, v)}
                              >
                                <SelectTrigger className="h-8 w-32 text-xs">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="bg-white">
                                  {user?.role === "owner" && (
                                    <SelectItem value="owner">Owner</SelectItem>
                                  )}
                                  <SelectItem value="admin">Admin</SelectItem>
                                  <SelectItem value="manager">Manager</SelectItem>
                                  <SelectItem value="member">Member</SelectItem>
                                  <SelectItem value="viewer">Viewer</SelectItem>
                                </SelectContent>
                              </Select>
                            ) : (
                              <Badge variant="outline" className="font-medium">
                                {formatRoleLabel(m.role)}
                              </Badge>
                            )}
                          </td>
                          <td className="py-3 pr-4">
                            <Badge
                              variant="outline"
                              className={
                                m.isActive
                                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                  : "border-rose-200 bg-rose-50 text-rose-700"
                              }
                            >
                              {m.isActive ? "Active" : "Deactivated"}
                            </Badge>
                          </td>
                          <td className="py-3 text-right">
                            {can("org:manage-members") && m._id !== user?._id && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  handleToggleActive(m._id, !m.isActive)
                                }
                              >
                                {m.isActive ? "Deactivate" : "Reactivate"}
                              </Button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </CardContent>
          </Card>

          {/* Pending Invitations */}
          {can("org:invite") && invitations.length > 0 && (
            <Card className="border-slate-200 bg-white">
              <CardHeader>
                <CardTitle className="text-base">Recent Invitations</CardTitle>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <table className="w-full min-w-[540px] text-left text-sm">
                  <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="py-2 pr-4">Email</th>
                      <th className="py-2 pr-4">Role</th>
                      <th className="py-2 pr-4">Status</th>
                      <th className="py-2 pr-4">Invited By</th>
                      <th className="py-2 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {invitations.map((inv) => (
                      <tr key={inv._id}>
                        <td className="py-2.5 pr-4 font-medium text-slate-900">
                          {inv.email}
                        </td>
                        <td className="py-2.5 pr-4 capitalize text-slate-600">
                          {inv.role}
                        </td>
                        <td className="py-2.5 pr-4">
                          <Badge variant="outline" className="capitalize">
                            {inv.status}
                          </Badge>
                        </td>
                        <td className="py-2.5 pr-4 text-slate-500">
                          {inv.invitedByName}
                        </td>
                        <td className="py-2.5 text-right">
                          {inv.status === "pending" && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-rose-600"
                              onClick={() => handleRevokeInvite(inv._id)}
                            >
                              <Trash2 className="mr-1 h-3.5 w-3.5" />
                              Revoke
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}

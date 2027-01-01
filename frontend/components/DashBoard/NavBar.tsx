"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import {
  BarChart3,
  Bell,
  Building2,
  CheckCheck,
  ClipboardList,
  LayoutDashboard,
  ListTodo,
  LogOut,
  Menu,
  PlusSquare,
  Settings,
  Users,
} from "lucide-react";
import { Button } from "@taskShivManager/components/ui/button";
import { Badge } from "@taskShivManager/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@taskShivManager/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@taskShivManager/components/ui/popover";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@taskShivManager/components/ui/sheet";
import { useAuthStore } from "@taskShivManager/store/authStore";
import { useTaskStore } from "@taskShivManager/store/taskStore";
import {
  fetchNotifications,
  markAllNotificationsSeen,
  markNotificationSeen,
} from "@taskShivManager/lib/fetchTasks";
import { formatRoleLabel } from "@taskShivManager/lib/api";

interface NavbarProps {
  onFilterChange?: (priority: string) => void;
}

const ROLE_BADGE_COLORS: Record<string, string> = {
  owner: "bg-purple-50 text-purple-700 border-purple-200",
  admin: "bg-blue-50 text-blue-700 border-blue-200",
  manager: "bg-emerald-50 text-emerald-700 border-emerald-200",
  member: "bg-slate-100 text-slate-700 border-slate-200",
  viewer: "bg-amber-50 text-amber-700 border-amber-200",
};

export default function Navbar({ onFilterChange }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, organization, unreadCount, loadMe, logout, initialized, setUnreadCount, can } =
    useAuthStore();
  const { notifications, setNotifications } = useTaskStore();
  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => {
    if (!initialized) {
      loadMe();
    }
  }, [initialized, loadMe]);

  useEffect(() => {
    if (user) {
      fetchNotifications().catch(() => {});
    }
  }, [user]);

  const handleOpenNotifs = async (open: boolean) => {
    setNotifOpen(open);
    if (open && user) {
      try {
        await fetchNotifications();
      } catch {}
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsSeen();
      setNotifications(notifications.map((n) => ({ ...n, seen: true })));
      setUnreadCount(0);
    } catch {}
  };

  const handleNotificationClick = async (id: string, taskId?: string) => {
    try {
      await markNotificationSeen(id);
      const updated = notifications.map((n) =>
        n._id === id ? { ...n, seen: true } : n
      );
      setNotifications(updated);
      setUnreadCount(updated.filter((n) => !n.seen).length);
      setNotifOpen(false);
      if (taskId) {
        router.push(`/editTask/${taskId}`);
      }
    } catch {}
  };

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, show: true },
    { href: "/assignedTask", label: "Assigned", icon: ClipboardList, show: true },
    { href: "/createTask", label: "New Task", icon: PlusSquare, show: user?.role !== "viewer" },
    { href: "/team", label: "Team & RBAC", icon: Users, show: true },
    {
      href: "/analytics",
      label: "Analytics",
      icon: BarChart3,
      show: !user || can("org:analytics"),
    },
    {
      href: "/settings",
      label: "Settings",
      icon: Settings,
      show: !user || can("org:update"),
    },
  ].filter((item) => item.show);

  const isActive = (path: string) =>
    pathname === path || pathname?.startsWith(`${path}/`);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Brand + Mobile Menu */}
        <div className="flex items-center gap-3">
          <div className="md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="h-9 w-9">
                  <Menu className="h-4 w-4" />
                  <span className="sr-only">Open menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72 bg-white">
                <SheetHeader>
                  <SheetTitle className="flex items-center gap-2">
                    <img
                      src="/tasksignoff-favicon.svg"
                      alt=""
                      width={24}
                      height={24}
                      className="h-6 w-6 rounded-md"
                    />
                    {organization?.name || "TaskSignoff"}
                  </SheetTitle>
                </SheetHeader>
                <nav className="mt-6 flex flex-col gap-1">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium ${
                          isActive(item.href)
                            ? "bg-slate-900 text-white"
                            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        {item.label}
                      </Link>
                    );
                  })}
                </nav>
                {onFilterChange && (
                  <div className="mt-6 border-t border-slate-200 pt-4">
                    <p className="mb-2 text-xs font-semibold uppercase text-slate-500">
                      Quick Priority Filter
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {["all", "urgent", "high", "medium", "low"].map((p) => (
                        <Button
                          key={p}
                          variant="outline"
                          size="sm"
                          onClick={() => onFilterChange(p)}
                          className="capitalize"
                        >
                          {p}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
              </SheetContent>
            </Sheet>
          </div>

          <Link href="/dashboard" className="flex items-center gap-2" aria-label="TaskSignoff dashboard">
            <img
              src="/tasksignoff-favicon.svg"
              alt="TaskSignoff"
              width={32}
              height={32}
              className="h-8 w-8 sm:hidden"
            />
            <img
              src="/tasksignoff-logo-light.svg"
              alt="TaskSignoff"
              width={144}
              height={30}
              className="hidden h-7 w-auto sm:block"
            />
          </Link>

          {organization && (
            <div className="hidden lg:flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700">
              <Building2 className="h-3.5 w-3.5 text-slate-500" />
              <span className="max-w-[140px] truncate">{organization.name}</span>
            </div>
          )}
        </div>

        {/* Center Nav */}
        <nav className="hidden md:flex items-center gap-1 text-sm">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition-colors whitespace-nowrap ${
                  isActive(item.href)
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Role Badge + Notifications + User Menu */}
        <div className="flex items-center gap-2.5">
          {user && (
            <Badge
              variant="outline"
              className={`hidden sm:inline-flex font-medium ${
                ROLE_BADGE_COLORS[user.role] || ROLE_BADGE_COLORS.member
              }`}
            >
              {formatRoleLabel(user.role)}
            </Badge>
          )}

          <Popover open={notifOpen} onOpenChange={handleOpenNotifs}>
            <PopoverTrigger asChild>
              <Button variant="outline" size="icon" className="relative h-9 w-9">
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80 bg-white p-0 shadow-lg">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5">
                <span className="text-sm font-semibold text-slate-900">
                  Notifications
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-80 overscroll-contain-y divide-y divide-slate-100">
                {notifications.length === 0 ? (
                  <p className="px-4 py-6 text-center text-xs text-slate-500">
                    You&apos;re all caught up.
                  </p>
                ) : (
                  notifications.map((n) => (
                    <button
                      key={n._id}
                      type="button"
                      onClick={() => handleNotificationClick(n._id, n.taskId)}
                      className={`block w-full px-4 py-3 text-left text-xs transition-colors hover:bg-slate-50 ${
                        n.seen ? "text-slate-600" : "bg-blue-50/50 text-slate-900 font-medium"
                      }`}
                    >
                      <p className="leading-snug">{n.message}</p>
                      <p className="mt-1 text-[10px] text-slate-400">
                        {new Date(n.createdAt).toLocaleString()}
                      </p>
                    </button>
                  ))
                )}
              </div>
            </PopoverContent>
          </Popover>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-white shadow-sm ring-1 ring-slate-200"
                style={{ backgroundColor: user?.avatarColor || "#0f172a" }}
                aria-label="User menu"
              >
                {(user?.fullName || user?.username || "U").charAt(0).toUpperCase()}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56 bg-white" align="end">
              <DropdownMenuLabel>
                <p className="font-semibold text-slate-900">
                  {user?.fullName || user?.username || "Account"}
                </p>
                <p className="text-xs font-normal text-slate-500 truncate">
                  {user?.email || ""}
                </p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push("/team")}>
                <Users className="mr-2 h-4 w-4" />
                Team &amp; Roles
              </DropdownMenuItem>
              {can("org:update") && (
                <DropdownMenuItem onClick={() => router.push("/settings")}>
                  <Settings className="mr-2 h-4 w-4" />
                  Org Settings
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={() => router.push("/")}>
                <ListTodo className="mr-2 h-4 w-4" />
                Public Home
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleLogout}
                className="text-rose-600 focus:text-rose-700"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}

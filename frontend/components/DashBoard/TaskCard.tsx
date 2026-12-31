"use client";

import Link from "next/link";
import { format } from "date-fns";
import {
  AlertCircle,
  Calendar,
  Check,
  CheckSquare,
  Clock,
  Edit,
  MessageSquare,
  MoreHorizontal,
  ShieldAlert,
  Trash,
  X,
} from "lucide-react";
import { Badge } from "@taskShivManager/components/ui/badge";
import { Button } from "@taskShivManager/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@taskShivManager/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@taskShivManager/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@taskShivManager/components/ui/select";
import type { Task } from "@taskShivManager/store/taskStore";
import { formatStatusLabel } from "@taskShivManager/lib/api";

export type { Task };

interface TaskCardProps {
  task: Task;
  currentUserId?: string;
  canApprove?: boolean;
  canEdit?: boolean;
  canDelete?: boolean;
  canChangeStatus?: boolean;
  onStatusChange?: (id: string, status: string) => void;
  onDelete?: (id: string) => void;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
  showAssign?: boolean;
  compact?: boolean;
}

const PRIORITY_STYLES: Record<string, string> = {
  urgent: "bg-rose-50 text-rose-700 border-rose-200",
  high: "bg-amber-50 text-amber-700 border-amber-200",
  medium: "bg-blue-50 text-blue-700 border-blue-200",
  low: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

const STATUS_STYLES: Record<string, string> = {
  todo: "bg-slate-100 text-slate-700 border-slate-200",
  pending: "bg-slate-100 text-slate-700 border-slate-200",
  "in-progress": "bg-blue-50 text-blue-700 border-blue-200",
  review: "bg-purple-50 text-purple-700 border-purple-200",
  blocked: "bg-rose-50 text-rose-700 border-rose-200",
  completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

export function TaskCard({
  task,
  currentUserId,
  canApprove = false,
  canEdit = true,
  canDelete = true,
  canChangeStatus = true,
  onStatusChange,
  onDelete,
  onApprove,
  onReject,
  showAssign = true,
  compact = false,
}: TaskCardProps) {
  const isOverdue =
    task.status !== "completed" &&
    task.dueDate &&
    new Date(task.dueDate) < new Date();

  const normalizedStatus = task.status === "pending" ? "todo" : task.status;
  const subtaskTotal = task.subtasks?.length || 0;
  const subtaskDone = task.subtasks?.filter((s) => s.completed).length || 0;
  const commentCount = task.comments?.length || 0;
  const hasPending = Boolean(task.pendingAction?.action);
  const isRequester = task.pendingAction?.requestedBy === currentUserId;

  return (
    <Card className="flex h-full flex-col border-slate-200 bg-white transition-shadow hover:shadow-md">
      <CardHeader className="p-4 pb-2 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {task.taskKey && (
              <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-600">
                {task.taskKey}
              </span>
            )}
            <Badge
              variant="outline"
              className={`text-[11px] capitalize ${
                PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.medium
              }`}
            >
              {task.priority === "urgent" && (
                <AlertCircle className="mr-1 h-3 w-3" />
              )}
              {task.priority}
            </Badge>
            {isOverdue && (
              <Badge
                variant="outline"
                className="border-rose-200 bg-rose-50 text-[11px] text-rose-700"
              >
                <Clock className="mr-1 h-3 w-3" />
                Overdue
              </Badge>
            )}
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0">
                <MoreHorizontal className="h-4 w-4 text-slate-500" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-white">
              <DropdownMenuItem asChild>
                <Link href={`/editTask/${task._id}`}>
                  <Edit className="mr-2 h-4 w-4" />
                  {canEdit ? "Edit & Details" : "View Details"}
                </Link>
              </DropdownMenuItem>
              {canDelete && onDelete && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => onDelete(task._id)}
                    className="text-rose-600 focus:text-rose-700"
                  >
                    <Trash className="mr-2 h-4 w-4" />
                    Delete / Request
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <Link
          href={`/editTask/${task._id}`}
          className="block break-anywhere text-sm font-semibold leading-snug text-slate-900 hover:text-blue-700"
        >
          {task.title}
        </Link>
      </CardHeader>

      <CardContent className="flex-1 p-4 pt-1 space-y-3">
        {hasPending && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-900">
            <div className="flex items-center gap-1.5 font-semibold">
              <ShieldAlert className="h-3.5 w-3.5 text-amber-700" />
              Pending {task.pendingAction?.action} approval
            </div>
            {task.pendingAction?.requestedByName && (
              <p className="mt-0.5 text-[11px] text-amber-800">
                Requested by {task.pendingAction.requestedByName}
              </p>
            )}
            {canApprove && !isRequester && (
              <div className="mt-2 flex gap-2">
                <Button
                  size="sm"
                  className="h-7 bg-emerald-600 px-2.5 text-xs text-white hover:bg-emerald-700"
                  onClick={() => onApprove?.(task._id)}
                >
                  <Check className="mr-1 h-3 w-3" />
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 border-amber-300 bg-white px-2.5 text-xs text-slate-700"
                  onClick={() => onReject?.(task._id)}
                >
                  <X className="mr-1 h-3 w-3" />
                  Reject
                </Button>
              </div>
            )}
          </div>
        )}

        {!compact && task.description && (
          <p className="line-clamp-2 break-anywhere text-xs leading-relaxed text-slate-600">
            {task.description}
          </p>
        )}

        {task.tags && task.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {task.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {subtaskTotal > 0 && (
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
              <span className="flex items-center gap-1">
                <CheckSquare className="h-3 w-3" />
                Subtasks {subtaskDone}/{subtaskTotal}
              </span>
              <span>{Math.round((subtaskDone / subtaskTotal) * 100)}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all"
                style={{ width: `${(subtaskDone / subtaskTotal) * 100}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
          <span className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            {task.dueDate ? format(new Date(task.dueDate), "MMM d, yyyy") : "No date"}
          </span>
          {commentCount > 0 && (
            <span className="flex items-center gap-1">
              <MessageSquare className="h-3 w-3" />
              {commentCount}
            </span>
          )}
        </div>
      </CardContent>

      <CardFooter className="flex items-center justify-between gap-2 border-t border-slate-100 p-3">
        <div className="min-w-0">
          {showAssign ? (
            <p className="truncate text-[11px] text-slate-600">
              <span className="text-slate-400">To: </span>
              <span className="font-medium">{task.assignedToName}</span>
            </p>
          ) : (
            <p className="truncate text-[11px] text-slate-500">
              By {task.createdByName}
            </p>
          )}
        </div>

        {canChangeStatus && onStatusChange ? (
          <Select
            value={normalizedStatus}
            onValueChange={(value) => onStatusChange(task._id, value)}
          >
            <SelectTrigger
              className={`h-7 w-[124px] text-[11px] font-medium ${
                STATUS_STYLES[normalizedStatus] || STATUS_STYLES.todo
              }`}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-white">
              <SelectItem value="todo">Todo</SelectItem>
              <SelectItem value="in-progress">In Progress</SelectItem>
              <SelectItem value="review">In Review</SelectItem>
              <SelectItem value="blocked">Blocked</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
        ) : (
          <Badge
            variant="outline"
            className={`text-[11px] ${
              STATUS_STYLES[normalizedStatus] || STATUS_STYLES.todo
            }`}
          >
            {formatStatusLabel(normalizedStatus)}
          </Badge>
        )}
      </CardFooter>
    </Card>
  );
}

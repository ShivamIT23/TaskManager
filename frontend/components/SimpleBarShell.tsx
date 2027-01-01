"use client";

import type { ReactNode } from "react";
import SimpleBar from "simplebar-react";

interface SimpleBarShellProps {
  children: ReactNode;
}

export default function SimpleBarShell({ children }: SimpleBarShellProps) {
  return (
    <SimpleBar
      style={{ maxHeight: "100dvh", height: "100dvh" }}
      autoHide={true}
      className="tasksignoff-simplebar"
    >
      {children}
    </SimpleBar>
  );
}

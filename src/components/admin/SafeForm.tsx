"use client";

import { unstable_rethrow } from "next/navigation";
import { startTransition, useActionState, useState, type ReactNode } from "react";
import type { FormState } from "@/app/admin/actions";
import { prepareUploads } from "@/lib/prepare-uploads";

/**
 * A form that keeps everything typed when saving fails. Photos are made smaller before they are sent,
 * and problems (a file that is too large, no connection) are shown without leaving the page.
 */
export function SafeForm({
  action,
  className,
  children,
}: {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  className?: string;
  children: ReactNode;
}) {
  const [preparing, setPreparing] = useState(false);
  const [fileError, setFileError] = useState("");
  const [state, dispatch, pending] = useActionState(async (prev: FormState, fd: FormData): Promise<FormState> => {
    try {
      return await action(prev, fd);
    } catch (e) {
      unstable_rethrow(e); // a redirect after a successful save
      return { error: "We couldn't save. Check your connection and try again. Nothing you typed has been lost." };
    }
  }, null);
  const busy = preparing || pending;
  const error = fileError || (busy ? "" : state?.error);

  return (
    <form
      className={className}
      aria-busy={busy}
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        const fd = new FormData(e.currentTarget);
        setPreparing(true);
        const problem = await prepareUploads(fd);
        setPreparing(false);
        setFileError(problem);
        if (!problem) startTransition(() => dispatch(fd));
      }}
    >
      {children}
      {busy && (
        <p className="a-muted" role="status">
          Saving…
        </p>
      )}
      {error && (
        <div className="a-flash a-flash-err" role="alert">
          {error}
        </div>
      )}
    </form>
  );
}

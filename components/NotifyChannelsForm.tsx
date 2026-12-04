"use client";

import { useActionState } from "react";
import { saveNotifyChannelsAction, type NotifyChannelsFormState } from "@/lib/actions/admin-actions";
import type { NotifyChannel, NotifyChannelField, NotifyChannelSource } from "@/lib/domain/notifyChannels";

const SOURCE_LABEL: Record<NotifyChannelSource, string> = {
  admin: "관리자 설정",
  env: "환경변수",
  default: "기본값",
};

const initialState: NotifyChannelsFormState = {};

/** Admin switches for how users get price alerts (lib/domain/notifyChannels.ts). */
export function NotifyChannelsForm({
  fields,
  enabled,
  sources,
}: {
  fields: NotifyChannelField[];
  enabled: Record<NotifyChannel, boolean>;
  sources: Record<NotifyChannel, NotifyChannelSource>;
}) {
  const [state, action, pending] = useActionState(saveNotifyChannelsAction, initialState);

  return (
    <form action={action} className="flex flex-col gap-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
      <ul className="flex flex-col divide-y divide-zinc-100 dark:divide-zinc-900">
        <li className="flex items-start gap-3 py-2.5 first:pt-0">
          <input type="checkbox" checked disabled className="mt-1 h-4 w-4" aria-label="사이트 안 알림 (항상 켜짐)" />
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-medium">사이트 안 알림 (🔔)</span>
            <span className="break-keep text-xs text-zinc-500">항상 켜져 있어요. 모든 알림은 여기에 남아요.</span>
          </div>
        </li>
        {fields.map((field) => (
          <li key={field.key} className={`flex items-start gap-3 py-2.5 last:pb-0 ${field.available ? "" : "opacity-60"}`}>
            <input
              id={`channel-${field.key}`}
              name={field.key}
              type="checkbox"
              defaultChecked={enabled[field.key]}
              disabled={!field.available}
              className="mt-1 h-4 w-4 accent-zinc-900 dark:accent-zinc-100"
            />
            <div className="flex min-w-0 flex-col gap-0.5">
              <label htmlFor={`channel-${field.key}`} className="flex flex-wrap items-center gap-2 text-sm font-medium">
                {field.label}
                {field.available ? (
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      enabled[field.key]
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                        : "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"
                    }`}
                  >
                    {enabled[field.key] ? "사용 중" : "꺼짐"}
                  </span>
                ) : (
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                    준비 중
                  </span>
                )}
                {field.available && <span className="text-xs font-normal text-zinc-400">{SOURCE_LABEL[sources[field.key]]}</span>}
              </label>
              <p className="break-keep text-xs text-zinc-500">{field.help}</p>
            </div>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          {pending ? "저장 중..." : "저장"}
        </button>
        {state.error && <p className="text-sm text-red-600">{state.error}</p>}
        {state.savedAt && !state.error && <p className="text-sm text-emerald-600">저장했어요. 다음 알림부터 적용돼요.</p>}
      </div>
    </form>
  );
}

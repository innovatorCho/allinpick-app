"use client";

import { useActionState, useRef } from "react";
import { deleteProductAction, type DeleteProductState } from "@/lib/actions/admin-actions";

const initialState: DeleteProductState = {};

/**
 * "상품 삭제" with a confirmation modal (native <dialog>) spelling out what
 * goes with the product. On success the action redirects to the admin list
 * the admin came from (`listQuery` keeps its search and filter).
 */
export function DeleteProductButton({
  productId,
  productName,
  trackerCount,
  listQuery,
}: {
  productId: string;
  productName: string;
  trackerCount: number;
  listQuery: string;
}) {
  const [state, action, pending] = useActionState(deleteProductAction.bind(null, productId, listQuery), initialState);
  const ref = useRef<HTMLDialogElement>(null);

  function close() {
    if (!pending) ref.current?.close();
  }

  return (
    <>
      <button
        type="button"
        onClick={() => ref.current?.showModal()}
        className="self-start rounded-lg border border-red-300 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950"
      >
        상품 삭제
      </button>
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}

      <dialog
        ref={ref}
        onClick={(e) => e.target === e.currentTarget && close()}
        onCancel={(e) => pending && e.preventDefault()}
        aria-labelledby="delete-product-title"
        className="m-auto w-[min(26rem,calc(100%-2rem))] rounded-2xl bg-white p-0 text-zinc-900 shadow-xl backdrop:bg-black/40 dark:bg-zinc-900 dark:text-zinc-100"
      >
        <form action={action} className="flex flex-col gap-4 p-5">
          <div className="flex flex-col gap-1">
            <h2 id="delete-product-title" className="text-base font-semibold text-red-700 dark:text-red-400">
              이 상품을 삭제할까요?
            </h2>
            <p className="break-keep text-sm font-medium">{productName}</p>
            <p className="font-mono text-xs text-zinc-500">{productId}</p>
          </div>

          <ul className="flex list-disc flex-col gap-1 break-keep pl-5 text-sm text-zinc-600 dark:text-zinc-400">
            <li>가격 이력, 수집 기록, 알림이 함께 지워집니다.</li>
            {trackerCount > 0 && (
              <li className="font-medium text-red-700 dark:text-red-400">
                추적 중인 사용자 {trackerCount}명의 관심 상품에서도 사라집니다.
              </li>
            )}
            <li>삭제하면 되돌릴 수 없습니다.</li>
          </ul>

          {state.error && <p className="text-sm text-red-600">{state.error}</p>}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={close}
              disabled={pending}
              autoFocus
              className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={pending}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
            >
              {pending ? "삭제 중..." : "삭제"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}

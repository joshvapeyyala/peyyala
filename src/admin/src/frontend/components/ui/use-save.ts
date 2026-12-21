"use client";

// Sends a save and says how it went: what happened, with Undo, or what's wrong
import { useTransition } from "react";
import type { ApiResult } from "@peyyala/api/response";
import { unreachable } from "../call-api";
import { useNotice } from "./notice";

type Action<Input, Data extends object> = (input: Input) => Promise<ApiResult<Data>>;

/** A save that always answers, also when the network is down */
export const send = <Input, Data extends object>(action: Action<Input, Data>, input: Input) => action(input).catch((): ApiResult<Data> => unreachable());

export function useSave<Input, Data extends object>(action: Action<Input, Data>) {
  const { say } = useNotice();
  const [saving, startSaving] = useTransition();

  /** undo: the same save with what was there before */
  function save(input: Input, { said, undo }: { said?: string; undo?: Input } = {}) {
    return new Promise<ApiResult<Data>>((resolve) => {
      startSaving(async () => {
        const answer = await send(action, input);
        if (answer.hasError) say({ text: answer.error.message, bad: true });
        else if (said) say({ text: said, undo: undo && (() => void save(undo, { said: "Undone" })) });
        resolve(answer);
      });
    });
  }

  return { save, saving };
}

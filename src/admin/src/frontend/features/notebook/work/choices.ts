// What Work's forms offer to pick from
import type { Status } from "./statuses";

export type TodoChoice = { id: string; no: number; title: string };
export type Choices = {
  /** The day it is for you */
  today: string;
  categories: { id: string; name: string }[];
  /** By category */
  topics: { name: string; options: { id: string; name: string }[] }[];
  todos: TodoChoice[];
};
export type TodoChoices = Choices & { /** What a to-do may need first */ needs: { status: Status; todos: TodoChoice[] }[] };

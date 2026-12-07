import { isTauri } from "@tauri-apps/api/core";
import { LocalRepository } from "./localRepository";
import type { Repository } from "./repository";
import { SqliteRepository } from "./sqliteRepository";

export const runningInDesktop = (() => {
  try {
    return isTauri();
  } catch {
    return false;
  }
})();

/** Repositorio único de la aplicación: SQLite en escritorio, localStorage en navegador. */
export const repo: Repository = runningInDesktop ? new SqliteRepository() : new LocalRepository();

export * from "./repository";

import type { DatabaseSync } from "node:sqlite";
import { MangaList } from "../domain/manga-list.ts";
import type { MangaListReader } from "../domain/manga-list-reader.ts";

export class SqliteMangaListReader implements MangaListReader {
  private readonly db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.db = db;
  }

  load(): MangaList {
    const row = this.db.prepare("SELECT visibility FROM list WHERE id = 1").get();
    if (row === undefined) return MangaList.createNew();
    if (row.visibility === "Private" || row.visibility === "Public") return MangaList.restore(row.visibility);
    throw new Error("The saved list has an unknown visibility.");
  }
}

import type { MangaList } from "./manga-list.ts";

export interface MangaListReader {
  load(): MangaList;
}

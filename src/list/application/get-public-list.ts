import type { MangaListReader } from "../domain/manga-list-reader.ts";
import type { SharedManga } from "../domain/manga-list.ts";

export type PublicList = { readonly manga: readonly SharedManga[] };

export function getPublicList(reader: MangaListReader): PublicList {
  return { manga: reader.load().sharedManga() };
}

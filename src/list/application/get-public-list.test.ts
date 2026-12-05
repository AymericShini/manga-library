import { expect, test } from "vitest";
import { MangaList } from "../domain/manga-list.ts";
import type { MangaListReader } from "../domain/manga-list-reader.ts";
import { getPublicList } from "./get-public-list.ts";

test("visitors of a private list receive no manga", () => {
  const reader: MangaListReader = { load: () => MangaList.restore("Private") };
  expect(getPublicList(reader)).toEqual({ manga: [] });
});

import { expect, test } from "vitest";
import { MangaList } from "./manga-list.ts";

test("R-LIST-014: a new list is private", () => {
  expect(MangaList.createNew().visibility).toBe("Private");
});

test("R-LIST-010: a private list shares no manga", () => {
  expect(MangaList.restore("Private").sharedManga()).toEqual([]);
});

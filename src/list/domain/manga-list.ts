export type ListVisibility = "Private" | "Public";

export type SharedManga = {
  readonly name: string;
  readonly lastRead: string;
  readonly myStatus: string;
  readonly mangaStatus: string;
  readonly favorite: boolean;
};

export class MangaList {
  readonly visibility: ListVisibility;

  private constructor(visibility: ListVisibility) {
    this.visibility = visibility;
  }

  static createNew(): MangaList {
    return new MangaList("Private");
  }

  static restore(visibility: ListVisibility): MangaList {
    return new MangaList(visibility);
  }

  sharedManga(): readonly SharedManga[] {
    return [];
  }
}

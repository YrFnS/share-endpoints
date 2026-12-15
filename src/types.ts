export type Category = {
  ParentCategoryId: number | null;
  Name: string | null;
  CategoryID: number;
  CategoryTree: string | null;
};

export type PostListItem = {
  PostId: number;
  Title: string;
  Description: string | null;
  Category: Category | null;
  Username: string | null;
  Author: string | null;
  UserPicUrl: string | null;
  OldShareThumbnail: string | null;
  PosterImage: string | null;
  PosterImageSmall: string | null;
  PosterImageMedium: string | null;
  PosterImageBig: string | null;
  PosterImageXl: string | null;
  Tags: string[] | null;
  LikesCount: number;
  FavCount: number;
  CommentsCount: number;
  DownloadHitsCount: number;
  TotalPostSize: number;
  UploadDateTime: string;
  StarCount: number | null;
};

export type ListResult = {
  Items: PostListItem[];
  Limit: number;
  Offset: number;
  Total: number;
};

export type PostFile = {
  FileId: number;
  FileName: string;
  FileSize: number;
  FileExtension: string;
  FSFileId: string;
  IsDefaultDownloadFile: boolean;
  UploadDate: string;
};

export type Post = {
  Title: string;
  Description: string | null;
  Category: number | Category | null;
  Tags: string[] | null;
  OldShareThumbnail: string | null;
  PosterImage: string | null;
  PosterImageSmall: string | null;
  PosterImageMedium: string | null;
  PosterImageBig: string | null;
  PosterImageXl: string | null;
  Files: PostFile[] | null;
};

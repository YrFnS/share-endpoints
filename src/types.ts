export type Category = {
  ParentCategoryId?: number | null;
  ParentID?: number | null;
  Name?: string | null;
  CategoryName?: string | null;
  CategoryID: number;
  CategoryTree: string | null;
};

export type ListItemFile = {
  FileId: number;
  Name?: string;
  FileName?: string;
  Size?: number;
  FileSize?: number;
};

export type PostListItem = {
  PostId: number;
  Title: string;
  Description: string | null;
  Category: Category | null;
  UserId?: string | null;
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
  LikesCount?: number | null;
  Likes?: number | null;
  FavCount?: number | null;
  CommentsCount?: number | null;
  DownloadHitsCount?: number | null;
  TotalPostSize: number;
  UploadDateTime: string;
  StarCount?: number | null;
  Files?: ListItemFile[] | null;
};

export type ListResult = {
  Items: PostListItem[];
  Limit: number;
  Offset: number;
  Total: number;
};

export type RootCategory = {
  id: number;
  name: string | null;
  ParentId: number | null;
  children: RootCategory[];
  CategoryTree: string | null;
  CategoryImage: string | null;
  CategoryImageSmall: string | null;
  CategoryImageMedium: string | null;
  CategoryImageBig: string | null;
  CategoryImageXl: string | null;
  Description: string | null;
  HeadingText: string | null;
  IsFeatured: boolean | null;
};

export type CategoriesResult = {
  RootCategories: RootCategory[];
};

export type Comment = {
  CommentId: number;
  PostId: number;
  UserId: string | null;
  Username: string | null;
  UserPicUrl: string | null;
  UserRankName: string | null;
  Comment: string;
  CommentDate: string;
};

export type CommentsResult = {
  Items: Comment[];
  Limit: number;
  Offset: number;
  Total: number;
};

export type CustomList = {
  ListID: number;
  Name: string;
  Enable: boolean;
  CategoryId: number;
  PostsCount: number;
  Image: string | null;
  ImageSmall: string | null;
  ImageMedium: string | null;
  ImageBig: string | null;
  ImageXl: string | null;
  ViewType: string | null;
};

export type Slider = {
  SliderId: number;
  Name: string;
  Description: string | null;
  Enable: boolean;
  CategoryId: number;
  PostsCount: number;
};

export type TopUploader = {
  UserId: string;
  Username: string | null;
  UploadedFiles: number;
  UploadedFilesSize: number;
  UserRankIndex: number;
  UserRankName: string | null;
  UserPicUrl: string | null;
};

export type ReportType = {
  FileReportType: number;
  FileReportTypeName: string;
};

export type AuthConfig = {
  AuthBaseUrl: string;
  AuthClientId: string;
  RegistrationUrl: string;
};

export type UserStatistics = {
  UserId: string;
  IdentityUserId: string;
  FilesCount: number;
  OccupiedDiscSpace: number;
  FollowersCount: number;
  FollowingsCount: number;
  RankName: string | null;
  NextRankName: string | null;
  RankIndex: number;
  PointsToNextLevel: number | null;
  Points: number;
  UserPicUrl: string | null;
  Username: string | null;
  Name: string | null;
};

export type UserStat = {
  UserStatistics: UserStatistics | null;
  SubjectId: string;
  Username: string | null;
  Name: string | null;
  CurrentUserInfo: { IsFollower: boolean; IsFollowee: boolean; IsBlocked: boolean } | null;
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

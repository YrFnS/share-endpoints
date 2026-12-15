# Shabakaty Share API endpoints

Source: `https://share.shabakaty.cc` (Angular SPA). Two sources of truth:

1. **The client bundle** `main.a0235c1fc056141db672.js` (2,583,495 bytes). It holds the
   base URLs and the route map (`l={categoryUrl:…,post:…,Lists:…,Notifications:…,Slider:…,users:…}`).
   The bundle has no `sourceMappingURL`, so there are no source maps.
2. **Live probes** on 2026-12-15: anonymous `GET` (plus method checks) with
   `Origin: https://share.shabakaty.cc`, `--compressed`, and a Chrome 159 user agent.

There is no Swagger/OpenAPI document: `swagger/v1/swagger.json`, `swagger/docs/v1` and
`api-docs` all answer 404.

Each claim below is marked **seen** (the response or the bundle line was read) or
**inferred**. A fact that was not tested is **unknown**, not absent.

## Base URLs (seen in the bundle)

| Service | Base | Bundle key |
|---|---|---|
| API | `https://shapi.shabakaty.cc/` | `apiServer` |
| Auth | `https://account.shabakaty.cc/core/` | `authBaseUrl` |
| File service | `https://assets.shabakaty.cc/` | `fileServiceServer` |
| FTP file service | `http://ftp.shabakaty.cc:8080/` | `ftpFileServiceServer` |
| Uploaded thumbnails | `https://shth3.shabakaty.cc/shareimages/` | `uploadThumbnail` |
| Ads (third party) | `https://aj2376.online` | — |

Image configuration key `SharePoster`, file configuration key `share2021`.

## Status codes

- `200` — route answered.
- `401` — route exists, needs a bearer token.
- `405` — route exists, but not with that method.
- `400` — route exists, the request was invalid.
- `404` — no route at that path. Not proof that a similar route is absent.
- `500` — route exists, the server failed on the test ID.

## Read routes (anonymous, seen)

### Categories

| Endpoint | Status | Returns |
|---|---|---|
| `categories` | 200 | `{RootCategories:[…]}`, 17 roots |
| `categories/Featured?limit={n}` | 200 | Same shape, featured roots |
| `categories/{categoryId}` | 405 | Write route in this version |

Root category keys: `id`, `name`, `ParentId`, `children`, `collapsed`, `CategoryTree`,
`CategoryImage`, `CategoryImageSmall`, `CategoryImageMedium`, `CategoryImageBig`,
`CategoryImageXl`, `Description`, `HeadingText`, `IsFeatured`.

`CategoryTree` is a JSON **string**, for example `"[{\"Id\":137,\"Category\":\"Movies\"}]"`.
`CategoryImage*` are full URLs on `shth3.shabakaty.cc/vassh-shareposter/`.

### Posts

| Endpoint | Status | Returns |
|---|---|---|
| `posts?offset=&limit=` | 200 | `{Items:[],Limit,Offset,Total:0}` — empty with every filter tried |
| `posts/{postId}` | 200 | One post with `Files`, `Posters`, `ThumbNames`, `BannerImage*` |
| `posts/{postId}/details` | 200 | A **different** object: counters and author, no `Files` |
| `posts/{postId}/owner/deleted` | 200 | A JSON string: the file name of a deleted post |
| `posts/{postId}/comments?offset=&limit=` | 200 | `{Items,Limit,Offset,Total}` |
| `posts/{postId}/files/{fileId}/url` | 200 | `{"url":"https://assets.shabakaty.cc/api/files/<FSFileId>"}` |
| `posts/{postId}/files/{fileId}/QR` | 200 | `"data:image/gif;base64,…"` (PNG bytes in a GIF label) |
| `posts/{postId}/Poster` | 301 → 200 | Redirect to a JPEG on `shth3.shabakaty.cc/share-thumbs/…` |
| `posts/{postId}/Banner` | 404 | No post in the probe had a banner |
| `posts/{postId}/Banner/{imageSize}` | 404 | Same |
| `posts/trending?offset=&limit=` | 200 | `{Items,Limit,Offset,Total}`; `Total` 30 |
| `posts/trending?offset=&limit=&categoryId={id}` | 200 | Same; `Total` 626 for category 137 |
| `popularposts?offset=&limit=` | 200 | Same; `Total` 30 |
| `popularposts?offset=&limit=&CategoryId={id}` | 200 | Same; `Total` 626 for category 137 |
| `pinnedposts` | 200 | `{Items:[],Limit:24,Offset:0,Total:0}` |
| `posts/BestOf?BestOfParamsDto=year` | 200 | 10 items, `Total` 86 |
| `posts/BestOf?BestOfParamsDto=3` | 200 | Same as `year` |
| `posts/BestOf?BestOfParamsDto=day\|week\|month\|1\|2` | 200 | Empty |
| `posts/BestOf?BestOfParamsDto=all` | 400 | Invalid value |
| `posts/AutoComplete?term={term}` | 200 | `[]` for every term tried |
| `posts/search?term={term}&offset=&limit=` | 200 | Empty for 7 terms, English and Arabic |

**`posts` is empty.** Every filter combination below answered `Total: 0`:
`searchParamsDto.public`, `.approved`, `.featured`, `.isFeaturedPost`, `.categoryId`,
`.userId`, `.postTitle`, `.username`, `.fileExtension`, `.postDateMin`, `.postDateMax`,
`.listId`, `.page`, and `sortParamsDto.sortFieldId` with `sortParamsDto.asc`.
The bundle sends these keys, so the route exists, but it returns no rows anonymously.
Use `posts/trending`, `popularposts`, `CustomList/GetPostsInCustomList` or
`Slider/GetPostsInSlider` to list posts.

**`posts/search` is empty.** `spongebob`, `SpongeBob`, `سبونج`, `film`, `فيلم`, `a`, `the`
all answered `{Items:[],Total:0}`. The route exists; it does not return rows anonymously.

**Two post shapes.** `posts/{postId}` and `posts/{postId}/details` are not the same object:

| `posts/{postId}` | `posts/{postId}/details` |
|---|---|
| `Title`, `Description`, `Category`, `Tags`, `Public`, `IsApproved`, `StarCount`, `IsLiked`, `OldShareThumbnail` | `PostId`, `Title`, `Description`, `Category`, `Tags`, `Public`, `IsApproved`, `StarCount`, `IsLiked`, `IsFav`, `Featured`, `CommentsOff`, `ScanStatus` |
| `Files[]`, `Posters`, `ThumbNames`, `PosterImage*`, `BannerImage*` | `Author`, `Username`, `UserId`, `UserPicUrl`, `Comments`, `CommentsCount`, `LikesCount`, `FavCount`, `DownloadHitsCount`, `TotalPostSize`, `UploadDateTime`, `FilePostSearchResults` |

`details` has **no `Files`**. To get a download link, call `posts/{postId}`.

A `Files[]` entry (seen):

```json
{
  "FileName": "SpongeBob SquarePants S11.E232 1080p WEB-DL AVC AAC h264 -aliraqi.mkv",
  "FileId": 734014,
  "FileSize": 989140848,
  "FileExtension": ".mkv",
  "FileScanStatus": 3,
  "UploadStatus": 10,
  "IsDefaultDownloadFile": false,
  "FSFileId": "7f02d9e3-5ad5-4a6b-b867-d564f38d7219",
  "UserId": "2b778b7b-c2a7-41cb-a8f0-0d61bd361de6",
  "UserName": "The.Legend",
  "UploadType": "DashboardUI",
  "UploadDate": "2020-04-05T23:39:28.88"
}
```

`FileId` is the number the file routes take. `FSFileId` is the file service key.

A list item (from `posts/trending`) uses **`PostId`**, not `Id`:
`PostId`, `Title`, `Description`, `Category`, `Tags`, `Author`, `UserId`, `Username`,
`UserPicUrl`, `PosterImage*`, `Comments`, `PostComments`, `CommentsCount`, `CommentsOff`,
`LikesCount`, `FavCount`, `DownloadHitsCount`, `TotalPostSize`, `UploadDateTime`,
`Featured`, `IsApproved`, `IsFav`, `IsLiked`, `Public`, `ScanStatus`, `StarCount`,
`FilePostSearchResults`, `OldShareThumbnail`.

A comment (seen):

```json
{
  "UserId": "3aafce8e-d793-4978-9ed3-ef6b8b5a9691",
  "Username": "zaindragon333",
  "UserRankIndex": 0,
  "UserRankName": null,
  "Comment": "شكرا",
  "CommentDate": "2021-01-26T03:06:06.08",
  "PostId": 734014,
  "CommentId": 4759442,
  "UserPicUrl": "https://account.shabakaty.cc/core/cabinet/picture?userId=…"
}
```

`UserPicUrl` is a full URL on the auth host. That is why `cabinet/picture` answers 404 on
`shapi`.

### Lists and sliders

| Endpoint | Status | Returns |
|---|---|---|
| `CustomList/GetListsInCategory/{categoryId}` | 200 | `[{ListID,Name,Enable,CreateBy,CategoryId,PostsCount,Image*,ViewType}]` |
| `CustomList/GetPostsInCustomList/{ListId}` | 200 | `{Items,Limit,Offset,Total}` |
| `Slider/GetListsInCategory/{categoryId}` | 200 | `[{SliderId,Name,Description,Enable,CreateBy,CategoryId,PostsCount}]` |
| `Slider/GetPostsInSlider/{SliderId}` | 200 | `{Items,Limit,Offset,Total}` |

Category 137 held 1 list (`ListID` 45, "Top 250 Rated Movies", 68 posts) and 1 slider
(`SliderId` 28, "Top Movies", 13 posts).

### Users, tags, references, config

| Endpoint | Status | Returns |
|---|---|---|
| `users/{userId}/stat` | 200 | `{UserStatistics:{…},SubjectId,Username,Name,CurrentUserInfo}` |
| `topuploaders` | 200 | 30 × `{UserId,Username,UploadedFiles,UploadedFilesSize,UserRankIndex,UserRankName,UserPicUrl}` |
| `references/reporttypes` | 200 | 7 × `{FileReportType,FileReportTypeName}` |
| `configs/auth` | 200 | `{AuthBaseUrl,AuthClientId:"sharev2.id",RegistrationUrl}` |
| `streaming/{fileId}/thumbnail` | 400 | `Thumbnail not found` for 3 files |
| `FileScan/{fileId}/Status` | 500 | `{"Message":"An error has occurred."}` for 3 files |

`UserStatistics` keys: `UserId`, `IdentityUserId`, `FilesCount`, `OccupiedDiscSpace`,
`FollowersCount`, `FollowingsCount`, `RankName`, `NextRankName`, `RankIndex`,
`PointsToNextLevel`, `Points`, `UserPicUrl`.

`configs/auth` (seen): `RegistrationUrl` is
`https://account.shabakaty.cc/core/core/registration` — the doubled `/core/core/` is in the
answer, not a typo here.

## Routes that need a token (401, seen)

`CustomList/GetAllLists`, `Slider/GetAllSliders/`, `users/{userId}/favposts`,
`users/{userId}/suggestedFollowees`, `users/{userId}/followers?offset=&limit=`,
`users/{userId}/followees?offset=&limit=`, `users/{userId}/ignored/users?offset=&limit=`,
`category/followed`, `category/{categoryId}/checkfollow`,
`users/ignored/categories/check?categoryId=`, `tags?prefix=`.

## Write routes (seen method, needs a token)

| Endpoint | Method | Seen |
|---|---|---|
| `posts/{postId}/likes?userId={userId}` | PUT | 401 |
| `posts/Delete` | PUT, DELETE | 401 |
| `posts/SetApprovals` | PUT | 401 |
| `posts/{postId}/pins` | POST, DELETE | 401 |
| `posts/{postId}/SetFeatured?IsFeatured={bool}` | PUT | 401 |
| `posts/{postId}/SetPostPrivacy?isPublic={bool}` | PUT | 401 |
| `posts/{postId}/comments` | POST | 401 |
| `comments/{commentId}` | DELETE | 401 |
| `category/{categoryId}/follow` | POST | 401 |
| `category/{categoryId}/unfollow` | DELETE | 405 on GET and POST |
| `categories/{categoryId}` | DELETE | 401 |
| `users/{followeeUserId}/followers/{followerUserId}` | DELETE | 405 on GET and POST |
| `users/{userId}/ignored/users/{ignoredUserId}` | DELETE | 405 on GET and POST |
| `users/{userId}/favposts/{postId}` | DELETE | 405 on GET and POST |
| `users/{userId}/reports?postId={postId}` | POST | 401 |
| `Slider/AddSlider` | POST | 401 |
| `Slider/UpdateSlider` | PUT | 405 on GET and POST |
| `Slider/DeleteSlider/{id}` | DELETE | 405 on GET and POST |
| `Slider/DeletePostinSlider/{id}/{postId}` | DELETE | 405 on GET and POST |
| `posts/{postId}/comments/allow` | unknown | 405 on GET and POST |
| `users/userpic?fileName={fileName}` | unknown | 405 on GET and POST |
| `CustomList/AddPostsToCustomList/{id}` | unknown | 405 on GET and POST |
| `Slider/AddPostToSlider` | unknown | 405 on GET and POST |
| `Slider/AddPostsToSlider/{id}` | unknown | 405 on GET and POST |
| `Slider/Enable/{id}` | unknown | 405 on GET and POST |

"unknown" means the method is not GET and not POST. PUT and DELETE were not tried.

## File service and downloads

This is the part that decides what a browser app can do.

1. `posts/{postId}/files/{fileId}/url` gives
   `https://assets.shabakaty.cc/api/files/<FSFileId>` (seen).
2. `assets.shabakaty.cc/api/files/<FSFileId>` answers **302** with
   `access-control-allow-origin: *` and a `Location` on
   `https://shdw3.shabakaty.com/VAS-SH-19/<fileId>?AWSAccessKeyId=user_vas-sh-19&Expires=…&Signature=…`
   (seen). `HEAD` gives the same 302.
3. The edge host answers **206 Partial Content** with `Content-Range`,
   `Accept-Ranges: bytes`, `ETag`, `Content-Disposition: attachment;filename="…"` and
   `Content-Type: application/octet-stream` (seen). It sends **no
   `access-control-allow-origin` header** (seen).
4. `HEAD` on the edge host answers **403**. Probe with `GET` and a byte range (seen).
5. Only `shdw3` answered. `shdw1`, `shdw2` and `shdw4` to `shdw8` did not (seen).

Rapid calls to `posts/{postId}/files/{fileId}/url` answer **409** with the body
`You must wait 50 Milliseconds before accessing this url again.` (seen). Space the calls.

**A browser `fetch` cannot read the bytes.** A headless Chrome 159 test on a page served
from `127.0.0.1` got `TypeError: Failed to fetch` for
`fetch(assetsUrl, {headers:{Range:'bytes=0-1023'}})`, and `mode:'no-cors'` gave an opaque
response with 0 bytes (seen). The 302 carries CORS headers, but the final edge response
does not, so the browser blocks the body.

**A plain link or navigation saves the file.** Tested in headless Chrome 159 on
2026-12-15 (CDP, download events and the saved files were read):

| Test | Result |
|---|---|
| Top-level navigation to the assets URL | `isDownload: true`; `rarreg.key` (473 B) saved; the tab stayed on `about:blank` (seen) |
| Plain `<a href>` click on `https://share.shabakaty.cc` | `Instructions !.txt` (921 B) saved; the page stayed on `https://share.shabakaty.cc/index` (seen) |
| Plain `<a href>` click on a page at `http://127.0.0.1` (other origin) | Saved; the page stayed (seen) |
| `<a href download="x.zip">` cross-origin from `127.0.0.1` | `god of war ghost of sparta.zip` (28,562 B) saved. The `download` name `x.zip` was ignored; the name came from `Content-Disposition` (seen) |
| `location.href = url` on a `127.0.0.1` page, inside a click | Saved; the tab stayed on the app page (seen) |
| `<a target="_blank">` and `window.open(url, '_blank')`, inside a click | Saved in all 3 cases (txt, key, zip) (seen) |
| `<a target="_blank">` without a click | No download (popup blocked). The same click without `target` saved the file (seen) |
| 989 MB `.mkv` (post 734014, file 734014) via plain link, cancelled after start | `totalBytes` 989,140,848; a `.crdownload` file grew on disk; cancel removed it (seen) |

The saved bytes matched a direct download (`sha256` prefix): `Instructions !.txt` 921 B
`7f76d4057a11aa27`, `rarreg.key` 473 B `b6852d210aca1e90`, zip 28,562 B `a7bca1516ceb7b34`
(seen). The signed edge URL `Expires` was 604,687 s (about 7 days) ahead of the test time
(seen). `HEAD` was not used. Tests ran in headless Chrome only; a visible Chrome window and
other browsers were not tried (unknown).

What this means for an app:

- Download with a plain `<a href>` that points at the assets URL returned by
  `posts/{postId}/files/{fileId}/url`. It works from any origin, needs no CORS, and keeps
  the app page open. Add `<a download>` only as a hint; set the link text to `FileName`,
  because the saved name comes from the server's `Content-Disposition` (it matched
  `FileName` in the tests).
- Open a new tab (`target="_blank"` or `window.open`) only inside a click or key handler.
  Without a click the popup is blocked.
- The browser's own download UI shows the progress. The app cannot show its own progress
  bar, pause/resume with `Range`, or hash the file, because `fetch`/XHR cannot read the
  bytes. That needs a proxy or a server-side fetch.
- The page gets no event when the download finishes or fails. The app can only know that
  it started the navigation (seen: no such event exists in the page; this is a browser
  limit).
- The signed edge URL works for about 7 days. Call `posts/{postId}/files/{fileId}/url`
  again for a fresh URL, and space calls by more than 50 ms (409 otherwise).

## Auth

`https://account.shabakaty.cc/core/.well-known/openid-configuration` answers 200 (seen):

- `issuer`: `https://account.shabakaty.cc/core`
- Endpoints: `authorization_endpoint`, `token_endpoint`, `userinfo_endpoint`,
  `introspection_endpoint`, `revocation_endpoint`, `device_authorization_endpoint`,
  `end_session_endpoint`
- `scopes_supported`: `openid`, `profile`, `email`, `address`, `roles`, `all_claims`,
  `earthlink.profile`, `forms`, `read`, `write`, `offline_access`, `songster`,
  `fileservice`, `access_token_user_pictures`, `socialnetwork`, `socialnetwork.role`

`configs/auth` gives the client ID `sharev2.id` and the registration URL. No token was
available, so the 401 routes were not exercised beyond confirming they reject anonymous
requests.

## Routes in the bundle that the server does not answer (404, seen)

`posts/{postId}/dislikes` (GET and POST), `CustomList/AddPostCustomList/{id}/{postId}`
(GET and POST), `notification`, `notification/mark-as-read?notificationId=`,
`cabinet/picture` (on `shapi`; it lives on the auth host), `users/{userId}`,
`users/{userId}/posts`, `search`, `configs`, `tags`, `files`, `posts/{postId}/files`,
`posts/{postId}/tags`, `posts/{postId}/views`, `posts/{postId}/related`,
`posts/{postId}/rate`, `posts/{postId}/report`, `categories/{id}/Featured`, `references`,
`FileScan/Status/{id}`, `streaming/{id}/url`.

The first two are in the client bundle but answer 404 on the server. The client code for
them is dead.

## Other negative answers (seen)

- **400, `{"Message":"The request is invalid."}`**: `posts/Delete` and `posts/SetApprovals`
  with GET, and `posts/Featured` and `posts/Latest`.
- **500, `{"Message":"An error has occurred."}`**: `posts/999999999` (unknown post ID) and
  `users/{id}/pic/300`.

## Used by the app

The app (Shaba) calls these anonymous routes (all `200`):

| Route | Page |
|---|---|
| `posts/trending`, `popularposts`, `posts/BestOf?BestOfParamsDto=year` | Home |
| `categories`, `categories/Featured?limit=` | Categories page, category title |
| `posts/trending?categoryId=`, `popularposts?CategoryId=` | Category page |
| `CustomList/GetListsInCategory/`, `CustomList/GetPostsInCustomList/` | Category page |
| `Slider/GetListsInCategory/`, `Slider/GetPostsInSlider/` | Category page |
| `posts/{postId}`, `posts/{postId}/details` | Watch page |
| `posts/{postId}/files/{fileId}/url`, `posts/{postId}/files/{fileId}/QR` | Watch page |
| `posts/{postId}/Poster` | Image fallback |
| `posts/{postId}/owner/deleted` | Watch page |
| `posts/{postId}/comments` | Watch page |
| `topuploaders`, `users/{userId}/stat` | Uploaders and user pages |
| `references/reporttypes`, `configs/auth` | Info page |

Routes that answer `200` but return no rows (`posts`, `posts/search`, `posts/AutoComplete`,
`pinnedposts`) are not shown, because there is no data to display. Routes that need a token
(`401`) and routes that answer `404`, `405` or `500` are not used.

## Notes

- Probe IDs: post and file `734014` ("SpongeBob SquarePants S11.E232…", 989,140,848 bytes),
  user `2b778b7b-c2a7-41cb-a8f0-0d61bd361de6` ("The.Legend"), second user
  `83fcff19-99b9-456e-8878-9d39527dd1dc` ("Bint_El_Eih"), category `137` (Movies).
- List endpoints use `{Items, Limit, Offset, Total}`. `Offset` starts at 0.
- `posts/trending` takes `categoryId`; `popularposts` takes `CategoryId`. The case matters
  in the bundle, and both answered with the filter applied.
- A 405 on GET does not prove the write method. The table above records only the methods
  that were tried.
- Static reading cannot prove the server has no undocumented routes. This doc records
  every route the bundle references and every probe result.

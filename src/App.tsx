import { useEffect, useState, type ReactNode } from 'react';
import {
  errorText,
  getAuthConfig,
  getBestOfYear,
  getCategories,
  getComments,
  getCustomListPosts,
  getCustomLists,
  getDeletedName,
  getDownloadUrl,
  getFeaturedCategories,
  getFileQr,
  getPopular,
  getPost,
  getPostDetails,
  getReportTypes,
  getSliderPosts,
  getSliders,
  getTopUploaders,
  getTrending,
  getUserStat,
  sleep,
} from './api';
import { categoryPath, formatBytes, formatDate, plainText, posterUrl } from './format';
import { Link, usePath } from './router';
import type {
  AuthConfig,
  Comment,
  ListResult,
  Post,
  PostListItem,
  ReportType,
  RootCategory,
  TopUploader,
  UserStat,
} from './types';

export default function App() {
  const path = usePath();
  const watch = /^\/watch\/(\d+)\/?$/.exec(path);
  const category = /^\/category\/(\d+)\/?$/.exec(path);
  const user = /^\/user\/([0-9a-f-]+)\/?$/i.exec(path);

  let content;
  if (watch) content = <WatchPage postId={Number(watch[1])} />;
  else if (category) content = <CategoryPage key={category[1]} categoryId={Number(category[1])} />;
  else if (user) content = <UserPage userId={user[1]} />;
  else if (path === '/' || path === '/index.html') content = <HomePage />;
  else if (path === '/categories' || path === '/categories/') content = <CategoriesPage />;
  else if (path === '/uploaders' || path === '/uploaders/') content = <UploadersPage />;
  else if (path === '/info' || path === '/info/') content = <InfoPage />;
  else content = <NotFound />;

  return (
    <>
      <header className="topbar">
        <Link to="/" className="brand">
          Shaba
        </Link>
        <nav className="nav" aria-label="Main">
          <Link to="/categories">Categories</Link>
          <Link to="/uploaders">Uploaders</Link>
          <Link to="/info">Info</Link>
        </nav>
      </header>
      <main className="page">{content}</main>
    </>
  );
}

const TABS: { key: string; label: string; load: () => Promise<ListResult> }[] = [
  { key: 'trending', label: 'Trending', load: () => getTrending(30) },
  { key: 'popular', label: 'Popular', load: () => getPopular(30) },
  { key: 'bestof', label: 'Best of the year', load: getBestOfYear },
];

function HomePage() {
  const [tab, setTab] = useState(TABS[0].key);
  const [data, setData] = useState<{ tab: string; items: PostListItem[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    const current = TABS.find((item) => item.key === tab);
    if (!current) return;
    current
      .load()
      .then((result) => {
        if (alive) setData({ tab, items: result.Items ?? [] });
      })
      .catch((err: unknown) => {
        if (alive) setError(errorText(err));
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [tab]);

  const items = data && data.tab === tab ? data.items : [];

  return (
    <>
      <h1>Browse posts</h1>
      <div className="tabs" role="tablist" aria-label="Post lists">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={item.key === tab}
            className={item.key === tab ? 'tab active' : 'tab'}
            onClick={() => setTab(item.key)}
          >
            {item.label}
          </button>
        ))}
      </div>
      {loading && <p className="status">Loading posts…</p>}
      {!loading && error && <p className="status error">Could not load posts: {error}</p>}
      {!loading && !error && items.length === 0 && <p className="status">No posts in this list.</p>}
      {!loading && !error && items.length > 0 && <PostGrid items={items} />}
    </>
  );
}

function PostGrid({ items }: { items: PostListItem[] }) {
  return (
    <ul className="grid">
      {items.map((item) => (
        <PostCard key={item.PostId} item={item} />
      ))}
    </ul>
  );
}

function PostCard({ item }: { item: PostListItem }) {
  const [broken, setBroken] = useState(false);
  const category = categoryPath(item.Category);
  const likes = item.LikesCount ?? item.Likes ?? 0;

  return (
    <li>
      <Link to={`/watch/${item.PostId}`} className="card">
        <div className="poster">
          {broken ? (
            <span className="poster-fallback">No image</span>
          ) : (
            <img src={posterUrl(item)} alt="" loading="lazy" onError={() => setBroken(true)} />
          )}
        </div>
        <div className="card-body">
          <span className="card-title">{item.Title}</span>
          <span className="card-meta">{[category, formatDate(item.UploadDateTime)].filter(Boolean).join(' · ')}</span>
          <span className="card-meta">
            {formatBytes(item.TotalPostSize)} · {likes} likes · {item.DownloadHitsCount ?? 0} downloads
          </span>
        </div>
      </Link>
    </li>
  );
}

function CategoriesPage() {
  const [roots, setRoots] = useState<RootCategory[]>([]);
  const [featured, setFeatured] = useState<RootCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    Promise.all([getCategories(), getFeaturedCategories(8)])
      .then(([all, feat]) => {
        if (!alive) return;
        setRoots(all.RootCategories ?? []);
        // The route ignores the limit value, so take the first cards here.
        setFeatured((feat.RootCategories ?? []).slice(0, 8));
      })
      .catch((err: unknown) => {
        if (alive) setError(errorText(err));
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <>
      <h1>Categories</h1>
      {loading && <p className="status">Loading categories…</p>}
      {!loading && error && <p className="status error">Could not load categories: {error}</p>}
      {!loading && !error && (
        <>
          {featured.length > 0 && (
            <section className="section">
              <h2>Featured</h2>
              <ul className="cat-grid">
                {featured.map((item) => (
                  <CategoryCard key={item.id} category={item} />
                ))}
              </ul>
            </section>
          )}
          <section className="section">
            <h2>All categories</h2>
            {roots.length === 0 ? (
              <p className="status">No categories returned.</p>
            ) : (
              <ul className="cat-grid">
                {roots.map((item) => (
                  <CategoryCard key={item.id} category={item} />
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </>
  );
}

function CategoryCard({ category }: { category: RootCategory }) {
  const [broken, setBroken] = useState(false);
  const image =
    category.CategoryImageMedium ||
    category.CategoryImage ||
    category.CategoryImageSmall ||
    category.CategoryImageBig ||
    category.CategoryImageXl;

  return (
    <li className="cat-card">
      <Link to={`/category/${category.id}`} className="cat-link">
        <div className="cat-image">
          {!image || broken ? (
            <span className="poster-fallback">No image</span>
          ) : (
            <img src={image} alt="" loading="lazy" onError={() => setBroken(true)} />
          )}
        </div>
        <span className="cat-name">{category.name}</span>
      </Link>
      {category.children?.length > 0 && (
        <div className="cat-children">
          {category.children.map((child) => (
            <Link key={child.id} to={`/category/${child.id}`} className="cat-child">
              {child.name}
            </Link>
          ))}
        </div>
      )}
    </li>
  );
}

type Selection = {
  key: string;
  label: string;
  kind: 'trending' | 'popular' | 'slider' | 'list';
  id?: number;
};

const BASE_TABS: Selection[] = [
  { key: 'trending', label: 'Trending', kind: 'trending' },
  { key: 'popular', label: 'Popular', kind: 'popular' },
];

function CategoryPage({ categoryId }: { categoryId: number }) {
  const [name, setName] = useState(`Category ${categoryId}`);
  const [tabs, setTabs] = useState<Selection[]>(BASE_TABS);
  const [selectedKey, setSelectedKey] = useState('trending');
  const [items, setItems] = useState<PostListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    const addTabs = (extra: Selection[]) => {
      setTabs((prev) => {
        const keys = new Set(prev.map((item) => item.key));
        return [...prev, ...extra.filter((item) => !keys.has(item.key))];
      });
    };
    getCategories()
      .then((all) => {
        if (alive) setName(findCategoryName(all.RootCategories ?? [], categoryId) ?? `Category ${categoryId}`);
      })
      .catch(() => {
        // Keep the fallback title.
      });
    getSliders(categoryId)
      .then((sliders) => {
        if (!alive) return;
        addTabs(
          sliders.map((slider) => ({
            key: `slider-${slider.SliderId}`,
            label: slider.Name,
            kind: 'slider' as const,
            id: slider.SliderId,
          })),
        );
      })
      .catch(() => {
        // A category can have no sliders.
      });
    getCustomLists(categoryId)
      .then((lists) => {
        if (!alive) return;
        addTabs(
          lists.map((list) => ({
            key: `list-${list.ListID}`,
            label: list.Name,
            kind: 'list' as const,
            id: list.ListID,
          })),
        );
      })
      .catch(() => {
        // A category can have no lists.
      });
    return () => {
      alive = false;
    };
  }, [categoryId]);

  const selected = tabs.find((item) => item.key === selectedKey);
  const selectedKind = selected?.kind;
  const selectedId = selected?.id;

  useEffect(() => {
    if (!selectedKind) return;
    let alive = true;
    setLoading(true);
    setError(null);
    let task: Promise<ListResult>;
    if (selectedKind === 'trending') task = getTrending(30, categoryId);
    else if (selectedKind === 'popular') task = getPopular(30, categoryId);
    else if (selectedKind === 'slider') task = getSliderPosts(selectedId ?? 0, 30);
    else task = getCustomListPosts(selectedId ?? 0, 30);
    task
      .then((result) => {
        if (alive) setItems(result.Items ?? []);
      })
      .catch((err: unknown) => {
        if (alive) {
          setItems([]);
          setError(errorText(err));
        }
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [categoryId, selectedKind, selectedId]);

  return (
    <>
      <Link to="/categories" className="back">
        ← All categories
      </Link>
      <h1>{name}</h1>
      <div className="tabs" role="tablist" aria-label="Post lists">
        {tabs.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={item.key === selectedKey}
            className={item.key === selectedKey ? 'tab active' : 'tab'}
            onClick={() => setSelectedKey(item.key)}
          >
            {item.label}
          </button>
        ))}
      </div>
      {loading && <p className="status">Loading posts…</p>}
      {!loading && error && <p className="status error">Could not load posts: {error}</p>}
      {!loading && !error && items.length === 0 && <p className="status">No posts in this list.</p>}
      {!loading && !error && items.length > 0 && <PostGrid items={items} />}
    </>
  );
}

function findCategoryName(nodes: RootCategory[], id: number): string | null {
  for (const node of nodes) {
    if (node.id === id) return node.name;
    const found = findCategoryName(node.children ?? [], id);
    if (found) return found;
  }
  return null;
}

function UserAvatar({ src, name, large = false }: { src: string | null; name: string | null; large?: boolean }) {
  const [broken, setBroken] = useState(false);
  const initial = (name ?? '?').trim().slice(0, 1).toUpperCase() || '?';
  return (
    <span className={large ? 'avatar avatar-lg' : 'avatar'}>
      {src && !broken ? <img src={src} alt="" loading="lazy" onError={() => setBroken(true)} /> : initial}
    </span>
  );
}

function UploadersPage() {
  const [items, setItems] = useState<TopUploader[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    getTopUploaders()
      .then((list) => {
        if (alive) setItems(list ?? []);
      })
      .catch((err: unknown) => {
        if (alive) setError(errorText(err));
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <>
      <h1>Top uploaders</h1>
      {loading && <p className="status">Loading uploaders…</p>}
      {!loading && error && <p className="status error">Could not load uploaders: {error}</p>}
      {!loading && !error && items.length === 0 && <p className="status">No uploaders returned.</p>}
      {!loading && !error && items.length > 0 && (
        <ul className="user-list">
          {items.map((user, index) => (
            <li key={user.UserId}>
              <Link to={`/user/${user.UserId}`} className="user-row">
                <span className="rank">#{index + 1}</span>
                <UserAvatar src={user.UserPicUrl} name={user.Username} />
                <span className="user-main">
                  <span className="user-name">{user.Username ?? 'Unknown user'}</span>
                  <span className="card-meta">
                    {[user.UserRankName, `${user.UploadedFiles} files`, formatBytes(user.UploadedFilesSize)]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function UserPage({ userId }: { userId: string }) {
  const [data, setData] = useState<UserStat | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    setData(null);
    getUserStat(userId)
      .then((result) => {
        if (alive) setData(result);
      })
      .catch((err: unknown) => {
        if (alive) setError(errorText(err));
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [userId]);

  if (loading) return <p className="status">Loading user…</p>;

  if (error || !data) {
    return (
      <>
        <p className="status error">Could not load this user: {error ?? 'No data returned.'}</p>
        <Link to="/uploaders" className="back">
          ← Top uploaders
        </Link>
      </>
    );
  }

  const stats = data.UserStatistics;
  const displayName = stats?.Name || data.Name || stats?.Username || data.Username || 'User';
  const username = stats?.Username ?? data.Username;
  const rows: { label: string; value: string }[] = stats
    ? [
        { label: 'Files', value: String(stats.FilesCount) },
        { label: 'Space used', value: formatBytes(stats.OccupiedDiscSpace) },
        { label: 'Followers', value: String(stats.FollowersCount) },
        { label: 'Following', value: String(stats.FollowingsCount) },
        { label: 'Points', value: String(stats.Points) },
        { label: 'Rank', value: stats.RankName ?? `#${stats.RankIndex}` },
      ]
    : [];

  return (
    <>
      <Link to="/uploaders" className="back">
        ← Top uploaders
      </Link>
      <div className="profile">
        <UserAvatar src={stats?.UserPicUrl ?? null} name={displayName} large />
        <div>
          <h1>{displayName}</h1>
          {username && <p className="watch-meta">@{username}</p>}
          {stats?.NextRankName && stats.PointsToNextLevel != null && (
            <p className="watch-meta">
              Next rank: {stats.NextRankName} ({stats.PointsToNextLevel} points to go)
            </p>
          )}
        </div>
      </div>
      {rows.length === 0 ? (
        <p className="status">No statistics for this user.</p>
      ) : (
        <ul className="stats-grid">
          {rows.map((row) => (
            <li key={row.label} className="stat">
              <span className="stat-label">{row.label}</span>
              <span className="stat-value">{row.value}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function InfoPage() {
  const [auth, setAuth] = useState<AuthConfig | null>(null);
  const [reportTypes, setReportTypes] = useState<ReportType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    Promise.all([getAuthConfig(), getReportTypes()])
      .then(([authData, types]) => {
        if (!alive) return;
        setAuth(authData);
        setReportTypes(types ?? []);
      })
      .catch((err: unknown) => {
        if (alive) setError(errorText(err));
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <>
      <h1>Info</h1>
      {loading && <p className="status">Loading info…</p>}
      {!loading && error && <p className="status error">Could not load info: {error}</p>}
      {!loading && !error && (
        <>
          {auth && (
            <section className="section">
              <h2>Account</h2>
              <dl className="info-kv">
                <dt>Sign-in server</dt>
                <dd>{auth.AuthBaseUrl}</dd>
                <dt>App ID</dt>
                <dd>{auth.AuthClientId}</dd>
                <dt>Registration</dt>
                <dd>
                  <a className="inline-link" href={auth.RegistrationUrl} target="_blank" rel="noopener noreferrer">
                    Create an account
                  </a>
                </dd>
              </dl>
            </section>
          )}
          <section className="section">
            <h2>Report reasons</h2>
            {reportTypes.length === 0 ? (
              <p className="status">No report reasons returned.</p>
            ) : (
              <ul className="info-list">
                {reportTypes.map((type) => (
                  <li key={type.FileReportType}>{type.FileReportTypeName}</li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </>
  );
}

function WatchPoster({ src }: { src: string }) {
  const [broken, setBroken] = useState(false);
  return (
    <div className="watch-poster">
      {broken ? <span className="poster-fallback">No image</span> : <img src={src} alt="" onError={() => setBroken(true)} />}
    </div>
  );
}

function WatchPage({ postId }: { postId: number }) {
  const [post, setPost] = useState<Post | null>(null);
  const [details, setDetails] = useState<PostListItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [urls, setUrls] = useState<Record<number, string>>({});
  const [urlErrors, setUrlErrors] = useState<Record<number, string>>({});
  const [tryKey, setTryKey] = useState(0);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentTotal, setCommentTotal] = useState(0);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentsError, setCommentsError] = useState<string | null>(null);
  const [deletedName, setDeletedName] = useState('');
  const [qr, setQr] = useState<Record<number, string>>({});
  const [qrOpen, setQrOpen] = useState<Record<number, boolean>>({});
  const [qrErrors, setQrErrors] = useState<Record<number, string>>({});

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    setPost(null);
    setDetails(null);
    setUrls({});
    setUrlErrors({});
    Promise.all([getPost(postId), getPostDetails(postId)])
      .then(([postData, detailData]) => {
        if (!alive) return;
        setPost(postData);
        setDetails(detailData);
      })
      .catch((err: unknown) => {
        if (alive) setError(errorText(err));
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [postId]);

  // Comments and the original upload name load on their own, so a failure here does not hide the post.
  useEffect(() => {
    let alive = true;
    setComments([]);
    setCommentTotal(0);
    setCommentsError(null);
    setDeletedName('');
    setQr({});
    setQrOpen({});
    setQrErrors({});
    getDeletedName(postId)
      .then((value) => {
        if (alive) setDeletedName(value);
      })
      .catch(() => {
        // No original name is shown.
      });
    setCommentsLoading(true);
    getComments(postId, 0, 20)
      .then((result) => {
        if (!alive) return;
        setComments(result.Items ?? []);
        setCommentTotal(result.Total ?? 0);
      })
      .catch((err: unknown) => {
        if (alive) setCommentsError(errorText(err));
      })
      .finally(() => {
        if (alive) setCommentsLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [postId]);

  // One request per file, with a pause between calls, because the API rejects calls that come too fast.
  useEffect(() => {
    if (!post) return;
    let alive = true;
    (async () => {
      for (const file of post.Files ?? []) {
        try {
          const url = await getDownloadUrl(postId, file.FileId);
          if (!alive) return;
          setUrls((map) => ({ ...map, [file.FileId]: url }));
        } catch (err: unknown) {
          if (!alive) return;
          setUrlErrors((map) => ({ ...map, [file.FileId]: errorText(err) }));
        }
        await sleep(120);
      }
    })();
    return () => {
      alive = false;
    };
  }, [post, postId, tryKey]);

  if (loading) return <p className="status">Loading post…</p>;

  if (error || !post || !details) {
    return (
      <>
        <p className="status error">Could not load this post: {error ?? 'No data returned.'}</p>
        <Link to="/" className="back">
          ← Back to home
        </Link>
      </>
    );
  }

  const files = post.Files ?? [];
  const description = plainText(details.Description);
  const category = categoryPath(details.Category);
  const metaBits: ReactNode[] = [];
  if (category) metaBits.push(category);
  if (details.Username) {
    metaBits.push(
      details.UserId ? (
        <Link key="uploader" to={`/user/${details.UserId}`} className="inline-link">
          by {details.Username}
        </Link>
      ) : (
        `by ${details.Username}`
      ),
    );
  }
  const uploaded = formatDate(details.UploadDateTime);
  if (uploaded) metaBits.push(uploaded);
  const urlErrorList = Object.values(urlErrors);

  const retry = (fileId: number) => {
    setUrlErrors((map) => {
      const next = { ...map };
      delete next[fileId];
      return next;
    });
    setTryKey((key) => key + 1);
  };

  const toggleQr = (fileId: number) => {
    setQrOpen((open) => ({ ...open, [fileId]: !open[fileId] }));
    if (qr[fileId]) return;
    setQrErrors((map) => {
      const next = { ...map };
      delete next[fileId];
      return next;
    });
    getFileQr(postId, fileId)
      .then((data) => setQr((map) => ({ ...map, [fileId]: data })))
      .catch((err: unknown) => setQrErrors((map) => ({ ...map, [fileId]: errorText(err) })));
  };

  const loadMoreComments = () => {
    setCommentsLoading(true);
    setCommentsError(null);
    getComments(postId, comments.length, 20)
      .then((result) => {
        setComments((prev) => [...prev, ...(result.Items ?? [])]);
        setCommentTotal(result.Total ?? 0);
      })
      .catch((err: unknown) => setCommentsError(errorText(err)))
      .finally(() => setCommentsLoading(false));
  };

  return (
    <>
      <Link to="/" className="back">
        ← Back to home
      </Link>
      <article className="watch">
        <WatchPoster src={posterUrl(details)} />
        <div className="watch-info">
          <h1>{details.Title}</h1>
          {metaBits.length > 0 && (
            <p className="watch-meta">
              {metaBits.map((bit, index) => (
                <span key={index}>
                  {index > 0 ? ' · ' : ''}
                  {bit}
                </span>
              ))}
            </p>
          )}
          <p className="watch-stats">
            {details.LikesCount ?? 0} likes · {details.DownloadHitsCount ?? 0} downloads · {details.FavCount ?? 0} favorites ·{' '}
            {details.CommentsCount ?? 0} comments
          </p>
          {deletedName && <p className="watch-meta">Original upload: {deletedName}</p>}
          {description && <p className="watch-desc">{description}</p>}
          <section className="files">
            <h2>Files ({files.length})</h2>
            {files.length === 0 && <p className="status">No files listed for this post.</p>}
            {files.length > 0 && (
              <ul className="file-list">
                {files.map((file) => {
                  const open = !!qrOpen[file.FileId];
                  return (
                    <li key={file.FileId} className="file-row">
                      <div className="file-line">
                        <div className="file-info">
                          <span className="file-name">{file.FileName}</span>
                          <span className="file-meta">{formatBytes(file.FileSize)}</span>
                        </div>
                        <div className="file-actions">
                          {urls[file.FileId] ? (
                            <a className="download-btn" href={urls[file.FileId]}>
                              Download
                            </a>
                          ) : urlErrors[file.FileId] ? (
                            <button type="button" className="retry-btn" onClick={() => retry(file.FileId)}>
                              Try again
                            </button>
                          ) : (
                            <span className="status-inline">Getting link…</span>
                          )}
                          <button
                            type="button"
                            className="retry-btn"
                            aria-expanded={open}
                            onClick={() => toggleQr(file.FileId)}
                          >
                            {open ? 'Hide QR' : 'QR code'}
                          </button>
                        </div>
                      </div>
                      {open && (
                        <div className="qr-box">
                          {qr[file.FileId] ? (
                            <>
                              <img src={qr[file.FileId]} alt={`QR code for ${file.FileName}`} />
                              <span className="qr-hint">Scan to get this file link.</span>
                            </>
                          ) : qrErrors[file.FileId] ? (
                            <span className="status error">Could not get the QR code: {qrErrors[file.FileId]}</span>
                          ) : (
                            <span className="status-inline">Getting QR code…</span>
                          )}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
            {urlErrorList.length > 0 && (
              <p className="status error">Could not get a download link: {urlErrorList[0]}</p>
            )}
          </section>
        </div>
      </article>
      <section className="comments">
        <h2>Comments{commentTotal > 0 ? ` (${commentTotal})` : ''}</h2>
        {commentsLoading && comments.length === 0 && <p className="status">Loading comments…</p>}
        {commentsError && <p className="status error">Could not load comments: {commentsError}</p>}
        {!commentsLoading && !commentsError && comments.length === 0 && (
          <p className="status">No comments on this post.</p>
        )}
        {comments.length > 0 && (
          <ul className="comment-list">
            {comments.map((comment) => (
              <li key={comment.CommentId} className="comment">
                <div className="comment-head">
                  {comment.UserId ? (
                    <Link to={`/user/${comment.UserId}`} className="comment-author">
                      {comment.Username ?? 'User'}
                    </Link>
                  ) : (
                    <span className="comment-author">{comment.Username ?? 'User'}</span>
                  )}
                  <span className="comment-date">{formatDate(comment.CommentDate)}</span>
                </div>
                <p className="comment-text">{plainText(comment.Comment)}</p>
              </li>
            ))}
          </ul>
        )}
        {comments.length < commentTotal && (
          <button type="button" className="retry-btn" onClick={loadMoreComments} disabled={commentsLoading}>
            {commentsLoading ? 'Loading…' : 'Load more comments'}
          </button>
        )}
      </section>
    </>
  );
}

function NotFound() {
  return (
    <>
      <h1>Page not found</h1>
      <p className="status">This address does not exist in the app.</p>
      <Link to="/" className="back">
        ← Back to home
      </Link>
    </>
  );
}

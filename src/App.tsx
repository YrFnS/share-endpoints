import { useEffect, useState } from 'react';
import {
  errorText,
  getBestOfYear,
  getDownloadUrl,
  getPopular,
  getPost,
  getPostDetails,
  getTrending,
  sleep,
} from './api';
import { categoryPath, formatBytes, formatDate, plainText, posterUrl } from './format';
import { Link, usePath } from './router';
import type { ListResult, Post, PostListItem } from './types';

export default function App() {
  const path = usePath();
  const watch = /^\/watch\/(\d+)\/?$/.exec(path);

  let content;
  if (watch) content = <WatchPage postId={Number(watch[1])} />;
  else if (path === '/' || path === '/index.html') content = <HomePage />;
  else content = <NotFound />;

  return (
    <>
      <header className="topbar">
        <Link to="/" className="brand">
          Shabakaty Share
        </Link>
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
      {!loading && !error && items.length > 0 && (
        <ul className="grid">
          {items.map((item) => (
            <PostCard key={item.PostId} item={item} />
          ))}
        </ul>
      )}
    </>
  );
}

function PostCard({ item }: { item: PostListItem }) {
  const [broken, setBroken] = useState(false);
  const category = categoryPath(item.Category);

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
            {formatBytes(item.TotalPostSize)} · {item.LikesCount} likes · {item.DownloadHitsCount} downloads
          </span>
        </div>
      </Link>
    </li>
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
  const meta = [
    category,
    details.Username ? `by ${details.Username}` : '',
    formatDate(details.UploadDateTime),
  ]
    .filter(Boolean)
    .join(' · ');
  const urlErrorList = Object.values(urlErrors);

  const retry = (fileId: number) => {
    setUrlErrors((map) => {
      const next = { ...map };
      delete next[fileId];
      return next;
    });
    setTryKey((key) => key + 1);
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
          {meta && <p className="watch-meta">{meta}</p>}
          <p className="watch-stats">
            {details.LikesCount} likes · {details.DownloadHitsCount} downloads · {details.FavCount} favorites ·{' '}
            {details.CommentsCount} comments
          </p>
          {description && <p className="watch-desc">{description}</p>}
          <section className="files">
            <h2>Files ({files.length})</h2>
            {files.length === 0 && <p className="status">No files listed for this post.</p>}
            {files.length > 0 && (
              <ul className="file-list">
                {files.map((file) => (
                  <li key={file.FileId} className="file-row">
                    <div className="file-info">
                      <span className="file-name">{file.FileName}</span>
                      <span className="file-meta">{formatBytes(file.FileSize)}</span>
                    </div>
                    <div className="file-action">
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
                    </div>
                  </li>
                ))}
              </ul>
            )}
            {urlErrorList.length > 0 && (
              <p className="status error">Could not get a download link: {urlErrorList[0]}</p>
            )}
          </section>
        </div>
      </article>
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

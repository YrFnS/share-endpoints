import type { ListResult, Post, PostListItem } from './types';

// Set VITE_API_BASE to point the app at another API host.
const API_BASE = ((import.meta.env.VITE_API_BASE as string | undefined) ?? 'https://shapi.shabakaty.cc/').replace(/\/?$/, '/');

export const API_URL = API_BASE;

export const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function errorText(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong.';
}

function messageFrom(status: number, body: string): string {
  const text = body.trim();
  if (text) {
    try {
      const data = JSON.parse(text) as { Message?: string };
      if (data.Message) return data.Message;
    } catch {
      // The body is plain text; use it as is.
    }
    return text.slice(0, 200);
  }
  return `Request failed (${status}).`;
}

async function request(path: string): Promise<Response> {
  try {
    return await fetch(API_BASE + path);
  } catch {
    throw new Error('Cannot reach the API. Check your connection and try again.');
  }
}

async function getJson<T>(path: string): Promise<T> {
  const res = await request(path);
  const text = await res.text();
  if (!res.ok) throw new Error(messageFrom(res.status, text));
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error('The API returned an unexpected answer.');
  }
}

export function getTrending(limit = 30): Promise<ListResult> {
  return getJson<ListResult>(`posts/trending?offset=0&limit=${limit}`);
}

export function getPopular(limit = 30): Promise<ListResult> {
  return getJson<ListResult>(`popularposts?offset=0&limit=${limit}`);
}

export function getBestOfYear(): Promise<ListResult> {
  return getJson<ListResult>('posts/BestOf?BestOfParamsDto=year');
}

export function getPost(postId: number): Promise<Post> {
  return getJson<Post>(`posts/${postId}`);
}

export function getPostDetails(postId: number): Promise<PostListItem> {
  return getJson<PostListItem>(`posts/${postId}/details`);
}

// The URL route answers 409 when two calls come too close together, so retry with a short wait.
export async function getDownloadUrl(postId: number, fileId: number): Promise<string> {
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await request(`posts/${postId}/files/${fileId}/url`);
    const text = await res.text();
    if (res.ok) {
      try {
        const data = JSON.parse(text) as { url?: string };
        if (data.url) return data.url;
      } catch {
        // Fall through to the error below.
      }
      throw new Error('The API returned no download link.');
    }
    if (res.status === 409) {
      await sleep(150);
      continue;
    }
    throw new Error(messageFrom(res.status, text));
  }
  throw new Error('The API is busy. Try again in a moment.');
}

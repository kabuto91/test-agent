import { useJuejinStore } from "@/stores/juejin-store";

export class JuejinAuthError extends Error {
  userId: string;
  constructor(msg: string, userId: string) {
    super(msg);
    this.name = "JuejinAuthError";
    this.userId = userId;
  }
}

async function handleResponse(res: Response, userId: string) {
  const data = await res.json();

  if (data.err_no === 412 || data.err_no === 401 || data.err_no === 403) {
    useJuejinStore.getState().markExpired(userId);
    throw new JuejinAuthError(data.err_msg ?? "Cookie 已过期", userId);
  }

  if (!res.ok || data.err_no !== 0) {
    throw new Error(data.err_msg ?? "请求失败");
  }

  return data;
}

export async function juejinApi<T>(
  path: string,
  options?: {
    method?: string;
    body?: unknown;
  },
): Promise<T> {
  const cookie = useJuejinStore.getState().getActiveCookie();
  const userId = useJuejinStore.getState().activeUserId;

  if (!cookie || !userId) {
    throw new Error("请先登录掘金账号");
  }

  const qs = path.includes("?") ? "&aid=2608" : "?aid=2608";

  const res = await fetch(`/api/juejin/${path}${qs}`, {
    method: options?.method ?? "GET",
    headers: {
      "Content-Type": "application/json",
      "x-juejin-cookie": cookie,
    },
    ...(options?.body ? { body: JSON.stringify(options.body) } : {}),
  });

  return handleResponse(res, userId);
}

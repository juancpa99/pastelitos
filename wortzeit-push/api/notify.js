import { createHash } from "node:crypto";
import { get, put, list, del } from "@vercel/blob";
import push from "web-push";
import { valid, day, dispatch } from "../policy.js";
const origin = "https://juancpa99.github.io",
  prefix = "reminders/";
async function read(path) {
  const item = await get(path, { access: "private", useCache: false });
  if (!item) return {};
  return {
    record: await new Response(item.stream).json(),
    etag: item.blob.etag,
  };
}
function write(path, data, etag) {
  return put(path, JSON.stringify(data), {
    access: "private",
    addRandomSuffix: false,
    ...(etag
      ? { allowOverwrite: true, ifMatch: etag }
      : { allowOverwrite: false }),
  });
}
function send(sub, test = false) {
  return push.sendNotification(sub, test ? "test" : "daily", {
    TTL: 3600,
    timeout: 6000,
    vapidDetails: {
      subject: origin + "/pastelitos/wortzeit/",
      publicKey: process.env.VAPID_PUBLIC_KEY,
      privateKey: process.env.VAPID_PRIVATE_KEY,
    },
  });
}
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  if (req.method === "OPTIONS") return res.status(204).end();
  const today = day();
  try {
    if (req.method === "GET") {
      if (req.query.health === "1") {
        await list({ prefix, limit: 1 });
        return res
          .status(
            process.env.CRON_SECRET && process.env.VAPID_PRIVATE_KEY
              ? 200
              : 503,
          )
          .json({ key: process.env.VAPID_PUBLIC_KEY });
      }
      if (
        !process.env.CRON_SECRET ||
        req.headers.authorization !== "Bearer " + process.env.CRON_SECRET
      )
        return res.status(401).end();
      const { blobs } = await list({ prefix, limit: 100 });
      let failures = 0;
      for (const { pathname } of blobs) {
        try {
          const { record, etag } = await read(pathname);
          if (record)
            await dispatch(
              record,
              today,
              (data) => write(pathname, data, etag),
              (sub) => send(sub),
              () => del(pathname),
            );
        } catch {
          failures++;
        }
      }
      return res.status(failures ? 503 : 200).json({ failures });
    }
    if (
      req.method !== "POST" ||
      req.headers.origin !== origin ||
      !req.headers["content-type"]?.startsWith("application/json")
    )
      return res.status(403).end();
    const { sub, op, done } = req.body || {};
    if (
      !valid(sub) ||
      JSON.stringify(req.body).length > 3000 ||
      !["enable", "disable", "done", "test"].includes(op)
    )
      return res.status(400).end();
    const path =
      prefix +
      createHash("sha256")
        .update(sub.endpoint + sub.keys.auth)
        .digest("hex") +
      ".json";
    if (op === "disable") {
      await del(path);
      return res.status(204).end();
    }
    const { record, etag } = await read(path);
    if (!record && op !== "enable") return res.status(404).end();
    if (!record && (await list({ prefix, limit: 100 })).blobs.length >= 100)
      return res.status(429).end();
    const data = record || { sub };
    if (op === "test") {
      if (Date.now() - (data.test || 0) < 60000) return res.status(429).end();
      data.test = Date.now();
    }
    if (op === "done" || (op === "enable" && done === true)) data.done = today;
    await write(path, data, etag);
    if (op === "test") await send(data.sub, true);
    return res.status(204).end();
  } catch {
    return res.status(503).end();
  }
}

export const day = (date = new Date()) =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Madrid" }).format(date);
export function valid(sub) {
  try {
    const u = new URL(sub.endpoint);
    return (
      sub.endpoint.length < 2048 &&
      u.protocol === "https:" &&
      !u.port &&
      !u.username &&
      !u.password &&
      !u.hash &&
      u.pathname.length > 5 &&
      /^(?:([a-z0-9-]+\.)*push\.apple\.com|fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9-]+\.notify\.windows\.com)$/.test(
        u.hostname,
      ) &&
      /^[A-Za-z0-9_-]{87}$/.test(sub.keys.p256dh) &&
      /^[A-Za-z0-9_-]{22}$/.test(sub.keys.auth)
    );
  } catch {
    return false;
  }
}
export async function dispatch(record, today, claim, send, remove) {
  if (record.done === today || record.sent === today) return false;
  await claim({ ...record, sent: today });
  try {
    await send(record.sub);
    return true;
  } catch (e) {
    if ([404, 410].includes(e.statusCode)) await remove();
    else throw e;
    return false;
  }
}

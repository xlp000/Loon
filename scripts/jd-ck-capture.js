// 京东 CK 自动抓取 (Loon http-request 脚本)
// 抓取请求 Cookie 中的 pt_key / pt_pin, 存入持久化存储并通知
// 点击通知自动复制 CK 到剪贴板 (attach.clipboard)
const KEY = "JD_COOKIE";
const TS_KEY = "JD_COOKIE_NOTIFY_TS";

function parseCookie(str) {
  const out = {};
  (str || "").split(";").forEach(part => {
    const i = part.indexOf("=");
    if (i > 0) out[part.slice(0, i).trim()] = part.slice(i + 1).trim();
  });
  return out;
}

if (typeof $request !== "undefined" && $request.headers) {
  const headers = $request.headers;
  const cookieStr = headers["Cookie"] || headers["cookie"] || "";
  const c = parseCookie(cookieStr);
  if (c.pt_key && c.pt_pin) {
    const ck = `pt_key=${c.pt_key};pt_pin=${c.pt_pin};`;
    const old = $persistentStore.read(KEY);
    const changed = old !== ck;
    if (changed) $persistentStore.write(ck, KEY);
    const now = Date.now();
    const last = parseInt($persistentStore.read(TS_KEY) || "0", 10);
    if (changed || now - last > 60000) {
      $persistentStore.write(String(now), TS_KEY);
      $notification.post(
        changed ? "京东 CK 已更新" : "京东 CK 已抓取",
        `pt_pin=${decodeURIComponent(c.pt_pin)} 点击通知复制到剪贴板`,
        ck,
        { clipboard: ck }
      );
    }
    console.log("[JD-CK] " + (changed ? "updated" : "unchanged"));
  }
}
$done({});

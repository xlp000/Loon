// 京东 CK 自动抓取 (Loon http-request 脚本)
// 抓取请求 Cookie 中的 pt_key / pt_pin, 存入持久化存储并通知
const KEY = "JD_COOKIE";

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
    if (old !== ck) {
      $persistentStore.write(ck, KEY);
      $notification.post("京东 CK 已更新", `pt_pin=${decodeURIComponent(c.pt_pin)}`, ck);
      console.log("[JD-CK] updated: " + ck);
    } else {
      console.log("[JD-CK] unchanged");
    }
  }
}
$done({});

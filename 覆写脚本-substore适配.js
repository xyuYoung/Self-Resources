//sub-store适配
function main(config) {
  // @name 替换Sub-Store地址
  // ==============================
  //  替换 Sub-Store 地址
  // ==============================
  const fromUrl = "http://127.0.0.1:3001/xyuYoung/download";
  const toUrl = "http://127.0.0.1:3000/download";

  // 递归遍历整个配置并替换 URL
  function replaceUrls(obj) {
    if (typeof obj === "string") {
      return obj.replaceAll(fromUrl, toUrl);
    }

    if (Array.isArray(obj)) {
      return obj.map(item => replaceUrls(item));
    }

    if (obj !== null && typeof obj === "object") {
      for (const key in obj) {
        if (Object.prototype.hasOwnProperty.call(obj, key)) {
          obj[key] = replaceUrls(obj[key]);
        }
      }
      return obj;
    }

    return obj;
  }

  return replaceUrls(config);
}
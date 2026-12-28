/**
 * Bettbox / Mihomo 通用覆写脚本（定稿）
 * 手机 & 电脑端共用，纯 ES6 语法，无平台私有 API
 */
function main(config) {
  config = config || {};

  // ============ 基本配置（端口/模式/IPv6/日志/局域网开关交给客户端托管） ============
  config["redir-port"] = 9797;
  config["tproxy-port"] = 9898;
  config["unified-delay"] = true;
  config["tcp-concurrent"] = true;
  config["bind-address"] = "*";
  config["find-process-mode"] = "strict";

  // ============ Web 控制面板 ============
  config["external-controller"] = "0.0.0.0:9090";
  config["external-ui-url"] =
    "https://github.com/Zephyruso/zashboard/releases/latest/download/dist.zip";
  config["external-ui"] = "./dashboard";
  config["secret"] = "";

  // ============ 局域网与热点共享免密及路由优化 ============
  config["skip-auth-prefixes"] = [
    "10.0.0.0/8",
    "172.16.0.0/12",
    "192.168.0.0/16",
    "127.0.0.1/8",
    "100.64.0.0/10",
  ];

  // ============ 订阅源参数微调（保留客户端订阅源，不覆盖 URL/路径/前缀） ============
  if (
    config["proxy-providers"] &&
    typeof config["proxy-providers"] === "object" &&
    !Array.isArray(config["proxy-providers"])
  ) {
    Object.values(config["proxy-providers"]).forEach((provider) => {
      if (!provider || typeof provider !== "object") return;
      provider["proxy"] = "订阅更新";
      if (provider["header"] && typeof provider["header"] === "object") {
        for (const key of Object.keys(provider["header"])) {
          if (key.toLowerCase() === "user-agent") {
            delete provider["header"][key];
          }
        }
        if (Object.keys(provider["header"]).length === 0) {
          delete provider["header"];
        }
      }
      // 若需统一写入原配置的提示节点过滤正则，取消下面一行注释：
      // provider["exclude-filter"] = "(?i)官网|邀请|到期|更新|验证|剩余|频道|长期|推广|周期|我的";
    });
  }

  // ============ 策略组辅助模板 ============
  const makeUrlTest = (extra = {}) => ({
    type: "url-test",
    interval: 7200,
    lazy: true,
    timeout: 5000,
    url: "https://www.gstatic.com/generate_204",
    ...extra,
  });

  const makeLoadBalance = (extra = {}) => ({
    type: "load-balance",
    strategy: "consistent-hashing",
    interval: 1800,
    lazy: true,
    timeout: 5000,
    url: "https://www.gstatic.com/generate_204",
    ...extra,
  });

  // ============ 节点记忆 ============
  config["profile"] = {
    "store-selected": true,
    "store-fake-ip": true,
  };

  // ============ 时间校准 ============
  config["ntp"] = {
    enable: false,
    "write-to-system": true,
    server: "ntp.ntsc.ac.cn",
    port: 123,
    interval: 60,
  };

  // ============ hosts 模块（原配置已注释） ============
  // config["hosts"] = {
  //   "mtalk.google.com": "142.250.107.188",
  //   "alt1-mtalk.google.com": "74.125.200.188",
  //   "alt2-mtalk.google.com": "192.178.220.188",
  //   "alt3-mtalk.google.com": "74.125.131.188",
  //   "alt4-mtalk.google.com": "209.85.144.188",
  //   "alt5-mtalk.google.com": "74.125.126.188",
  //   "alt6-mtalk.google.com": "142.250.115.188",
  //   "alt7-mtalk.google.com": "192.178.131.188",
  //   "alt8-mtalk.google.com": "172.253.132.188",
  // };

  // ============ 嗅探模块 ============
  config["sniffer"] = {
    enable: true,
    "force-dns-mapping": true,
    "parse-pure-ip": true,
    "override-destination": false,
    sniff: {
      HTTP: {
        ports: [80, "8080-8880"],
        "override-destination": true,
      },
      TLS: {
        ports: [443, 5228, 8443],
      },
      QUIC: {
        ports: [443, 8443],
      },
    },
    "force-domain": ["+.v2ex.com"],
    "skip-domain": ["Mijia Cloud"],
  };

  // ============ 网卡模块 (TUN) ============
  config["tun"] = {
    "exclude-uid": [],
    "include-uid": [],
    enable: false,
    device: "Meta",
    stack: "mixed",
    "dns-hijack": ["any:53", "tcp://any:53"],
    "udp-timeout": 300,
    "auto-route": true,
    "strict-route": false,
    "auto-redirect": true,
    "auto-redirect-interface": true,
    "endpoint-independent-nat": true,
  };

  // ============ DNS 模块 ============
  config["dns"] = {
    enable: true,
    "use-hosts": true,
    ipv6: true,
    "cache-algorithm": "arc",
    "prefer-h3": true,
    listen: "0.0.0.0:1053",
    "enhanced-mode": "fake-ip",
    "fake-ip-range": "198.18.0.1/16",
    "fake-ip-range6": "fdfe:dcba:9876::1/64",
    "fake-ip-filter-mode": "rule",
    "fake-ip-filter": [
      "DOMAIN-SUFFIX,googleapis.cn,fake-ip",
      "DOMAIN-SUFFIX,rom.miui.com,real-ip",
      "DOMAIN-SUFFIX,miui.com,real-ip",
      "RULE-SET,CN_域,real-ip",
      "RULE-SET,Fake-IP-Filter,real-ip",
      "DOMAIN-KEYWORD,mtalk.google,real-ip",
    ],
    "default-nameserver": ["223.5.5.5", "1.12.12.12"],
    "direct-nameserver": [
      "https://dns.alidns.com/dns-query",
      "https://doh.pub/dns-query",
    ],
    "proxy-server-nameserver": [
      "https://dns.alidns.com/dns-query",
      "https://doh.pub/dns-query",
    ],
    "nameserver-policy": {
      "RULE-SET:No-ads-all_域": ["rcode://success"],
      "RULE-SET:CN_域": [
        "https://dns.alidns.com/dns-query",
        "https://doh.pub/dns-query",
      ],
    },
    nameserver: [
      "https://cloudflare-dns.com/dns-query",
      "https://dns.google/dns-query",
    ],
  };

  // ============ 特殊代理节点定义（保留原订阅节点，追加并去重） ============
  if (!Array.isArray(config["proxies"])) {
    config["proxies"] = [];
  }
  const extraProxies = [
    { name: "本地直连", type: "direct", udp: true },
    { name: "⛔ 拒绝连接", type: "reject" },
  ];
  for (const node of extraProxies) {
    if (!config["proxies"].some((p) => p && p.name === node.name)) {
      config["proxies"].push(node);
    }
  }

  // ============ 应用分流配置模板 ============
  const cnGroups = (name, icon) => ({
    name,
    icon,
    type: "select",
    proxies: [
      "本地直连",
      "总模式",
      "天诚",
      "CM",
      "三毛",
      // "延迟最低",
      "手动选择",
      "DanFeng",
      "DanFeng-Pure",
      "US",
      "HK",
      "SG",
      "JP",
      "TW",
      "⛔ 拒绝连接",
    ],
  });

  const appGroups = (name, icon) => ({
    name,
    icon,
    type: "select",
    proxies: [
      "总模式",
      "天诚",
      "CM",
      "三毛",
      // "延迟最低",
      "手动选择",
      "DanFeng",
      "DanFeng-Pure",
      "US",
      "HK",
      "SG",
      "JP",
      "TW",
      "本地直连",
      "⛔ 拒绝连接",
    ],
  });

  const followTelegram = (name, icon) => ({
    name,
    icon,
    type: "select",
    proxies: [
      "Telegram",
      "YT Music",
      "总模式",
      "天诚",
      "CM",
      "三毛",
      // "延迟最低",
      "手动选择",
      "DanFeng",
      "DanFeng-Pure",
      "US",
      "HK",
      "SG",
      "JP",
      "TW",
      "本地直连",
      "⛔ 拒绝连接",
    ],
  });

  // ============ 策略组 ============
  config["proxy-groups"] = [
    {
      name: "总模式",
      icon: "https://v4.gh-proxy.org/https://github.com/musiyun124/mihomo/raw/refs/heads/main/icon2/Main.png",
      type: "select",
      proxies: [
        "DanFeng",
        "DanFeng-Pure",
        "天诚",
        "CM",
        "三毛",
        // "延迟最低",
        "手动选择",
        "US",
        "HK",
        "SG",
        "JP",
        "TW",
        "本地直连",
      ],
    },
    {
      name: "DanFeng",
      icon: "https://v4.gh-proxy.org/https://raw.githubusercontent.com/xyuYoung/Self-Resources/refs/heads/main/Pictures/DanFeng.jpg",
      type: "select",
      "include-all": true,
      filter: "MB/s",
    },
    {
      name: "DanFeng-Pure",
      icon: "https://v4.gh-proxy.org/https://raw.githubusercontent.com/xyuYoung/Self-Resources/refs/heads/main/Pictures/DanFeng.jpg",
      type: "select",
      "include-all": true,
      filter: "MB/s",
    },
    makeUrlTest({
      name: "三毛",
      icon: "https://v4.gh-proxy.org/https://raw.githubusercontent.com/xyuYoung/Self-Resources/refs/heads/main/Pictures/三毛机场.png",
      "include-all": true,
      "exclude-filter": "CM|MB/s|TianCheng|^(本地直连|⛔ 拒绝连接)$",
      // 若需叠加原配置的日本 2x 节点筛选，取消下面一行注释：
      // filter: "^(?=.*(2x专线-日本|日本aws|(?=.*日本)(?=.*2倍率))).*$",
    }),
    appGroups(
      "Telegram",
      "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Telegram.png"
    ),
    makeUrlTest({
      name: "天诚",
      icon: "https://v4.gh-proxy.org/https://raw.githubusercontent.com/xyuYoung/Self-Resources/refs/heads/main/Pictures/天诚.jpg",
      "include-all": true,
      filter: "TianCheng",
      lazy: false,
    }),
    makeUrlTest({
      name: "CM",
      icon: "https://v4.gh-proxy.org/https://raw.githubusercontent.com/xyuYoung/Self-Resources/refs/heads/main/Pictures/CM.jpg",
      "include-all": true,
      filter: "CM",
      lazy: true,
    }),
    appGroups(
      "Google",
      "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Google_Search.png"
    ),
    followTelegram(
      "GitHub",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/xiao4350/mihomo/refs/heads/main/icon3/GitHub.png"
    ),
    followTelegram(
      "AI",
      "https://ghfast.top/https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/ChatGPT.png"
    ),
    appGroups(
      "YT Music",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/xyuYoung/Self-Resources/refs/heads/main/Pictures/YouTube-Music.svg"
    ),
    appGroups(
      "漏网之鱼",
      "https://cdn.jsdelivr.net/gh/GitMetaio/Surfing@main/app/icon/HBASE-copy.svg"
    ),
    followTelegram(
      "YouTube",
      "https://v4.gh-proxy.org/https://github.com/musiyun124/mihomo/raw/refs/heads/main/icon2/YouTube.png"
    ),
    {
      name: "手动选择",
      icon: "https://v4.gh-proxy.org/https://github.com/musiyun124/mihomo/raw/refs/heads/main/icon2/Select.png",
      type: "select",
      "include-all": true,
      "exclude-filter": "^(本地直连|⛔ 拒绝连接)$",
    },
    cnGroups(
      "订阅更新",
      "https://v4.gh-proxy.org/https://github.com/musiyun124/mihomo/raw/refs/heads/main/icon2/Update.png"
    ),
    followTelegram(
      "Roman屋",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/xyuYoung/Self-Resources/refs/heads/main/Pictures/Roman屋.png"
    ),
    followTelegram(
      "Twitter",
      "https://v4.gh-proxy.org/https://github.com/musiyun124/mihomo/raw/refs/heads/main/icon2/Twitter.png"
    ),
    followTelegram(
      "PikPak",
      "https://fastly.jsdelivr.net/gh/AIsouler/MyClash@main/Icons/svg/PikPak.svg"
    ),
    cnGroups(
      "哔哩哔哩",
      "https://v4.gh-proxy.org/https://github.com/musiyun124/mihomo/raw/refs/heads/main/icon2/BiliBili.png"
    ),
    appGroups(
      "Steam",
      "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Game.png"
    ),
    cnGroups(
      "Apple",
      "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Apple.png"
    ),
    cnGroups(
      "Microsoft",
      "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Microsoft.png"
    ),
    appGroups(
      "E-hentai",
      "https://v4.gh-proxy.org/https://github.com/musiyun124/mihomo/raw/refs/heads/main/icon2/E-hentai.png"
    ),
    followTelegram(
      "Pixiv",
      "https://v4.gh-proxy.org/https://github.com/musiyun124/mihomo/raw/refs/heads/main/icon2/Pixiv.png"
    ),
    followTelegram(
      "Emby",
      "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Emby.png"
    ),
    followTelegram(
      "Discord",
      "https://v4.gh-proxy.org/https://github.com/musiyun124/mihomo/raw/refs/heads/main/icon2/Discord.png"
    ),
    followTelegram(
      "Spotify",
      "https://v4.gh-proxy.org/https://github.com/musiyun124/mihomo/raw/refs/heads/main/icon2/Spotify.png"
    ),
    followTelegram(
      "TikTok",
      "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/TikTok_1.png"
    ),
    followTelegram(
      "Instagram",
      "https://v4.gh-proxy.org/https://github.com/musiyun124/mihomo/raw/refs/heads/main/icon2/Instagram.png"
    ),
    appGroups(
      "Netflix",
      "https://v4.gh-proxy.org/https://github.com/musiyun124/mihomo/raw/refs/heads/main/icon2/Netflix.png"
    ),
    cnGroups(
      "GoogleFCM",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/xiao4350/mihomo/refs/heads/main/icon3/GoogleFCM.png"
    ),
    appGroups(
      "Facebook",
      "https://v4.gh-proxy.org/https://github.com/musiyun124/mihomo/raw/refs/heads/main/icon2/Facebook.png"
    ),
    appGroups(
      "Crypto",
      "https://raw.githubusercontent.com/chaoscard/proxyrules/master/Bitcoin.png"
    ),
    appGroups(
      "PayPal",
      "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/PayPal.png"
    ),
    {
      name: "Tracker",
      icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Download.png",
      type: "select",
      proxies: ["⛔ 拒绝连接", "本地直连", "总模式", "手动选择"],
    },
    {
      name: "广告拦截",
      icon: "https://raw.githubusercontent.com/xiao4350/mihomo/main/icon3/AdBlock.png",
      type: "select",
      proxies: ["⛔ 拒绝连接", "PASS", "REJECT-DROP"],
    },
    {
      name: "WebRTC",
      icon: "https://v4.gh-proxy.org/https://raw.githubusercontent.com/xiao4350/mihomo/refs/heads/main/icon3/WebRTC.png",
      type: "select",
      proxies: ["⛔ 拒绝连接", "PASS", "REJECT-DROP"],
    },

    // -------- 自动策略组（原配置已注释） --------
    // makeUrlTest({
    //   name: "延迟最低",
    //   icon: "https://v4.gh-proxy.org/https://github.com/musiyun124/mihomo/raw/refs/heads/main/icon2/YCZD.png",
    //   "include-all": true,
    //   "exclude-filter": "^(本地直连|⛔ 拒绝连接)$",
    // }),

    // -------- 地区节点分组 --------
    makeLoadBalance({
      name: "SG",
      icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Singapore.png",
      filter: "^(?=.*(新加坡|坡|狮城|SG|Singapore)).*$",
      "include-all": true,
    }),
    {
      name: "US",
      icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/United_States.png",
      filter:
        "^(?=.*(美|波特兰|达拉斯|俄勒冈|凤凰城|费利蒙|硅谷|拉斯维加斯|洛杉矶|圣何塞|圣克拉拉|西雅图|芝加哥|America|US|United States)).*$",
      "include-all": true,
      type: "select",
    },
    {
      name: "HK",
      icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Hong_Kong.png",
      filter: "^(?=.*(港|HK|hk|Hong Kong|HongKong|hongkong)).*$",
      "include-all": true,
      type: "select",
    },
    makeLoadBalance({
      name: "JP",
      icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Japan.png",
      filter: "^(?=.*(日本|川日|东京|大阪|泉日|埼玉|沪日|深日|JP|Japan)).*$",
      "include-all": true,
    }),
    makeLoadBalance({
      name: "TW",
      icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Taiwan.png",
      filter: "^(?=.*(台|新北|彰化|TW|Taiwan)).*$",
      "include-all": true,
    }),
  ];

  // ============ 规则集辅助函数 ============
  const ipcidr = (path, url) => ({
    type: "http",
    behavior: "ipcidr",
    format: "mrs",
    interval: 86400,
    path,
    url,
  });

  const domain = (path, url) => ({
    type: "http",
    behavior: "domain",
    format: "mrs",
    interval: 86400,
    path,
    url,
  });

  // ============ 规则集配置 ============
  config["rule-providers"] = {
    china_ip: ipcidr(
      "./rules/china_ip.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/xyuYoung/cn_ip/main/china.mrs"
    ),
    china_ipv6: ipcidr(
      "./rules/china_ipv6.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/xyuYoung/cn_ip/main/china6.mrs"
    ),
    "WebRTC_端/域": domain(
      "./rules/WebRTC.mrs",
      "https://v4.gh-proxy.org/https://github.com/musiyun124/mihomo/raw/refs/heads/main/rules/WebRTC.mrs"
    ),
    "Fake-IP-Filter": domain(
      "./rules/Fake-IP-Filter.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/fakeip-filter.mrs"
    ),
    CN_IP: ipcidr(
      "./rules/CN_IP.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geoip/cn.mrs"
    ),
    "CN_域": domain(
      "./rules/CN_域.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/cn.mrs"
    ),
    "No-ads-all_域": domain(
      "./rules/No-ads-all.mrs",
      "https://gcore.jsdelivr.net/gh/217heidai/adblockfilters@main/rules/adblockmihomo.mrs"
    ),
    "XiaoHongShu_域": domain(
      "./rules/XiaoHongShu.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/xiaohongshu.mrs"
    ),
    "DouYin_域": domain(
      "./rules/DouYin.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/douyin.mrs"
    ),
    "BiliBili_域": domain(
      "./rules/BiliBili.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/bilibili.mrs"
    ),
    BiliBili_IP: ipcidr(
      "./rules/BiliBili_IP.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geoip/bilibili.mrs"
    ),
    "Steam_域": domain(
      "./rules/Steam.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/steam.mrs"
    ),
    "TikTok_域": domain(
      "./rules/TikTok.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/tiktok.mrs"
    ),
    "Spotify_域": domain(
      "./rules/Spotify.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/spotify.mrs"
    ),
    Spotify_IP: ipcidr(
      "./rules/Spotify_IP.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geoip/spotify.mrs"
    ),
    "Facebook_域": domain(
      "./rules/Facebook.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/facebook.mrs"
    ),
    Facebook_IP: ipcidr(
      "./rules/Facebook_IP.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geoip/facebook.mrs"
    ),
    "E-hentai_域": domain(
      "./rules/E-hentai.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/ehentai.mrs"
    ),
    "Pixiv_域": domain(
      "./rules/Pixiv.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/pixiv.mrs"
    ),
    "Telegram_域": domain(
      "./rules/Telegram.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/telegram.mrs"
    ),
    Telegram_IP: ipcidr(
      "./rules/Telegram_IP.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geoip/telegram.mrs"
    ),
    "YouTube_域": domain(
      "./rules/YouTube.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/youtube.mrs"
    ),
    YouTube_IP: ipcidr(
      "./rules/YouTube_IP.mrs",
      "https://v4.gh-proxy.org/https://github.com/peiyingyao/Rule-for-OCD/raw/refs/heads/master/rule/Clash/YouTube/YouTube_OCD_IP.mrs"
    ),
    "Google_域": domain(
      "./rules/Google.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/google.mrs"
    ),
    Google_IP: ipcidr(
      "./rules/Google_IP.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geoip/google.mrs"
    ),
    "Microsoft_域": domain(
      "./rules/Microsoft.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/microsoft.mrs"
    ),
    "Apple_域": domain(
      "./rules/Apple.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/apple.mrs"
    ),
    Apple_IP: ipcidr(
      "./rules/Apple_IP.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geoip/apple.mrs"
    ),
    "AI_域": domain(
      "./rules/AI.mrs",
      "https://v4.gh-proxy.org/https://github.com/DustinWin/ruleset_geodata/raw/refs/heads/mihomo-ruleset/ai.mrs"
    ),
    AI_IP: ipcidr(
      "./rules/AI_IP.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geoip/ai.mrs"
    ),
    "Instagram_域": domain(
      "./rules/Instagram.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/instagram.mrs"
    ),
    "Netflix_域": domain(
      "./rules/Netflix.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/netflix.mrs"
    ),
    Netflix_IP: ipcidr(
      "./rules/Netflix_IP.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geoip/netflix.mrs"
    ),
    "Emby_域": domain(
      "./rules/Emby.mrs",
      "https://v4.gh-proxy.org/https://github.com/musiyun124/mihomo/raw/refs/heads/main/rules/Emby.mrs"
    ),
    "Discord_域": domain(
      "./rules/Discord.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/discord.mrs"
    ),
    "GitHub_域": domain(
      "./rules/GitHub.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/github.mrs"
    ),
    "Twitter_域": domain(
      "./rules/Twitter.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/twitter.mrs"
    ),
    Twitter_IP: ipcidr(
      "./rules/Twitter_IP.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geoip/twitter.mrs"
    ),
    "Private_域": domain(
      "./rules/LAN.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/private.mrs"
    ),
    Private_IP: ipcidr(
      "./rules/Private_IP.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geoip/private.mrs"
    ),
    PublicTracker: domain(
      "./rules/category-public-tracker.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/category-public-tracker.mrs"
    ),
    "HTTPDNS-CN": domain(
      "./rules/category-httpdns-cn.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/category-httpdns-cn.mrs"
    ),
    Trackers: domain(
      "./rules/trackers_domain.mrs",
      "https://github.com/yhlh9982/clash-rules/releases/download/tracker-rules/trackers_domain.mrs"
    ),
    "Category-DoH": domain(
      "./rules/category-doh.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/category-doh.mrs"
    ),
    Xunlei: domain(
      "./rules/xunlei.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/xunlei.mrs"
    ),
    Crypto: domain(
      "./rules/category-cryptocurrency.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/category-cryptocurrency.mrs"
    ),
    PayPal: domain(
      "./rules/paypal.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/paypal.mrs"
    ),
    Bing: domain(
      "./rules/bing.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/bing.mrs"
    ),
    MSN: domain(
      "./rules/msn.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/msn.mrs"
    ),
    GameDownload: domain(
      "./rules/category-game-platforms-download.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/category-game-platforms-download.mrs"
    ),
    GamesGlobal: domain(
      "./rules/category-games-!cn.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/category-games-!cn.mrs"
    ),
    GamesCN: domain(
      "./rules/category-games-cn.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/category-games-cn.mrs"
    ),
    PlayStation: domain(
      "./rules/playstation.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/playstation.mrs"
    ),
    Epic: domain(
      "./rules/epicgames.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/epicgames.mrs"
    ),
    Origin: domain(
      "./rules/origin.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/origin.mrs"
    ),
    Blizzard: domain(
      "./rules/blizzard.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/blizzard.mrs"
    ),
    Nintendo: domain(
      "./rules/nintendo.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/nintendo.mrs"
    ),
    Ubisoft: domain(
      "./rules/ubisoft.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/ubisoft.mrs"
    ),
    GOG: domain(
      "./rules/gog.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/gog.mrs"
    ),
    Xbox: domain(
      "./rules/xbox.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/xbox.mrs"
    ),
    EA: domain(
      "./rules/ea.mrs",
      "https://v4.gh-proxy.org/https://raw.githubusercontent.com/appshubcc/bett-rules/refs/heads/meta/geo/geosite/ea.mrs"
    ),
  };

  // ============ 路由规则 ============
  config["rules"] = [
    // -------- 自定义规则优先 --------
    "PROCESS-NAME,sub_store_node,订阅更新",
    "DOMAIN-KEYWORD,v4.gh-proxy,本地直连",
    "DOMAIN-KEYWORD,v6.gh-proxy,本地直连",
    "DOMAIN,time.is,本地直连",
    "DOMAIN-SUFFIX,pool.ntp.org,本地直连",

    // Github 反代
    "DOMAIN,cdn.jsdelivr.net,本地直连",
    "DOMAIN-SUFFIX,gh-proxy.org,本地直连",
    "DOMAIN,fastly.jsdelivr.net,本地直连",
    "DOMAIN,gcore.jsdelivr.net,本地直连",
    "DOMAIN-SUFFIX,ghfast.top,本地直连",

    // FCM
    "DST-PORT,5228,GoogleFCM",
    "DST-PORT,5229,GoogleFCM",
    "DST-PORT,5230,GoogleFCM",
    "DOMAIN-KEYWORD,mtalk,GoogleFCM",

    // piliplus / pilinara / bilipai
    "PROCESS-NAME,com.example.piliplus,本地直连",
    "PROCESS-NAME,com.example.pilinara,本地直连",
    "PROCESS-NAME,com.android.purebilibili,本地直连",

    // Emby
    "DOMAIN-SUFFIX,tengotv.cc.cd,本地直连",

    // 其余直连
    "IP-CIDR,192.168.1.110/32,本地直连", // 局域网
    "DOMAIN-KEYWORD,haixianghui,本地直连", // 海享租
    "DOMAIN-SUFFIX,rausu.infini-cloud.net,Telegram", // infini网盘
    "DOMAIN-SUFFIX,log.snssdk.com,本地直连", // 番茄小说下载
    "DOMAIN-SUFFIX,mirrors.tuna.tsinghua.edu.cn,本地直连", // f-droid清华源
    "DOMAIN-SUFFIX,m.ac.qq.com,本地直连", // 腾讯动漫
    "PROCESS-NAME,com.xycz.simple_live,本地直连", // SimpleLive
    "PROCESS-NAME,com.yiji.weather,本地直连", // 一几天气
    "DOMAIN-SUFFIX,196104.xyz,本地直连", // BetterVia脚本仓库
    "DOMAIN-SUFFIX,ycoo.net,本地直连", // 源论坛-阅读书源
    "DOMAIN-SUFFIX,binmt.cc,本地直连", // MT论坛
    "PROCESS-NAME,com.tencent.androidqqmail,本地直连", // QQ邮箱
    "PROCESS-NAME,com.meizu.media.music,本地直连", // QQ音乐(魅族版)
    "PROCESS-NAME,com.duanju.duanju_xyu,本地直连", // 红果鉴

    // -------- 自定义域名规则 --------
    "DOMAIN-SUFFIX,lsposed.org,Google",
    "DOMAIN-SUFFIX,sponsor.ajay.app,Telegram", // YouTube SponsorBlock
    "DOMAIN-SUFFIX,bilimanga.net,HK", // 哔哩漫画
    "DOMAIN-SUFFIX,jmcomic-zzz.one,SG", // 禁漫天堂
    "DOMAIN-SUFFIX,roum22.xyz,Roman屋",
    "DOMAIN-SUFFIX,roum26.xyz,Roman屋",
    "DOMAIN-SUFFIX,roucdn13.xyz,Roman屋",
    "DOMAIN-SUFFIX,rmcdn12.xyz,Roman屋",
    "DOMAIN-SUFFIX,fun.hicore,Telegram", // FunBox
    "DOMAIN-SUFFIX,integrity.1nikolas.dev,Google", // IntegrityCheck
    "DOMAIN-SUFFIX,auroraoss.com,Telegram", // Aurora Store
    "DOMAIN-SUFFIX,69shuba.com,Telegram", // 六九书屋

    // -------- 自定义禁止联网规则 --------
    "PROCESS-NAME,com.tencent.wetype,⛔ 拒绝连接", // 微信输入法
    "PROCESS-NAME,com.heytap.headset,⛔ 拒绝连接", // 欢律(OPPO耳机)
    "PROCESS-NAME,com.maxmpz.audioplayer,⛔ 拒绝连接", // poweramp破解版
    "DOMAIN-SUFFIX,googleadservices.com,⛔ 拒绝连接", // 谷歌广告
    "DOMAIN-SUFFIX,api.ad.xiaomi.com,⛔ 拒绝连接", // 小米广告
    "DOMAIN-SUFFIX,tracking.miui.com,⛔ 拒绝连接", // 小米广告
    "DOMAIN-KEYWORD,dou-plus,⛔ 拒绝连接", // 抖+域名
    "DOMAIN-SUFFIX,firebaselogging-pa.googleapis.com,⛔ 拒绝连接", // Firebase
    "DOMAIN-SUFFIX,firebaselogging.googleapis.com,⛔ 拒绝连接", // Firebase
    "DOMAIN-SUFFIX,app.adjust.com,⛔ 拒绝连接", // adjust

    // -------- 功能性拦截规则 --------
    "RULE-SET,WebRTC_端/域,WebRTC",
    "RULE-SET,No-ads-all_域,广告拦截",
    "RULE-SET,Category-DoH,广告拦截",
    "RULE-SET,HTTPDNS-CN,广告拦截",

    // -------- 绕过 cnip --------
    "RULE-SET,china_ip,本地直连,no-resolve",
    "RULE-SET,china_ipv6,本地直连,no-resolve",

    // -------- 自定义包名规则 --------
    "PROCESS-NAME,com.google.android.apps.youtube.music,YT Music",
    "PROCESS-NAME,com.metrolist.music,YT Music", // 第三方yt music
    "PROCESS-NAME,com.yenaly.han1meviewer,HK",
    "PROCESS-NAME,com.butter.flai,Telegram", // FLAI
    "PROCESS-NAME,com.flai.flai,Telegram", // FLAI
    "PROCESS-NAME,com.looker.droidify,Telegram", // droidify
    "PROCESS-NAME,org.fdroid.fdroid,Telegram", // f-droid
    "PROCESS-NAME,app.mihon,三毛", // mihon
    "PROCESS-NAME,com.google.android.apps.photos,Telegram", // 谷歌相册
    "PROCESS-NAME,com.av.playground,SG", // avplay

    // -------- 独立/特定分流规则 --------
    // --- PikPak（原配置已注释旧版） ---
    // "DOMAIN,access.pikpakdrive.com,⛔ 拒绝连接",
    // "DOMAIN,access.mypikpak.com,⛔ 拒绝连接",
    // "DOMAIN,access.mypikpak.net,⛔ 拒绝连接",
    // "DOMAIN,access.pikpak.me,⛔ 拒绝连接",
    // "DOMAIN-KEYWORD,dl-a10b-,本地直连",
    // "DOMAIN-KEYWORD,dl-z01a-,本地直连",
    // "DOMAIN-REGEX,^dl-[A-Za-z0-9-]+\\.mypikpak\\.com$,本地直连",
    "DOMAIN,access.pikpakdrive.com,PikPak",
    "DOMAIN,access.mypikpak.com,PikPak",
    "DOMAIN,access.mypikpak.net,PikPak",
    "DOMAIN,access.pikpak.me,PikPak",
    "DOMAIN-KEYWORD,dl-a10b-,PikPak",
    "DOMAIN-KEYWORD,dl-z01a-,PikPak",
    "DOMAIN-REGEX,^dl-[A-Za-z0-9-]+\\.mypikpak\\.com$,PikPak",

    // --- BT/PT 下载分流 ---
    "DOMAIN-KEYWORD,ipv6tracker,Tracker",
    "DOMAIN-KEYWORD,bittorrent,Tracker",
    "DOMAIN-KEYWORD,torrent,Tracker",
    "DOMAIN-KEYWORD,tracker,Tracker",
    "RULE-SET,PublicTracker,Tracker",
    "RULE-SET,Trackers,Tracker",
    "RULE-SET,Xunlei,Tracker",

    // --- 游戏下载 CDN 及国区平台强制直连 ---
    "DOMAIN-KEYWORD,steamcontent,本地直连",
    "DOMAIN-KEYWORD,origin-a,本地直连",
    "RULE-SET,GameDownload,本地直连",
    "RULE-SET,Blizzard,本地直连",
    "RULE-SET,Ubisoft,本地直连",
    "RULE-SET,GamesCN,本地直连",

    // --- 国际游戏平台客户端登录及社区策略 ---
    "RULE-SET,PlayStation,Steam",
    "RULE-SET,Nintendo,Steam",
    "RULE-SET,Origin,Steam",
    "RULE-SET,Xbox,Steam",
    "RULE-SET,Epic,Steam",
    "RULE-SET,GOG,Steam",
    "RULE-SET,EA,Steam",
    "RULE-SET,GamesGlobal,Steam",

    // --- Copilot & 必应 ---
    "DOMAIN-SUFFIX,copilot.microsoft.com,AI",
    "DOMAIN-SUFFIX,api.microsoftapp.net,AI",
    "DOMAIN-SUFFIX,copilot.azure.com,AI",
    "DOMAIN-SUFFIX,openai.azure.com,AI",
    "DOMAIN,edgeservices.bing.com,AI",
    "DOMAIN,sydney.bing.com,AI",
    "DOMAIN,img.bing.com,AI",
    "RULE-SET,Bing,Microsoft",
    "RULE-SET,MSN,Microsoft",

    // --- 金融与虚拟货币 ---
    "RULE-SET,Crypto,Crypto",
    "RULE-SET,PayPal,PayPal",

    // -------- 本地网络规则 --------
    "RULE-SET,Private_域,本地直连",
    "RULE-SET,Private_IP,本地直连,no-resolve",

    // -------- 主配置原生应用分流规则 --------
    "PROCESS-NAME,com.ss.android.ugc.aweme,本地直连",
    "RULE-SET,DouYin_域,本地直连",

    "PROCESS-NAME,com.xingin.xhs,本地直连",
    "RULE-SET,XiaoHongShu_域,本地直连",

    "PROCESS-NAME,tv.danmaku.bili,哔哩哔哩",
    "RULE-SET,BiliBili_域,哔哩哔哩",
    "RULE-SET,BiliBili_IP,哔哩哔哩,no-resolve",

    "AND,((NETWORK,UDP),(DST-PORT,443)),⛔ 拒绝连接",
    "RULE-SET,Steam_域,Steam",
    "RULE-SET,GitHub_域,GitHub",
    "RULE-SET,Emby_域,Emby",

    "RULE-SET,E-hentai_域,E-hentai",
    "PROCESS-NAME,moe.tarsin.ehviewer,E-hentai",
    "PROCESS-NAME,top.jtmonster.jhentai,E-hentai",

    "PROCESS-NAME,com.perol.pixez,Pixiv",
    "RULE-SET,Pixiv_域,Pixiv",

    "RULE-SET,Discord_域,Discord",
    "RULE-SET,TikTok_域,TikTok",

    "RULE-SET,Twitter_域,Twitter",
    "RULE-SET,Twitter_IP,Twitter,no-resolve",

    "RULE-SET,AI_域,AI",
    "RULE-SET,AI_IP,AI,no-resolve",
    "PROCESS-NAME,com.anthropic.claude,AI",
    "PROCESS-NAME,com.openai.chatgpt,AI",
    "PROCESS-NAME,ai.x.grok,AI",
    "PROCESS-NAME,com.larus.wolf,AI",
    "PROCESS-NAME,com.facebook.aura,AI",

    "DOMAIN-KEYWORD,mtalk.google,GoogleFCM",

    "RULE-SET,YouTube_域,YouTube",
    "RULE-SET,YouTube_IP,YouTube,no-resolve",

    "RULE-SET,Google_域,Google",
    "RULE-SET,Google_IP,Google,no-resolve",

    "RULE-SET,Instagram_域,Instagram",

    "RULE-SET,Netflix_域,Netflix",
    "RULE-SET,Netflix_IP,Netflix,no-resolve",

    "RULE-SET,Spotify_域,Spotify",
    "RULE-SET,Spotify_IP,Spotify,no-resolve",
    "PROCESS-NAME,com.spotify.music,Spotify",

    "RULE-SET,Apple_域,Apple",
    "RULE-SET,Apple_IP,Apple,no-resolve",

    "RULE-SET,Microsoft_域,Microsoft",

    "RULE-SET,Telegram_域,Telegram",
    "RULE-SET,Telegram_IP,Telegram,no-resolve",

    "RULE-SET,Facebook_域,Facebook",
    "RULE-SET,Facebook_IP,Facebook,no-resolve",

    "DOMAIN,browserleaks.com,漏网之鱼",

    // -------- 中国大陆全局兜底 --------
    "RULE-SET,CN_域,本地直连",
    "RULE-SET,CN_IP,本地直连,no-resolve",

    // 末端兜底规则
    "MATCH,漏网之鱼",
  ];

  return config;
}

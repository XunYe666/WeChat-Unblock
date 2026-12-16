// 简单版微信拦截跳转：提取原链接并跳转
(function () {
  var body = ($response && $response.body) || "";
  var url = "";
  // 1) cgiData 里的 url / target_url
  var m = body.match(/var cgiData = ([\s\S]*?);\s*<\/script>/);
  if (m) {
    try {
      var data = JSON.parse(m[1].replace(/\\/g, ""));
      url = data.url || data.target_url || data.targetUrl || data.redirect_url || "";
    } catch (e) {}
  }
  // 2) 页面里找 http 链接（排除 weixin110/security.wechat）
  if (!url) {
    var links = body.match(/https?:\/\/[^\s"'<>\\]+/g) || [];
    for (var i = 0; i < links.length; i++) {
      var l = links[i].replace(/&amp;/g, "&");
      if (!/weixin110\.qq\.com|security\.wechat\.com|mmbiz\.qpic\.cn|res\.wx\.qq\.com/.test(l)) { url = l; break; }
    }
  }
  // 3) 请求 URL 参数里的 url=
  if (!url && $request && $request.url) {
    var q = $request.url.match(/[?&]url=([^&]+)/);
    if (q) { try { url = decodeURIComponent(q[1]); } catch (e) { url = q[1]; } }
  }
  if (!url) { $notification.post("微信拦截跳转", "没提取到原链接", ($request&&$request.url)||""); $done({}); return; }
  var html = '<!doctype html><html><head><meta charset="utf-8">' +
    '<meta http-equiv="refresh" content="0;url=' + url + '">' +
    '<script>location.replace(' + JSON.stringify(url) + ')</script></head>' +
    '<body><a href="' + url + '">正在打开原网页，点这里</a></body></html>';
  $done({ response: { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" }, body: html } });
})();

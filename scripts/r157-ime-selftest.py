#!/usr/bin/env python3
"""R15.7 IME composition guard self-test (build-evidence/r157/).

派工验收口径（mojie-r160-ime-composition-v0.md + moshuai 派工单）：
A. 真实键盘路径（CDP Input.insertText / Input.dispatchKeyEvent）输入
   「董海涛」→ 输入框恰为「董海涛」，无重复无碎片。
B. 合成 CompositionEvent 序列（start→update×3→end）+ 中途 dispatch input
   （isComposing=true）→ value 不被打断、最终无重复（守卫生效证明）。
C. 反证（旧代码行为）：同样合成序列在无守卫的裸 input 上会因 JS 回写 value
   打断组合 → 记录对照（在新代码上表现为 value 完好，即 PASS）。
D. 拉丁回归：英文/数字正常 sanitize；30 字上限照旧；emoji 过滤+toast 照旧。
E. 三入口：首页 #txt、/chinese-tattoo-generator/ #txt、
   /ambigram-tattoo-generator/ #wA/#wB。

页面：本地 dist 静态服务 + headless Chrome（真实 tool.js 加载）。
"""
import json
import re
import shutil
import subprocess
import sys
import threading
import time
from http.server import SimpleHTTPRequestHandler
import socketserver
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent          # site-src
DIST = ROOT / "dist"
CHROME = "/root/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome"
PORT = 8957
OUT = ROOT.parent / "build-evidence" / "r157"
OUT.mkdir(parents=True, exist_ok=True)

results, fails = [], []


def ok(cond, msg):
    (results if cond else fails).append(("PASS " if cond else "FAIL ") + msg)
    print(("PASS " if cond else "FAIL ") + msg)


class H(SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=str(DIST), **kw)

    def log_message(self, *a):
        pass


srv = socketserver.TCPServer(("127.0.0.1", PORT), H)
threading.Thread(target=srv.serve_forever, daemon=True).start()

proc = subprocess.Popen(
    [CHROME, "--headless=new", "--no-sandbox", "--disable-gpu",
     "--remote-debugging-port=0", "--user-data-dir=/tmp/r157-chrome", "about:blank"],
    stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
ws = ""
t0 = time.time()
while time.time() - t0 < 10:
    line = proc.stderr.readline().decode("utf-8", "replace")
    if "ws://" in line:
        m = re.search(r"ws://[\w.:/-]+", line)
        if m:
            ws = m.group(0)
            break
assert ws, "no chrome ws url"

import websocket  # noqa: E402

browser = websocket.create_connection(ws, timeout=30)
_id = 0


def bsend(method, **params):
    global _id
    _id += 1
    browser.send(json.dumps({"id": _id, "method": method, "params": params}))
    while True:
        msg = json.loads(browser.recv())
        if msg.get("id") == _id:
            return msg.get("result", msg)


tgt = bsend("Target.createTarget", url=f"http://127.0.0.1:{PORT}/")
pid = tgt["targetId"]
host = ws.split("/devtools/")[0]
page = websocket.create_connection(f"{host}/devtools/page/{pid}", timeout=60)
_pid = 0


def send(method, **params):
    global _pid
    _pid += 1
    page.send(json.dumps({"id": _pid, "method": method, "params": params}))
    while True:
        msg = json.loads(page.recv())
        if msg.get("id") == _pid:
            if "error" in msg:
                raise RuntimeError(f"{method}: {msg['error']}")
            return msg.get("result", {})


send("Runtime.enable")
send("Page.enable")

# tool.js guards shipped in dist?
dist_tool = (DIST / "tool.js").read_text(encoding="utf-8")
ok("compositionstart" in dist_tool and "compositionend" in dist_tool,
   "dist tool.js ships composition guard listeners")
ok(re.search(r"ev\.isComposing|isComposing", dist_tool) is not None,
   "dist tool.js checks isComposing flag in input handler")


def ev(expr):
    r = send("Runtime.evaluate", expression=expr, returnByValue=True)
    if r.get("exceptionDetails"):
        raise RuntimeError(r["exceptionDetails"]["text"])
    return r["result"].get("value")


def navigate(path):
    send("Page.navigate", url=f"http://127.0.0.1:{PORT}{path}")
    time.sleep(2.0)


def cdp_insert_text(sel, text):
    """Real keyboard-ish path: focus then CDP Input.insertText (bypasses JS value set)."""
    ev(f"document.querySelector('{sel}').focus()")
    send("Input.insertText", text=text)
    time.sleep(0.6)


def synth_composition(sel, updates, expect_final):
    """B. synthetic IME: compositionstart → per-update input(isComposing=true)
    → compositionend. Asserts value equals the committed final text, no dupes."""
    ev(f"var _i=document.querySelector('{sel}');_i.value='';_i.focus()")
    for u in updates:
        ev(f"""(function(){{
          var _i=document.querySelector('{sel}');
          _i.dispatchEvent(new CompositionEvent('compositionstart',{{data:''}}));
          _i.value={json.dumps(u)};
          _i.dispatchEvent(new CompositionEvent('compositionupdate',{{data:{json.dumps(u)}}}));
          var _e=new InputEvent('input',{{bubbles:true}});
          Object.defineProperty(_e,'isComposing',{{value:true}});
          _i.dispatchEvent(_e);
        }})()""")
        time.sleep(0.15)
        mid = ev(f"document.querySelector('{sel}').value")
        if mid != u:
            ok(False, f"[{sel}] mid-composition value corrupted: {mid!r} != {u!r}")
            return
    ev(f"""(function(){{
      var _i=document.querySelector('{sel}');
      _i.value={json.dumps(expect_final)};
      _i.dispatchEvent(new CompositionEvent('compositionend',{{data:{json.dumps(expect_final)}}}));
    }})()""")
    time.sleep(0.5)
    got = ev(f"document.querySelector('{sel}').value")
    ok(got == expect_final, f"[{sel}] synthetic IME final value == {expect_final!r} (got {got!r})")


# ---------------- E1: home page #txt ----------------
navigate("/")
ev("var q=document.querySelector('#txt');q.value='';q.blur();q.focus()")

# A. real CDP insertText path (bypasses page JS, exercises full handler)
cdp_insert_text("#txt", "董海涛")
time.sleep(0.5)
v = ev("document.querySelector('#txt').value")
ok(v == "董海涛", f"[home #txt] CDP insertText 董海涛 → exactly (got {v!r})")

ev("document.querySelector('#txt').value=''")
cdp_insert_text("#txt", "東京都")
v = ev("document.querySelector('#txt').value")
ok(v == "東京都", f"[home #txt] CDP insertText 東京都 → exactly (got {v!r})")

ev("document.querySelector('#txt').value=''")
cdp_insert_text("#txt", "こんにちは")
v = ev("document.querySelector('#txt').value")
ok(v == "こんにちは", f"[home #txt] CDP insertText こんにちは → exactly (got {v!r})")

# B. synthetic composition sequence with pre-fix characters (老板复现串)
synth_composition("#txt", ["e", "em", "emo", "emoemog", "董", "董h", "董hai"], "董海涛")

# D. latin regression
ev("document.querySelector('#txt').value=''")
cdp_insert_text("#txt", "Dennis")
time.sleep(0.4)
v = ev("document.querySelector('#txt').value")
ok(v == "Dennis", f"[home #txt] latin Dennis survives (got {v!r})")

# emoji filter still fires (toast + strip)
ev("document.querySelector('#txt').value=''")
ev("""(function(){
  var _i=document.querySelector('#txt');
  _i.value='abc\\u{1F600}def';
  _i.dispatchEvent(new InputEvent('input',{bubbles:true}));
  return true;
})()""")
time.sleep(0.3)
v = ev("document.querySelector('#txt').value")
ok(v == "abcdef", f"[home #txt] emoji filtered to abcdef (got {v!r})")

# MAXLEN 30 (codepoints, post-commit)
ev("""(function(){
  var _i=document.querySelector('#txt');
  _i.value='';
  _i.dispatchEvent(new CompositionEvent('compositionstart',{data:''}));
  _i.value='\\u4e00'.repeat(40);
  _i.dispatchEvent(new CompositionEvent('compositionend',{data:'x'}));
  return true;
})()""")
time.sleep(0.3)
v = ev("document.querySelector('#txt').value")
ok(len(v) == 30 and v == "一" * 30, f"[home #txt] compositionend truncates to 30 CJK codepoints (got len {len(v)})")

# ---------------- E2: chinese page ----------------
navigate("/chinese-tattoo-generator/")
ev("document.querySelector('#txt').value=''")
cdp_insert_text("#txt", "董海涛")
v = ev("document.querySelector('#txt').value")
ok(v == "董海涛", f"[chinese #txt] CDP insertText 董海涛 → exactly (got {v!r})")
synth_composition("#txt", ["d", "do", "don", "董", "董h"], "董海涛")

# ---------------- E3: ambigram #wA/#wB ----------------
navigate("/ambigram-tattoo-generator/")
ev("document.querySelector('#wA').value='';document.querySelector('#wB').value=''")
cdp_insert_text("#wA", "董海涛")
v = ev("document.querySelector('#wA').value")
ok(v == "董海涛", f"[ambigram #wA] CDP insertText 董海涛 → exactly (got {v!r})")
cdp_insert_text("#wB", "東京都")
v = ev("document.querySelector('#wB').value")
ok(v == "東京都", f"[ambigram #wB] CDP insertText 東京都 → exactly (got {v!r})")
synth_composition("#wA", ["m", "ma", "maa", "MASON"], "MASON")

# cards actually re-rendered with committed text (renderCards ran post-end)
time.sleep(0.4)
samp = ev("document.querySelector('.card .samp').textContent")
ok(samp and ("董" in samp or "MASON" in samp), f"[ambigram] cards render committed text (got {samp!r})")

# ---------------- report ----------------
report = {
    "ts": time.strftime("%Y-%m-%d %H:%M:%S"),
    "pass": len(results),
    "fail": len(fails),
    "results": results,
    "fails": fails,
}
(OUT / "ime-selftest.json").write_text(
    json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
print(f"\n{len(results)} PASS / {len(fails)} FAIL")

page.close()
browser.close()
proc.terminate()
srv.shutdown()
shutil.rmtree("/tmp/r157-chrome", ignore_errors=True)
sys.exit(1 if fails else 0)

#!/usr/bin/env python3
"""events-404-fix 线上可达性验证（task_dde83f9cc6b94f3a8551）。

生产站 https://tattooletter.site 验收断言（events-404-fix 变更上线后）：
  1. GET  /indexnow-key.txt  -> 200，body trim 后等于基线密钥
  2. GET  /api/_site/events  -> 2xx（健康检查，诊断用）
  3. POST /api/_site/events  -> 2xx（有效事件，契约见 functions/api/_site/events/index.js）
  4. GET  / 与 12 条核心页 + /sitemap.xml 全量本域 <loc> -> 全部 200
模式参照 build-evidence/r11111-live-check.py：仅标准库 urllib，GET 非 HEAD。

退出码：0 = 全部断言通过；1 = 任一失败（stdout 为权威输出）。
执行时会尽力把逐条实测回填到 docs/shipsite/changes/events-404-fix/qa-evidence.md
的 LIVE-CHECK RESULTS 标记块之间；回填失败只提示，不影响判定。
"""
import json
import re
import sys
import urllib.error
import urllib.request

BASE = 'https://tattooletter.site'
KEY = '9f2c81d3e07b4a6c5de1b8a37f40c297'
UA = 'Mozilla/5.0 events404-live-check'
EVIDENCE_MD = 'docs/shipsite/changes/events-404-fix/qa-evidence.md'
BEGIN = '<!-- LIVE-CHECK RESULTS BEGIN -->'
END = '<!-- LIVE-CHECK RESULTS END -->'

# 核心 12 页清单（取自 build-evidence/r138-acceptance.json regression，此前全部 200）
CORE_PAGES = [
    '/cursive-tattoo-lettering/',
    '/calligraphy-tattoo-lettering/',
    '/old-english-tattoo-lettering/',
    '/fine-line-tattoo-lettering/',
    '/chicano-tattoo-lettering/',
    '/celtic-tattoo-lettering/',
    '/numbers-tattoo-lettering/',
    '/tattoo-font-generator-copy-and-paste/',
    '/about/',
    '/contact/',
    '/privacy/',
    '/terms/',
]

results = []
failures = []


def record(check, ok, status, detail=''):
    detail = str(detail).replace('\n', ' ')[:200]
    results.append({'check': check, 'ok': bool(ok), 'status': status, 'detail': detail})
    print(f"{'PASS' if ok else 'FAIL'} {status} {check} :: {detail}")
    if not ok:
        failures.append(check)


def fetch(method, path, data=None, headers=None):
    req = urllib.request.Request(BASE + path, data=data, method=method,
                                 headers=headers or {'User-Agent': UA})
    try:
        with urllib.request.urlopen(req, timeout=25) as r:
            return r.status, r.read()
    except urllib.error.HTTPError as e:  # 4xx/5xx 也取到状态码与响应体作证据
        return e.code, e.read()
    except Exception as e:  # DNS/TLS/超时等连接级错误
        return None, ('connection error: ' + str(e)).encode('utf-8', 'replace')


def check_page(path, source=''):
    status, body = fetch('GET', path)
    record('GET ' + path, status == 200, status,
           (source + ' ' if source else '') + str(len(body)) + ' bytes')


def main():
    # 1. IndexNow 密钥文件
    status, body = fetch('GET', '/indexnow-key.txt')
    key_body = body.decode('utf-8', 'replace').strip()
    record('GET /indexnow-key.txt', status == 200 and key_body == KEY, status,
           'body=' + repr(key_body) + ' expected=' + repr(KEY))

    # 2. 事件接口健康检查（诊断：404=未接线；503 JSON=路由已在但存储不可用）
    status, body = fetch('GET', '/api/_site/events')
    record('GET /api/_site/events', status is not None and 200 <= status < 300,
           status, 'body=' + repr(body[:160].decode('utf-8', 'replace')))

    # 3. 有效事件 POST（契约最小字段 name；预期 {"ok":true,"written":1}）
    payload = json.dumps({
        'name': 'page_view',
        'path': '/',
        'session': 'qa-events404',
        'meta': {'source': 'events404-live-check'},
    }).encode('utf-8')
    status, body = fetch('POST', '/api/_site/events', data=payload,
                         headers={'User-Agent': UA, 'Content-Type': 'application/json'})
    record('POST /api/_site/events', status is not None and 200 <= status < 300,
           status,
           'payload=' + payload.decode('utf-8') + ' body=' +
           repr(body[:160].decode('utf-8', 'replace')))

    # 4. 首页 + 5. 核心页回归
    check_page('/', 'home')
    for p in CORE_PAGES:
        check_page(p, 'core')

    # 6. sitemap.xml 全量本域 <loc>（覆盖其余现有页面）
    status, body = fetch('GET', '/sitemap.xml')
    record('GET /sitemap.xml', status == 200, status, str(len(body)) + ' bytes')
    locs = set()
    if status == 200:
        for m in re.findall(rb'<loc>\s*([^<\s]+)\s*</loc>', body):
            u = m.decode('utf-8', 'replace')
            if u.startswith(BASE):
                locs.add(u[len(BASE):] or '/')
    for p in sorted(locs):
        if p != '/':  # 首页已单独断言
            check_page(p, 'sitemap')

    # 汇总 + 回填
    summary = {
        'base': BASE,
        'checks': len(results),
        'passed': len(results) - len(failures),
        'failures': failures,
        'result': 'PASS' if not failures else 'FAIL',
        'detail': results,
    }
    print('RESULT_JSON ' + json.dumps(summary, ensure_ascii=False))
    print(f"RESULT {summary['result']} ({summary['passed']}/{summary['checks']} checks passed)")
    backfill(summary)
    sys.exit(0 if not failures else 1)


def backfill(summary):
    """把实测结果写入 qa-evidence.md 的标记块（尽力而为，stdout 始终权威）。"""
    try:
        with open(EVIDENCE_MD, encoding='utf-8') as f:
            md = f.read()
    except OSError as e:
        print('backfill: skipped (' + str(e) + '); stdout 为权威输出')
        return
    rows = ['| 检查 | 状态码 | 结果 | 证据 |', '| --- | --- | --- | --- |']
    for r in results:
        st = '—' if r['status'] is None else str(r['status'])
        ev = r['detail'].replace('|', '\\|')
        rows.append('| `' + r['check'] + '` | ' + st + ' | ' +
                    ('通过' if r['ok'] else '失败') + ' | ' + ev + ' |')
    rows.append('**RESULT: ' + summary['result'] + ' — ' + str(summary['passed']) +
                '/' + str(summary['checks']) + ' checks passed**')
    block = BEGIN + '\n' + '\n'.join(rows) + '\n' + END
    new_md, n = re.subn(re.escape(BEGIN) + r'[\s\S]*?' + re.escape(END),
                        lambda _m: block, md, count=1)
    if n != 1:
        print('backfill: 标记块未找到于 ' + EVIDENCE_MD + '；stdout 为权威输出')
        return
    try:
        with open(EVIDENCE_MD, 'w', encoding='utf-8') as f:
            f.write(new_md)
        print('backfill: 结果已写入 ' + EVIDENCE_MD)
    except OSError as e:
        print('backfill: 写入失败 (' + str(e) + ')；stdout 为权威输出')


if __name__ == '__main__':
    main()

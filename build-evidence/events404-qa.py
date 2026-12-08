#!/usr/bin/env python3
"""events-404-fix QA 验证（task_9c4479f57c1942bc9fb2，变更 chg_828c5039152149b69cd2）。

对修复后的代码做确定性验证；默认目标为本地 wrangler dev（http://127.0.0.1:8787），
可用第一个命令行参数或环境变量 EVENTS_QA_BASE 切到 workers.dev 预览域。
仅标准库 urllib（GET 非 HEAD），模式参照 build-evidence/events404-live-check.py。

断言（编号与输出一致）：
  1. GET  /indexnow-key.txt           -> 200 且 body trim = 基线密钥（回归项）
  2. GET  /                           -> 200（首页回归项）
  3. GET  /api/_site/events           -> 2xx 健康 JSON（修复前此处为 404 {"error":"not_found"}；
                                         实测仍 404 not_found 即接线未生效，FAIL）
  4. POST /api/_site/events           -> 2xx {"ok":true,"written":1}（有效事件）
  5. GET  /api/_site/events?recent=25 -> 2xx 且 events 含本次 session 标记事件行（D1 写入证据）
  6. POST 非法 name                   -> 400（无效负载 4xx）
  7. POST 非法 JSON                   -> 400（无效负载 4xx）
  8. DELETE /api/_site/events         -> 405（契约边界 4xx）
  9. 12 条核心页逐条 GET              -> 200（页面回归）
 10. GET /sitemap.xml                 -> 200，全部本域 <loc> 路径逐条 GET -> 200（其余页面回归）

退出码：0 = 全部通过；1 = 任一失败（stdout 为权威输出）。
执行时尽力把逐条实测回填 docs/shipsite/changes/events-404-fix/qa-evidence.md
的 QA RESULTS 标记块之间；回填失败只提示，不影响判定。
"""
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request

BASE = (sys.argv[1] if len(sys.argv) > 1 else os.environ.get('EVENTS_QA_BASE')
        or 'http://127.0.0.1:8787').rstrip('/')
PROD = 'https://tattooletter.site'
KEY = '9f2c81d3e07b4a6c5de1b8a37f40c297'
UA = 'Mozilla/5.0 events404-qa'
EVIDENCE_MD = 'docs/shipsite/changes/events-404-fix/qa-evidence.md'
BEGIN = '<!-- QA RESULTS BEGIN -->'
END = '<!-- QA RESULTS END -->'
MARKER = 'qa-evt-' + format(int(time.time() * 1000), 'x')  # 本次运行唯一会话标记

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
    except urllib.error.HTTPError as e:  # 4xx/5xx 也取状态码与响应体作证据
        return e.code, e.read()
    except Exception as e:  # DNS/TLS/连接拒绝/超时等连接级错误
        return None, ('connection error: ' + str(e)).encode('utf-8', 'replace')


def parse_json(body):
    try:
        return json.loads(body.decode('utf-8', 'replace'))
    except Exception:
        return None


def post_raw(path, raw):
    return fetch('POST', path, data=raw.encode('utf-8') if isinstance(raw, str) else raw,
                 headers={'User-Agent': UA, 'Content-Type': 'application/json'})


def check_page(path, source=''):
    status, body = fetch('GET', path)
    record('GET ' + path, status == 200, status,
           (source + ' ' if source else '') + str(len(body)) + ' bytes')


def main():
    print('BASE ' + BASE + '  session=' + MARKER)

    # 1. 回归：IndexNow 密钥文件
    status, body = fetch('GET', '/indexnow-key.txt')
    key_body = body.decode('utf-8', 'replace').strip()
    record('GET /indexnow-key.txt', status == 200 and key_body == KEY, status,
           'body=' + repr(key_body) + ' expected=' + repr(KEY))

    # 2. 回归：首页
    check_page('/', 'home')

    # 3. 事件接口 GET（修复前症状为 404 {"error":"not_found"}；修复后契约 GET -> 2xx 健康 JSON）
    status, body = fetch('GET', '/api/_site/events')
    health = parse_json(body)
    ok3 = (status is not None and 200 <= status < 300
           and isinstance(health, dict) and health.get('ok') is True)
    detail3 = 'body=' + repr(body[:160].decode('utf-8', 'replace'))
    if status == 404 and isinstance(health, dict) and health.get('error') == 'not_found':
        detail3 += ' -> 仍为修复前症状，worker 接线未生效（qa-evidence.md §5.1）'
    record('GET /api/_site/events', ok3, status, detail3)

    # 4. 有效事件 POST（契约最小字段 name；预期 {"ok":true,"written":1}）
    payload = json.dumps({
        'name': 'page_view',
        'path': '/',
        'session': MARKER,
        'meta': {'source': 'events404-qa'},
    }).encode('utf-8')
    status, body = post_raw('/api/_site/events', payload)
    post_result = parse_json(body)
    ok4 = (status is not None and 200 <= status < 300
           and isinstance(post_result, dict) and post_result.get('ok') is True
           and post_result.get('written') == 1)
    record('POST /api/_site/events', ok4, status,
           'payload=' + payload.decode('utf-8') + ' body=' +
           repr(body[:160].decode('utf-8', 'replace')))

    # 5. D1 写入证据：recent 查询应命中本次 session 标记事件行
    status, body = fetch('GET', '/api/_site/events?recent=25')
    recent = parse_json(body)
    rows = recent.get('events') if isinstance(recent, dict) else None
    hit = None
    if isinstance(rows, list):
        for r in rows:
            if isinstance(r, dict) and r.get('session') == MARKER and r.get('name') == 'page_view':
                hit = r
                break
    detail5 = (('matched=' + json.dumps(hit, ensure_ascii=False)) if hit is not None
               else 'body=' + repr(body[:160].decode('utf-8', 'replace')) +
                    ' -> 未命中本次 session=' + MARKER +
                    '（404=接线未生效见断言3/4；503=D1 不可用）')
    record('GET /api/_site/events?recent=25', hit is not None, status, detail5)

    # 6/7/8. 无效负载 4xx 与方法边界
    status, body = post_raw('/api/_site/events', '{"name":"bad name!"}')
    record('POST invalid name', status == 400, status,
           'body=' + repr(body[:120].decode('utf-8', 'replace')))
    status, body = post_raw('/api/_site/events', '{oops')
    record('POST invalid JSON', status == 400, status,
           'body=' + repr(body[:120].decode('utf-8', 'replace')))
    status, body = fetch('DELETE', '/api/_site/events')
    record('DELETE /api/_site/events', status == 405, status,
           'body=' + repr(body[:120].decode('utf-8', 'replace')))

    # 9. 核心页回归
    for p in CORE_PAGES:
        check_page(p, 'core')

    # 10. sitemap.xml 全量本域 <loc>（覆盖其余现有页面；本域取生产域名或当前 BASE）
    status, body = fetch('GET', '/sitemap.xml')
    record('GET /sitemap.xml', status == 200, status, str(len(body)) + ' bytes')
    locs = set()
    if status == 200:
        for m in re.findall(rb'<loc>\s*([^<\s]+)\s*</loc>', body):
            u = m.decode('utf-8', 'replace')
            if u.startswith(PROD):
                locs.add(u[len(PROD):] or '/')
            elif u.startswith(BASE):
                locs.add(u[len(BASE):] or '/')
    for p in sorted(locs):
        if p != '/':  # 首页已单独断言
            check_page(p, 'sitemap')

    # 汇总 + 回填
    summary = {
        'base': BASE,
        'session': MARKER,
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
    """把实测结果写入 qa-evidence.md 的 QA RESULTS 标记块（尽力而为，stdout 始终权威）。"""
    try:
        with open(EVIDENCE_MD, encoding='utf-8') as f:
            md = f.read()
    except OSError as e:
        print('backfill: skipped (' + str(e) + '); stdout 为权威输出')
        return
    rows = ['| 检查 | 状态码 | 结果 | 证据 |', '| --- | --- | --- | --- |']
    for r in results:
        st = '—' if r['status'] is None else str(r['status'])
        ev = r['detail'].replace('|', '\|')
        rows.append('| `' + r['check'] + '` | ' + st + ' | ' +
                    ('通过' if r['ok'] else '失败') + ' | ' + ev + ' |')
    rows.append('**RESULT: ' + summary['result'] + ' — ' + str(summary['passed']) +
                '/' + str(summary['checks']) + ' checks passed（base=' + summary['base'] +
                '，session=' + summary['session'] + '）**')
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

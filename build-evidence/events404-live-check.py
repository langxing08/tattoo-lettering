#!/usr/bin/env python3
"""events-404-fix 发布后线上实测（r3，task_c6d391ed20e24892a0e7）。

chg_7e178d7fe47b4d4b9e10 合并上线后，对正式站 https://tattooletter.site 逐条实测：
  1. POST /api/_site/events 有效事件（唯一 session 标记）-> 2xx 且 {"ok":true,"written":1}
  2. GET  /api/_site/events?recent=50    -> 命中本次 session 标记行（D1 写入确认，非仅 2xx）
  3. GET  /api/_site/events              -> 2xx 健康 JSON（诊断；404 = 接线仍未生效）
  4. GET  /api/health                    -> 200
  5. GET  /indexnow-key.txt              -> 200 且 body 等于基线密钥（回归）
  6. GET  /                              -> 200 且关键内容存在（<html、</html>、tattoo 字样）
  7. 12 条核心页 + /sitemap.xml 全量本域 <loc> 逐条 -> 200（现有页面回归）

产出（脚本运行时写入，均为实测证据，不手工编造；stdout 为权威输出）：
  - 逐条 PASS/FAIL 与 RESULT 汇总
  - build-evidence/events404-postdeploy-r3.json：全量证据（时间戳+响应摘要+部署标识）
  - docs/shipsite/changes/events-404-fix/deploy-verification-r3.md：§4 标记块结论回填（尽力而为）

模式参照 build-evidence/events404-qa.py：仅标准库 urllib，GET 非 HEAD。
退出码：0 = 全部通过；1 = 任一失败。任一失败即未通过，不以构建/合并通过代替线上实测。
"""
import datetime
import json
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request

BASE = 'https://tattooletter.site'
KEY = '9f2c81d3e07b4a6c5de1b8a37f40c297'
UA = 'Mozilla/5.0 events404-live-check'
MARKER = 'r3-evt-' + format(int(time.time() * 1000), 'x')  # 本次运行唯一 session 标记（D1 写入确认用）
EVIDENCE_JSON = 'build-evidence/events404-postdeploy-r3.json'
EVIDENCE_MD = 'docs/shipsite/changes/events-404-fix/deploy-verification-r3.md'
BEGIN = '<!-- DEPLOY-VERIFICATION R3 BEGIN -->'
END = '<!-- DEPLOY-VERIFICATION R3 END -->'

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


def utcnow():
    return datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds')


def record(check, ok, status, detail=''):
    detail = str(detail).replace('\n', ' ')[:200]
    results.append({'check': check, 'ok': bool(ok), 'status': status,
                    'at': utcnow(), 'detail': detail})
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
    except Exception as e:  # DNS/TLS/超时等连接级错误
        return None, ('connection error: ' + str(e)).encode('utf-8', 'replace')


def parse_json(body):
    try:
        return json.loads(body.decode('utf-8', 'replace'))
    except Exception:
        return None


def is_html(body):
    low = body.lower()
    return b'<html' in low and b'</html>' in low


def check_page(path, source=''):
    status, body = fetch('GET', path)
    record('GET ' + path, status == 200 and is_html(body), status,
           (source + ' ' if source else '') + str(len(body)) + ' bytes')


def deploy_info():
    # 部署标识（尽力而为）：HTTP 读不到 Workers 部署版本，取脚本执行仓库 HEAD 作关联证据。
    sha = None
    try:
        out = subprocess.run(['git', 'rev-parse', 'HEAD'], capture_output=True,
                             timeout=10, check=True)
        sha = out.stdout.decode('utf-8', 'replace').strip() or None
    except Exception:
        sha = None
    return {
        'sha': sha,
        'tag': None,
        'note': 'sha=脚本执行环境 git HEAD（尽力而为）；Workers 部署版本无法经 HTTP 读取，tag 以发布记录为准',
    }


def write_json(summary):
    try:
        with open(EVIDENCE_JSON, 'w', encoding='utf-8') as f:
            json.dump(summary, f, ensure_ascii=False, indent=2)
            f.write('\n')
        print('evidence: 已写入 ' + EVIDENCE_JSON)
        return True
    except OSError as e:
        print('evidence: 写入失败 ' + EVIDENCE_JSON + ' (' + str(e) + ')；stdout 为权威输出')
        return False


def backfill_md(summary):
    """结论回填 deploy-verification-r3.md 的标记块（尽力而为；stdout 始终权威）。"""
    dep = summary.get('deploy') or {}
    lines = [
        '实测时间（UTC）：' + summary['started_at'] + ' → ' + summary['finished_at'],
        'session 标记：`' + summary['session'] + '`',
        '部署标识：sha=`' + str(dep.get('sha')) + '`（脚本执行仓库 HEAD，尽力而为）；tag 以发布记录为准',
        '',
        '| # | 检查 | 状态码 | 结果 | 证据 |',
        '| --- | --- | --- | --- | --- |',
    ]
    for i, r in enumerate(results, 1):
        st = '—' if r['status'] is None else str(r['status'])
        ev = r['detail'].replace('|', '\\|')
        lines.append('| ' + str(i) + ' | `' + r['check'] + '` | ' + st + ' | ' +
                     ('通过' if r['ok'] else '失败') + ' | ' + ev + ' |')
    lines.append('')
    lines.append('**RESULT: ' + summary['result'] + ' — ' + str(summary['passed']) +
                 '/' + str(summary['checks_total']) + ' checks passed**（详细证据：build-evidence/events404-postdeploy-r3.json）')
    block = BEGIN + '\n' + '\n'.join(lines) + '\n' + END
    try:
        with open(EVIDENCE_MD, encoding='utf-8') as f:
            md = f.read()
    except OSError as e:
        print('backfill: skipped (' + str(e) + ')；stdout 为权威输出')
        return False
    new_md, n = re.subn(re.escape(BEGIN) + r'[\s\S]*?' + re.escape(END),
                        lambda _m: block, md, count=1)
    if n != 1:
        print('backfill: 标记块未找到于 ' + EVIDENCE_MD + '；stdout 为权威输出')
        return False
    try:
        with open(EVIDENCE_MD, 'w', encoding='utf-8') as f:
            f.write(new_md)
        print('backfill: 结论已写入 ' + EVIDENCE_MD)
        return True
    except OSError as e:
        print('backfill: 写入失败 (' + str(e) + ')；stdout 为权威输出')
        return False


def main():
    started = utcnow()
    print('BASE ' + BASE + '  session=' + MARKER)

    # 1. 有效事件 POST（契约最小字段 name；预期 {"ok":true,"written":1}）
    payload = json.dumps({
        'name': 'page_view',
        'path': '/',
        'session': MARKER,
        'meta': {'source': 'events404-postdeploy-r3'},
    }).encode('utf-8')
    status, body = fetch('POST', '/api/_site/events', data=payload,
                         headers={'User-Agent': UA, 'Content-Type': 'application/json'})
    post_result = parse_json(body)
    ok_post = (status is not None and 200 <= status < 300
               and isinstance(post_result, dict) and post_result.get('ok') is True
               and post_result.get('written') == 1)
    record('POST /api/_site/events', ok_post, status,
           'payload=' + payload.decode('utf-8') + ' body=' +
           repr(body[:200].decode('utf-8', 'replace')))

    # 2. D1 写入确认：recent 查询应命中本次 session 标记事件行
    status, body = fetch('GET', '/api/_site/events?recent=50')
    recent = parse_json(body)
    rows = recent.get('events') if isinstance(recent, dict) else None
    hit = None
    if isinstance(rows, list):
        for r in rows:
            if isinstance(r, dict) and r.get('session') == MARKER and r.get('name') == 'page_view':
                hit = r
                break
    detail_d1 = (('matched=' + json.dumps(hit, ensure_ascii=False)) if hit is not None
                 else 'body=' + repr(body[:160].decode('utf-8', 'replace')) +
                      ' -> 未命中本次 session=' + MARKER +
                      '（404=接线未生效；503=D1 不可用）')
    record('GET /api/_site/events?recent=50 (D1 写入确认)', hit is not None, status, detail_d1)

    # 3. 接口健康诊断 GET（无参数；修复前症状为 404 {"error":"not_found"}）
    status, body = fetch('GET', '/api/_site/events')
    diag = parse_json(body)
    ok_diag = (status is not None and 200 <= status < 300
               and isinstance(diag, dict) and diag.get('ok') is True)
    record('GET /api/_site/events (诊断)', ok_diag, status,
           'body=' + repr(body[:160].decode('utf-8', 'replace')))

    # 4. /api/health（变更验收项：200）
    status, body = fetch('GET', '/api/health')
    record('GET /api/health', status == 200, status,
           'body=' + repr(body[:160].decode('utf-8', 'replace')))

    # 5. IndexNow 密钥文件（回归项）
    status, body = fetch('GET', '/indexnow-key.txt')
    key_body = body.decode('utf-8', 'replace').strip()
    record('GET /indexnow-key.txt', status == 200 and key_body == KEY, status,
           'body=' + repr(key_body) + ' expected=' + repr(KEY))

    # 6. 首页（200 且关键内容存在）
    status, body = fetch('GET', '/')
    record('GET / (首页)', status == 200 and is_html(body)
           and len(body) > 500 and b'tattoo' in body.lower(), status,
           'home ' + str(len(body)) + ' bytes')

    # 7. 核心页回归
    for p in CORE_PAGES:
        check_page(p, 'core')

    # 8. sitemap.xml 全量本域 <loc>（覆盖其余现有页面）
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

    # 汇总 + 证据产出
    summary = {
        'change': 'chg_7e178d7fe47b4d4b9e10',
        'task': 'task_c6d391ed20e24892a0e7',
        'round': 'r3',
        'base': BASE,
        'session': MARKER,
        'started_at': started,
        'finished_at': utcnow(),
        'deploy': deploy_info(),
        'checks_total': len(results),
        'passed': len(results) - len(failures),
        'failures': list(failures),
        'result': 'PASS' if not failures else 'FAIL',
        'detail': results,
    }
    ok_json = write_json(summary)
    ok_md = backfill_md(summary)
    if not (ok_json and ok_md):
        # 验收证据文件缺失也算未通过：补记失败后重写一次 JSON（再失败则以 stdout 为权威）
        if not ok_json:
            record('WRITE ' + EVIDENCE_JSON, False, None, '实测证据 JSON 写入失败（验收证据缺失）')
        if not ok_md:
            record('WRITE ' + EVIDENCE_MD, False, None, 'deploy-verification-r3.md 结论回填失败（验收证据缺失）')
        summary['checks_total'] = len(results)
        summary['passed'] = len(results) - len(failures)
        summary['failures'] = list(failures)
        summary['result'] = 'PASS' if not failures else 'FAIL'
        summary['finished_at'] = utcnow()
        summary['detail'] = results
        write_json(summary)
    print('RESULT_JSON ' + json.dumps(summary, ensure_ascii=False))
    print(f"RESULT {summary['result']} ({summary['passed']}/{summary['checks_total']} checks passed)")
    sys.exit(0 if not failures else 1)


if __name__ == '__main__':
    main()

#!/usr/bin/env python3
"""events-404-fix 第四轮验证（r4，task_567ffbe48c574f17911e，变更 chg_c7a7b0c66f7c492aa582）。

基于 build-evidence/events404-qa.py 与 events404-live-check.py 扩展，对第四轮修复
（wrangler.toml main = "functions/api/_middleware.js"：入口最前精确分流 /api/_site/events，
其余请求逐字委托既有 worker/worker.js）做确定性实测，分两阶段：

  预览阶段（合并/部署前，change 分支预览 Worker；wrangler dev 本地亦可）：
    python3 build-evidence/events404-r4-verify.py https://<preview-host> --phase preview
    非 tattooletter.site 域名自动判为 preview；结论回填 qa-evidence-r4.md 标记块。

  正式阶段（合并部署后）：
    python3 build-evidence/events404-r4-verify.py https://tattooletter.site --phase live
    结论回填 deploy-verification-r4.md 标记块。

断言（两阶段同套，编号与输出一致）：
  1. GET  /indexnow-key.txt           -> 200 且 body trim = 基线密钥（静态路径回归）
  2. GET  /                           -> 200 且 HTML 关键内容存在（首页回归）
  3. GET  /api/_site/events           -> 2xx 健康 JSON（404 {"error":"not_found"} = 分流仍未生效）
  4. POST /api/_site/events           -> 2xx {"ok":true,"written":1}（唯一 session 标记）
  5. GET  /api/_site/events?recent=50 -> 命中本次 session 行，显式记录 D1 id/ts/created_at（写入证据）
  6. POST 非法 name                   -> 400（契约边界）
  7. POST 非法 JSON                   -> 400（契约边界）
  8. DELETE /api/_site/events         -> 405（契约边界）
  9. 12 条核心页逐条 GET              -> 200（静态路径回归）
 10. GET /sitemap.xml                 -> 200，全部本域 <loc> 逐条 GET -> 200（其余静态路径回归）

产出（脚本运行时写入；stdout 为权威输出）：
  - build-evidence/events404-r4-result.json：preview/live 两阶段运行记录合并留档（runs.preview/runs.live）
  - 阶段对应标记块回填：qa-evidence-r4.md（preview）/ deploy-verification-r4.md（live）
  - D1 写入证据显式记录命中行 id/ts/created_at

退出码：0 = 该阶段全部通过；1 = 任一失败（含证据文件写入失败）。仅标准库 urllib（GET 非 HEAD）。
"""
import datetime
import json
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request

BASE = (sys.argv[1] if len(sys.argv) > 1 else os.environ.get('EVENTS_R4_BASE')
        or 'https://tattooletter.site').rstrip('/')
KEY = '9f2c81d3e07b4a6c5de1b8a37f40c297'
PROD = 'https://tattooletter.site'
UA = 'Mozilla/5.0 events404-r4-verify'
CHANGE = 'chg_c7a7b0c66f7c492aa582'
TASK = 'task_567ffbe48c574f17911e'
EVIDENCE_JSON = 'build-evidence/events404-r4-result.json'
QA_MD = 'docs/shipsite/changes/events-404-fix/qa-evidence-r4.md'
LIVE_MD = 'docs/shipsite/changes/events-404-fix/deploy-verification-r4.md'
PREVIEW_BEGIN = '<!-- R4 PREVIEW QA BEGIN -->'
PREVIEW_END = '<!-- R4 PREVIEW QA END -->'
LIVE_BEGIN = '<!-- DEPLOY-VERIFICATION R4 BEGIN -->'
LIVE_END = '<!-- DEPLOY-VERIFICATION R4 END -->'


def _cli_phase(argv):
    args = argv[2:]
    for i, a in enumerate(args):
        if a == '--phase' and i + 1 < len(args):
            return args[i + 1]
        if a.startswith('--phase='):
            return a.split('=', 1)[1]
    return None


PHASE = (_cli_phase(sys.argv)
         or ('live' if re.match(r'^https?://(www\.)?tattooletter\.site(/|$)', BASE)
             else 'preview'))
PHASE = str(PHASE).strip().lower()
if PHASE not in ('preview', 'live'):
    print('USAGE: events404-r4-verify.py [BASE_URL] [--phase preview|live]  # got phase=' + repr(PHASE))
    sys.exit(2)

MARKER = ('r4p-' if PHASE == 'preview' else 'r4l-') + format(int(time.time() * 1000), 'x')

# 核心 12 页清单（与 events404-qa.py / events404-live-check.py 一致，此前全部 200）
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
d1_written = None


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
    except Exception as e:  # DNS/TLS/连接拒绝/超时等连接级错误
        return None, ('connection error: ' + str(e)).encode('utf-8', 'replace')


def parse_json(body):
    try:
        return json.loads(body.decode('utf-8', 'replace'))
    except Exception:
        return None


def is_html(body):
    low = body.lower()
    return b'<html' in low and b'</html>' in low


def post_raw(path, raw):
    return fetch('POST', path, data=raw.encode('utf-8') if isinstance(raw, str) else raw,
                 headers={'User-Agent': UA, 'Content-Type': 'application/json'})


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
    return {'sha': sha,
            'note': 'sha=脚本执行环境 git HEAD（尽力而为）；Workers 部署版本无法经 HTTP 读取，以发布记录为准'}


def merge_json(summary):
    """把本次运行合并写入 result JSON 的 runs.<phase>（保留另一阶段记录；尽力而为）。"""
    try:
        data = {}
        if os.path.exists(EVIDENCE_JSON):
            try:
                with open(EVIDENCE_JSON, encoding='utf-8') as f:
                    loaded = json.load(f)
                if isinstance(loaded, dict):
                    data = loaded
            except Exception:
                data = {}
        data.setdefault('change', CHANGE)
        data.setdefault('task', TASK)
        data['round'] = 'r4'
        runs = data.get('runs')
        if not isinstance(runs, dict):
            runs = {}
            data['runs'] = runs
        runs[PHASE] = summary
        data['updated_at'] = utcnow()
        with open(EVIDENCE_JSON, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
            f.write('\n')
        print('evidence: 已合并写入 ' + EVIDENCE_JSON + '（runs.' + PHASE + '）')
        return True
    except OSError as e:
        print('evidence: 写入失败 ' + EVIDENCE_JSON + ' (' + str(e) + ')；stdout 为权威输出')
        return False


def backfill_md(summary):
    """结论回填阶段对应文档的标记块（尽力而为；stdout 始终权威）。"""
    target, begin, end = ((QA_MD, PREVIEW_BEGIN, PREVIEW_END) if PHASE == 'preview'
                          else (LIVE_MD, LIVE_BEGIN, LIVE_END))
    dep = summary.get('deploy') or {}
    d1 = summary.get('d1_written') or {}
    lines = [
        '实测时间（UTC）：' + summary['started_at'] + ' → ' + summary['finished_at'],
        'base：`' + summary['base'] + '`（phase=' + summary['phase'] + '）',
        'session 标记：`' + summary['session'] + '`',
        '部署标识：sha=`' + str(dep.get('sha')) + '`（脚本执行仓库 HEAD，尽力而为）；Workers 部署版本以发布记录为准',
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
    if d1.get('id') is not None:
        lines.append('D1 写入证据：`site_events` 新行 id=' + str(d1.get('id')) +
                     '，ts=' + str(d1.get('ts')) + '，created_at=' + str(d1.get('created_at')) +
                     '，session=`' + str(d1.get('session')) + '`，name=' + str(d1.get('name')))
    else:
        lines.append('D1 写入证据：未命中本次 session 行（见上方失败行定位）')
    lines.append('')
    lines.append('**RESULT: ' + summary['result'] + ' — ' + str(summary['passed']) + '/' +
                 str(summary['checks_total']) + ' checks passed**（详细证据：build-evidence/events404-r4-result.json runs.' +
                 summary['phase'] + '）')
    block = begin + '\n' + '\n'.join(lines) + '\n' + end
    try:
        with open(target, encoding='utf-8') as f:
            md = f.read()
    except OSError as e:
        print('backfill: skipped (' + str(e) + ')；stdout 为权威输出')
        return False
    new_md, n = re.subn(re.escape(begin) + r'[\s\S]*?' + re.escape(end),
                        lambda _m: block, md, count=1)
    if n != 1:
        print('backfill: 标记块未找到于 ' + target + '；stdout 为权威输出')
        return False
    try:
        with open(target, 'w', encoding='utf-8') as f:
            f.write(new_md)
        print('backfill: 结论已写入 ' + target)
        return True
    except OSError as e:
        print('backfill: 写入失败 (' + str(e) + ')；stdout 为权威输出')
        return False


def main():
    global d1_written
    started = utcnow()
    print('BASE ' + BASE + '  phase=' + PHASE + '  session=' + MARKER)

    # 1. 静态路径回归：IndexNow 密钥文件
    status, body = fetch('GET', '/indexnow-key.txt')
    key_body = body.decode('utf-8', 'replace').strip()
    record('GET /indexnow-key.txt', status == 200 and key_body == KEY, status,
           'body=' + repr(key_body) + ' expected=' + repr(KEY))

    # 2. 静态路径回归：首页
    status, body = fetch('GET', '/')
    record('GET / (首页)', status == 200 and is_html(body)
           and len(body) > 500 and b'tattoo' in body.lower(), status,
           'home ' + str(len(body)) + ' bytes')

    # 3. 接口健康诊断 GET（无参数；修复前症状为 404 {"error":"not_found"}）
    status, body = fetch('GET', '/api/_site/events')
    health = parse_json(body)
    ok_health = (status is not None and 200 <= status < 300
                 and isinstance(health, dict) and health.get('ok') is True)
    detail_health = 'body=' + repr(body[:160].decode('utf-8', 'replace'))
    if status == 404 and isinstance(health, dict) and health.get('error') == 'not_found':
        detail_health += ' -> 仍为修复前症状，/api/_site/events 分流未生效（qa-evidence-r4.md §5.1）'
    record('GET /api/_site/events (诊断)', ok_health, status, detail_health)

    # 4. 有效事件 POST（预览/正式各自唯一 session 标记；预期 {"ok":true,"written":1}）
    payload = json.dumps({
        'name': 'page_view',
        'path': '/',
        'session': MARKER,
        'meta': {'source': 'events404-r4-verify', 'phase': PHASE},
    }).encode('utf-8')
    status, body = post_raw('/api/_site/events', payload)
    post_result = parse_json(body)
    ok_post = (status is not None and 200 <= status < 300
               and isinstance(post_result, dict) and post_result.get('ok') is True
               and post_result.get('written') == 1)
    record('POST /api/_site/events', ok_post, status,
           'payload=' + payload.decode('utf-8') + ' body=' +
           repr(body[:200].decode('utf-8', 'replace')))

    # 5. D1 写入证据：recent 查询命中本次 session 行，显式记录 id/ts/created_at
    status, body = fetch('GET', '/api/_site/events?recent=50')
    recent = parse_json(body)
    rows = recent.get('events') if isinstance(recent, dict) else None
    hit = None
    if isinstance(rows, list):
        for r in rows:
            if isinstance(r, dict) and r.get('session') == MARKER and r.get('name') == 'page_view':
                hit = r
                break
    if hit is not None:
        d1_written = {'id': hit.get('id'), 'name': hit.get('name'),
                      'ts': hit.get('ts'), 'created_at': hit.get('created_at'),
                      'session': hit.get('session')}
    detail_d1 = (('matched id=' + str(hit.get('id')) + ' ts=' + str(hit.get('ts')) +
                  ' created_at=' + str(hit.get('created_at')) + ' session=' + MARKER)
                 if hit is not None
                 else 'body=' + repr(body[:160].decode('utf-8', 'replace')) +
                      ' -> 未命中本次 session=' + MARKER +
                      '（404=分流未生效见断言3/4；503=D1 不可用）')
    record('GET /api/_site/events?recent=50 (D1 写入确认)', hit is not None, status, detail_d1)

    # 6/7/8. 契约边界（分流已命中本路径时的行为校验）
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

    # 10. sitemap.xml 全量本域 <loc>（覆盖其余现有页面）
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

    # 汇总 + 证据产出
    summary = {
        'phase': PHASE,
        'base': BASE,
        'session': MARKER,
        'started_at': started,
        'finished_at': utcnow(),
        'deploy': deploy_info(),
        'd1_written': d1_written,
        'checks_total': len(results),
        'passed': len(results) - len(failures),
        'failures': list(failures),
        'result': 'PASS' if not failures else 'FAIL',
        'detail': results,
    }
    ok_json = merge_json(summary)
    ok_md = backfill_md(summary)
    if not (ok_json and ok_md):
        # 验收证据文件缺失也算未通过：补记失败后重写一次 JSON（再失败则以 stdout 为权威）
        if not ok_json:
            record('WRITE ' + EVIDENCE_JSON, False, None, '结果 JSON 写入失败（验收证据缺失）')
        if not ok_md:
            record('WRITE ' + (QA_MD if PHASE == 'preview' else LIVE_MD), False, None,
                   PHASE + ' 阶段标记块回填失败（验收证据缺失）')
        summary['checks_total'] = len(results)
        summary['passed'] = len(results) - len(failures)
        summary['failures'] = list(failures)
        summary['result'] = 'PASS' if not failures else 'FAIL'
        summary['finished_at'] = utcnow()
        summary['detail'] = results
        merge_json(summary)
    print('RESULT_JSON ' + json.dumps(summary, ensure_ascii=False))
    print(f"RESULT {summary['result']} ({summary['passed']}/{summary['checks_total']} checks passed)")
    sys.exit(0 if not failures else 1)


if __name__ == '__main__':
    main()

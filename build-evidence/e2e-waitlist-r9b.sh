#!/bin/bash
# waitlist six-case E2E, fresh IP per case (local KV persisted earlier counts)
B=http://127.0.0.1:8902
p() { curl -s -w " [%{http_code}]" -X POST $B/api/waitlist -H 'Content-Type: application/json' -H "CF-Connecting-IP: $1" -d "$2"; echo; }
echo "== 1 valid =="; p 10.9.1.1 '{"email":"qa-r9b-01@example.com","source_page":"/cursive-tattoo-lettering/"}'
echo "== 2 duplicate =="; p 10.9.1.1 '{"email":"qa-r9b-01@example.com","source_page":"/"}'
echo "== 3 invalid email =="; p 10.9.1.2 '{"email":"not-an-email"}'
echo "== 4 honeypot =="; p 10.9.1.3 '{"email":"trap-r9b@example.com","website":"spam-bot-fill"}'
echo "== 5 bad source =="; p 10.9.1.4 '{"email":"qa-r9b-05@example.com","source_page":"evil.example/x"}'
echo "== 6 rate limit (6 posts same IP 10.9.1.9) =="
for i in 1 2 3 4 5 6; do curl -s -o /dev/null -w "%{http_code} " -X POST $B/api/waitlist -H 'Content-Type: application/json' -H 'CF-Connecting-IP: 10.9.1.9' -d "{\"email\":\"rl-r9b-$i@example.com\"}"; done
echo

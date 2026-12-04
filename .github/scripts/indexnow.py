"""Submit changed canonical sitemap URLs only after successful Pages deployment."""
import json
import os
import re
import subprocess
import time
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET

HOST = "signa-ailab.github.io"
ORIGIN = "https://" + HOST
KEY = "b7e1c2d489f64a05a13e8c62904df753"
KEY_URL = ORIGIN + "/" + KEY + ".txt"
ENDPOINT = "https://searchadvisor.naver.com/indexnow"
NS = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
SHA = re.compile(r"[0-9a-f]{40}")

def git(*args):
    return subprocess.check_output(["git", *args])

def sitemap(rev):
    root = ET.fromstring(git("show", rev + ":sitemap.xml"))
    urls = set()
    for loc in root.findall("s:url/s:loc", NS):
        url = (loc.text or "").strip()
        p = urllib.parse.urlsplit(url)
        if p.scheme != "https" or p.netloc != HOST or p.query or p.fragment:
            raise ValueError("Unexpected sitemap URL: " + url)
        urls.add(url)
    if not urls:
        raise ValueError("Empty sitemap")
    return urls

def file_for(url):
    path = urllib.parse.unquote(urllib.parse.urlsplit(url).path).lstrip("/")
    return path + "index.html" if not path or path.endswith("/") else path

def changed_urls(before, after, paths):
    return sorted((before ^ after) | {u for u in before | after if file_for(u) in paths})

def request(url, data=None, headers=None):
    req = urllib.request.Request(url, data=data, headers=headers or {})
    with urllib.request.urlopen(req, timeout=25) as response:
        return response.status, response.read()

def wait_for_pages(target):
    api = "https://api.github.com/repos/" + os.environ["GITHUB_REPOSITORY"]
    query = "/actions/workflows/335970923/runs?branch=main&head_sha=" + target + "&per_page=20"
    headers = {"Authorization": "Bearer " + os.environ["GH_TOKEN"],
               "Accept": "application/vnd.github+json",
               "X-GitHub-Api-Version": "2022-11-28"}
    for _ in range(30):
        _, body = request(api + query, headers=headers)
        runs = json.loads(body)["workflow_runs"]
        matching = [r for r in runs if r["head_sha"] == target and r["head_branch"] == "main"]
        if any(r["conclusion"] == "success" for r in matching):
            print("Pages deployment succeeded for " + target, flush=True)
            return
        time.sleep(15)
    raise RuntimeError("No successful Pages deployment for target; no URLs submitted")

def main():
    base, target = os.environ["BASE_SHA"], os.environ["TARGET_SHA"]
    if not SHA.fullmatch(base) or not SHA.fullmatch(target):
        raise ValueError("Expected full commit SHAs")
    subprocess.run(["git", "merge-base", "--is-ancestor", base, target], check=True)
    paths = set(git("diff", "--name-only", "-z", "--no-renames", base, target).decode().split("\0"))
    urls = changed_urls(sitemap(base), sitemap(target), paths)
    if not urls:
        print("No changed canonical sitemap URLs; nothing submitted")
        return
    wait_for_pages(target)
    status, body = request(KEY_URL)
    if status != 200 or body.decode("utf-8").strip() != KEY:
        raise RuntimeError("Public IndexNow key verification failed")
    # Check current public HTML matches the deployed version for new/updated URLs.
    # Removed canonical URLs are sent as changes without requiring HTTP 200.
    current = sitemap(target)
    for url in urls:
        if url in current:
            status, body = request(url)
            if status != 200 or body != git("show", target + ":" + file_for(url)):
                raise RuntimeError("Live HTML differs from target: " + url)
    for offset in range(0, len(urls), 10000):
        batch = urls[offset:offset+10000]
        payload = json.dumps({"host": HOST, "key": KEY, "keyLocation": KEY_URL, "urlList": batch}).encode()
        status, _ = request(ENDPOINT, payload, {"Content-Type": "application/json; charset=utf-8"})
        if status not in (200, 202):
            raise RuntimeError("Unexpected IndexNow HTTP status " + str(status))
        print("IndexNow HTTP " + str(status) + ": " + str(len(batch)) + " URLs; indexing not guaranteed")
        print("\n".join(batch))

if __name__ == "__main__":
    main()

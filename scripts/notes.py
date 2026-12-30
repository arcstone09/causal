#!/usr/bin/env python3
"""Helpers for writing, previewing and publishing one article at a time."""
import argparse
import datetime as dt
import json
import os
from pathlib import Path
import re
import shutil
import socket
import subprocess
import sys
import tempfile
import time
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parent.parent
POSTS = ROOT / "content" / "post"
SLUG = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")
REMOTE = "https://github.com/arcstone09/causal.git"
SITE = "https://arcstone09.github.io/causal/"
GENRES = {"1": "study", "2": "review", "3": "research"}
ASSETS = {".webp", ".png", ".jpg", ".jpeg", ".gif", ".avif", ".svg", ".pdf"}
READY = re.compile(r'(?m)^draft:[ \t]*false[ \t]*(?:#.*)?$')


def stop(message):
    raise SystemExit(message)


def git(*args, **options):
    return subprocess.run(["git", *args], check=True, cwd=ROOT, **options)


def read_git(*args):
    return git(*args, stdout=subprocess.PIPE, text=True).stdout.strip()


def ask(question, default=""):
    value = input(f"{question} [{default}]  " if default else question + "  ").strip()
    return value or default


def local_file(path):
    if path.is_symlink() or not path.is_file() or path.absolute() != path.resolve():
        stop(f"일반 파일만 지원합니다. {path}")
    return path.relative_to(ROOT).as_posix()


def front(path):
    text = path.read_text(encoding="utf-8-sig")
    parts = re.split(r"(?m)^---[ \t]*$", text, maxsplit=2)
    if len(parts) != 3 or parts[0].strip():
        stop(f"글 맨 위의 --- 구분선을 확인하세요. {path.name}")
    return parts[1].strip(), parts[2].strip()


def field(header, name, default):
    found = re.search(rf"(?m)^{re.escape(name)}:[ \t]*(.+)$", header)
    if not found:
        return default
    raw = found[1].strip()
    try:
        return json.loads(raw)
    except ValueError:
        return raw.strip("'\"")


def open_editor(path, no_open):
    print(f"\n{path}")
    if no_open:
        return
    if sys.platform == "darwin":
        application = Path("/Applications/Typora/Typora.app")
        app = str(application) if application.is_dir() else "Typora"
        subprocess.run(["open", "-a", app, str(path)], check=True)
        subprocess.run(["open", str(ROOT / "tools" / "typora-math.html")], check=True)


def new(args):
    print("Causal Notes · 새 글 또는 번역 추가")
    slug = args.slug or ask("글 주소에 쓸 영문 소문자와 숫자, 하이픈을 입력하세요. 예) backdoor-criterion")
    if not SLUG.fullmatch(slug) or len(slug) > 96:
        stop("주소에는 영문 소문자, 숫자와 단어 사이의 하이픈만 쓸 수 있습니다.")
    if (ROOT / "examples" / "post" / slug).exists():
        stop("예시 글이 사용 중인 주소입니다. 다른 주소를 입력하세요.")
    folder = POSTS / slug
    if folder.resolve() != folder.absolute():
        stop("바로가기 폴더에는 글을 저장하지 않습니다.")
    lang = args.lang or ask("어느 언어로 쓸까요?   ko 한국어  /  en English", "ko").lower()
    if lang not in ("ko", "en"):
        stop("ko 또는 en을 입력하세요.")
    path = folder / f"index.{lang}.md"
    if path.exists():
        local_file(path)
        print("같은 글이 있습니다. 원본을 그대로 엽니다.")
        open_editor(path, args.no_open)
        return
    other = folder / ("index.en.md" if lang == "ko" else "index.ko.md")
    header = ""
    if other.exists():
        local_file(other)
        header, _ = front(other)
        print(f"기존 글({other.name})에 연결할 번역 글을 만듭니다. 제목과 본문은 직접 작성하세요.")
    title = args.title or ask("글 제목")
    if not title.strip():
        stop("제목을 입력하세요.")
    today = dt.datetime.now(dt.timezone(dt.timedelta(hours=9))).date().isoformat()
    default_genre = str(field(header, "genre", "study")).lower()
    token = args.genre or ask("분류   1 Study  /  2 Review  /  3 Research",
                              next((k for k, v in GENRES.items() if v == default_genre), "1"))
    genre = GENRES.get(token, token.lower())
    if genre not in GENRES.values():
        stop("1, 2, 3 중 하나를 입력하세요.")
    known_tags = field(header, "tags", [])
    default_tags = ", ".join(known_tags) if isinstance(known_tags, list) else ""
    tags = args.tags if args.tags is not None else ask("주제 태그를 쉼표로 구분하세요. 예) DAG, LiNGAM", default_tags)
    tags = list(dict.fromkeys(t.strip() for t in tags.split(",") if t.strip()))
    short = args.short or ask("연결망에 표시할 짧은 이름", title[:16])
    quote = lambda obj: json.dumps(obj, ensure_ascii=False)
    series = field(header, "series", [])
    date = str(field(header, "date", today))
    lines = ["---", f"title: {quote(title)}", f"short: {quote(short)}", f"date: {quote(date)}",
             f"genre: {genre}", f"tags: {quote(tags)}", f"series: {quote(series)}", 'description: ""',
             "draft: true", "typora-copy-images-to: ./images", "---", "", ""]
    folder.mkdir(parents=True, exist_ok=True)
    with path.open("x", encoding="utf-8") as out:
        out.write("\n".join(lines))
    print("초안이 준비됐습니다. 공개할 때 draft: false로 바꾸고 저장하세요.")
    open_editor(path, args.no_open)


def preview(args):
    subprocess.run([ROOT / "scripts/hugo", "version"], check=True)
    port = 1313
    with socket.socket() as test:
        try:
            test.bind(("127.0.0.1", port))
        except OSError:
            test.bind(("127.0.0.1", 0))
            port = test.getsockname()[1]
    url = f"http://127.0.0.1:{port}/causal/"
    cmd = [ROOT / "scripts/hugo", "server", "--bind", "127.0.0.1", "--port", str(port),
           "--baseURL", url, "--disableFastRender", "--noHTTPCache", "--renderToMemory", "--buildDrafts"]
    print("\n초안 포함 · 이 Mac에서만 볼 수 있습니다. 종료하려면 Control + C를 누르세요.\n", flush=True)
    with subprocess.Popen(cmd, cwd=ROOT) as proc:
        try:
            for _ in range(120):
                if proc.poll() is not None:
                    stop("미리보기 서버가 시작되지 않았습니다. 위의 메시지를 확인하세요.")
                try:
                    with socket.create_connection(("127.0.0.1", port), timeout=.2):
                        break
                except OSError:
                    time.sleep(.1)
            else:
                stop("미리보기 서버가 응답하지 않습니다.")
            print(url + "ko/\n" + url + "en/", flush=True)
            if not args.no_open and sys.platform == "darwin":
                subprocess.run(["open", url], check=True)
            proc.wait()
        except KeyboardInterrupt:
            print("미리보기를 종료합니다.")
        finally:
            if proc.poll() is None:
                proc.terminate()


def changed(path):
    name = local_file(path)
    ref = subprocess.run(["git", "rev-parse", "--verify", "--quiet", "HEAD:" + name],
                         cwd=ROOT, text=True, stdout=subprocess.PIPE)
    return ref.returncode != 0 or ref.stdout.strip() != read_git("hash-object", "--", name)


def attachments(path, text):
    """Never add the entire image directory. Only referenced images or a cover."""
    linked = unquote(text)
    folder = path.parent
    for asset in sorted(folder.rglob("*")):
        rel = asset.relative_to(folder).as_posix()
        if asset.suffix.lower() not in ASSETS or any(x.startswith(".") for x in Path(rel).parts):
            continue
        if asset.is_file() and (rel in linked or (asset.parent == folder and asset.stem == "cover")):
            if changed(asset):
                yield asset


def choices():
    pending, drafts = [], []
    for path in sorted(POSTS.glob("*/index.*.md")):
        if path.name not in ("index.ko.md", "index.en.md"):
            continue
        if not SLUG.fullmatch(path.parent.name):
            print(f"글 주소를 확인하세요. {path.parent.name}")
            continue
        local_file(path)
        head, body = front(path)
        if not READY.search(head):
            drafts.append(local_file(path))
            continue
        files = [path] if changed(path) else []
        files.extend(attachments(path, head + "\n" + body))
        if files:
            pending.append((path, files))
    for name in ["hugo.toml", "scripts/check.py", "scripts/notes.py",
                 "content/_index.*.md", "content/about.*.md",
                 "content/*-slide.*.md", "content/post/_index.*.md"]:
        for path in sorted(ROOT.glob(name)):
            if path.is_file() and changed(path):
                pending.append((path, [path]))
    return pending, drafts


def verify_snapshot(paths, selected_articles):
    # Build the exact candidate tree, away from local drafts and unrelated changes.
    subprocess.run([ROOT / "scripts/hugo", "version"], check=True)
    with tempfile.TemporaryDirectory(prefix="causal-preview-") as folder:
        tmp = Path(folder)
        project = tmp / "site"
        project.mkdir()
        env = dict(os.environ, GIT_INDEX_FILE=str(tmp / "index"))
        git("read-tree", "HEAD", env=env)
        git("add", "--force", "--", *paths, env=env)
        git("checkout-index", "--all", f"--prefix={project}/", env=env)
        tree = git("write-tree", env=env, stdout=subprocess.PIPE, text=True).stdout.strip()
        env = dict(os.environ, HUGO_CACHEDIR=str(ROOT / ".local" / "cache"), HUGO_ENVIRONMENT="production")
        subprocess.run([ROOT / ".local/bin/hugo", "--minify"], cwd=project, env=env, check=True)
        subprocess.run([sys.executable, project / "scripts/check.py", "public"], cwd=project, check=True)
        for path in selected_articles:
            lang = path.name.split(".")[1]
            page = project / "public" / lang / "post" / path.parent.name / "index.html"
            if not page.is_file():
                stop(f"{path.name}이 빌드되지 않았습니다. 날짜, draft, 글 주소를 확인하세요.")
        return tree


def publish(args):
    if read_git("branch", "--show-current") != "main" or read_git("remote", "get-url", "--push", "origin") != REMOTE:
        stop("arcstone09/causal의 main 브랜치에서만 발행할 수 있습니다.")
    if read_git("diff", "--cached", "--name-only"):
        stop("이미 git add로 선택한 파일이 있습니다. 해당 변경을 먼저 확인하세요.")
    pending, drafts = choices()
    if drafts:
        print("\n초안은 건너뜁니다. 공개하려면 글 위쪽의 draft: true를 draft: false로 바꾸세요.")
        for name in drafts:
            print("  ·", name)
    if not pending:
        print("발행할 변경 사항이 없습니다.")
        return
    print("\n발행 가능한 변경 사항")
    for n, (path, files) in enumerate(pending, 1):
        print(f"  {n}. {local_file(path)}")
        for item in files:
            if item != path:
                print("      +", local_file(item))
    raw = args.select or ask("\n발행할 번호를 쉼표로 구분하세요. 예) 1,2   /   빈칸은 취소")
    if not raw:
        return
    nums = [x.strip() for x in raw.split(",")]
    if not all(x.isdigit() and 1 <= int(x) <= len(pending) for x in nums):
        stop("목록 안의 번호를 선택하세요.")
    targets = [pending[i] for i in sorted({int(n)-1 for n in nums})]
    articles = [p for p, _ in targets if p.parent.parent == POSTS]
    for path in articles:
        head, body = front(path)
        if not READY.search(head) or not body or not field(head, "title", ""):
            stop("제목·본문과 draft: false를 확인하세요. " + local_file(path))
        if re.search(r"(?i)(?:file:/{2,3}|/Users/|/private/var/|localhost:|127\.0\.0\.1:)", head + body):
            stop("글에 로컬 파일 경로가 있습니다. images/상대경로로 바꿔 주세요. " + local_file(path))
    paths = sorted({local_file(item) for _, files in targets for item in files})
    print("\n선택한 공개 파일만 모아서 빌드를 검사합니다.", flush=True)
    tree = verify_snapshot(paths, articles)
    print("\n공개 저장소  " + REMOTE)
    print("\n".join("  · " + p for p in paths))
    if args.dry_run:
        print("검사만 완료했습니다. 커밋과 전송은 하지 않았습니다.")
        return
    if read_git("rev-list", "--count", "origin/main..HEAD") != "0":
        stop("아직 전송하지 않은 커밋이 있습니다. git log origin/main..HEAD로 확인 후 git push를 실행하세요.")
    if ask("\n이 파일들을 공개하려면 ‘발행’을 입력하세요. 그 외에는 취소됩니다.") != "발행":
        print("취소했습니다.")
        return
    if read_git("diff", "--cached", "--name-only"):
        stop("검사 중 Git 선택이 변경되어 발행을 중단했습니다.")
    git("add", "--force", "--", *paths)
    if read_git("write-tree") != tree:
        stop("검사 후 파일이 변경되었습니다. 전송하지 않았습니다. git status로 확인하세요.")
    title = ", ".join(dict.fromkeys(path.parent.name for path in articles))
    git("commit", "-m", "Publish " + title if title else "Update site settings and introduction")
    credentials = ["-c", "credential.helper=", "-c", "credential.helper=!gh auth git-credential"] if shutil.which("gh") else []
    try:
        git(*credentials, "push", "origin", "main")
    except subprocess.CalledProcessError:
        stop("로컬 커밋은 유지했습니다. 네트워크와 GitHub 인증 상태를 확인하고 git push로 다시 시도하세요.")
    print("\nGitHub로 전송했습니다. Actions의 배포가 성공하면 사이트에 반영됩니다.")
    print("https://github.com/arcstone09/causal/actions")
    for item in articles:
        print(SITE + item.name.split(".")[1] + "/post/" + item.parent.name + "/")


def main():
    parser = argparse.ArgumentParser(description="Causal Notes")
    actions = parser.add_subparsers(required=True)
    create = actions.add_parser("new")
    create.add_argument("slug", nargs="?")
    create.add_argument("--lang", choices=("ko", "en"))
    for key in ("title", "genre", "tags", "short"):
        create.add_argument("--" + key)
    create.add_argument("--no-open", action="store_true")
    create.set_defaults(run=new)
    server = actions.add_parser("preview")
    server.add_argument("--no-open", action="store_true")
    server.set_defaults(run=preview)
    send = actions.add_parser("publish")
    send.add_argument("--dry-run", action="store_true")
    send.add_argument("--select")
    send.set_defaults(run=publish)
    args = parser.parse_args()
    try:
        args.run(args)
    except (EOFError, KeyboardInterrupt):
        print("\n종료했습니다.")
    except subprocess.CalledProcessError as error:
        stop(f"실행 실패 · {error.cmd[0]} ({error.returncode})")


if __name__ == "__main__":
    main()

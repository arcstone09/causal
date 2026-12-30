#!/usr/bin/env python3
"""Switch Brewm's supported home page combinations without replacing the rest of the config."""
from datetime import datetime
from pathlib import Path
import os
import re
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parent.parent
CONFIG = ROOT / "hugo.toml"
MENU = {
    "1": "한·영 모두 연결망 + 월별 글 목록",
    "2": "한·영 모두 연결망 + 슬라이드 + 요약 카드와 선 무늬",
    "3": "한국어는 월별 목록, 영어는 슬라이드와 카드 (양쪽 모두 연결망)",
    "4": "예시 글 전부 숨기기",
    "5": "예시 글 다시 표시하기",
    "6": "연결망 숨기기",
    "7": "연결망 다시 표시하기",
}


def rewrite(source, option):
    def setting(key, value):
        nonlocal source
        pattern = rf"(?m)^([ \t]*{key}[ \t]*=[ \t]*)(?:true|false|'archive'|'feed'|\['[! ]*\*\*'\])"
        source, count = re.subn(pattern, lambda m: m[1] + value, source, count=1)
        if count != 1:
            raise SystemExit(f"hugo.toml에서 {key} 항목을 찾지 못했습니다. 기존 설정은 유지합니다.")

    if option in ("1", "2", "3"):
        setting("network", "true")
        setting("disableListing", "false")
        setting("disableSlide", "false" if option == "2" else "true")
        setting("listStyle", "'feed'" if option == "2" else "'archive'")
        setting("flowlines", "true" if option == "2" else "false")
        start, end = "# BEGIN EN PRESET", "# END EN PRESET"
        if source.count(start) != 1 or source.count(end) != 1:
            raise SystemExit("영어판 설정 범위를 찾을 수 없습니다. hugo.toml을 직접 확인하세요.")
        a, b = source.index(start) + len(start), source.index(end)
        lines = [line.removeprefix("# ") for line in source[a:b].strip("\n").splitlines()]
        if lines != ["[languages.en.params.home]", "  disableSlide = false", "  listStyle = 'feed'",
                     "[languages.en.params.feed]", "  flowlines = true"]:
            raise SystemExit("영어판 설정을 직접 편집한 상태입니다. 덮어쓰지 않고 종료합니다.")
        source = source[:a] + "\n" + "".join(("" if option == "3" else "# ") + line + "\n" for line in lines) + source[b:]
    elif option in ("4", "5"):
        setting("files", "['! **']" if option == "4" else "['**']")
    elif option in ("6", "7"):
        setting("network", "false" if option == "6" else "true")
    else:
        raise SystemExit("취소했습니다.")
    return source


def main():
    os.chdir(ROOT)
    before = CONFIG.read_text(encoding="utf-8")
    print("Causal Notes · 홈 설정\n")
    for key, label in MENU.items():
        print(key, " ", label)
    print("\n한 번에 하나씩 적용합니다. 발행 전에는 이 Mac에서만 바뀝니다.")
    option = input("변경할 번호를 입력하세요. 빈칸은 취소  ").strip()
    after = rewrite(before, option)
    if after == before:
        print("이미 적용된 설정입니다.")
        return
    archive = ROOT / ".local" / "settings"
    archive.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=archive) as tmp:
        candidate = Path(tmp) / "hugo.toml"
        candidate.write_text(after, encoding="utf-8")
        subprocess.run([ROOT / "scripts/hugo", "--config", candidate, "--destination", Path(tmp)/"site",
                        "--minify", "--quiet"], check=True)
        if CONFIG.read_text(encoding="utf-8") != before:
            sys.exit("편집 중인 설정이 바뀌어 적용하지 않았습니다.")
        backup = archive / (datetime.now().strftime("%Y%m%d-%H%M%S-%f") + ".toml")
        backup.write_text(before, encoding="utf-8")
        candidate.replace(CONFIG)
    print(f"\n적용했습니다. {MENU[option]}\n이전 설정은 {backup.relative_to(ROOT)}에 보관했습니다.")
    print("미리보기.command로 확인한 뒤 발행.command에서 hugo.toml을 선택하세요.")


if __name__ == "__main__":
    try:
        main()
    except (KeyboardInterrupt, EOFError):
        print("\n취소했습니다.")

#!/bin/zsh
cd "$(dirname "$0")" || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
python3 scripts/notes.py preview "$@"
result=$?
if [[ -t 0 && ( $result -ne 0 || "$#" -eq 0 ) ]]; then
    printf "\nEnter 키를 누르면 종료합니다. "
    read -r answer
fi
exit "$result"

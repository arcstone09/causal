# do(x) 댓글과 방문 수 관리

글은 GitHub Pages에 그대로 올라갑니다. Supabase에는 방문 집계와 반응, 댓글만 저장합니다. 새 글을 쓸 때 Supabase 설정을 바꿀 일은 없습니다.

## 내 방문 제외

[이 브라우저에서 제외](https://arcstone09.github.io/causal/en/#exclude-visits)를 열면 하단의 **Exclude visits from this browser**에 체크됩니다. 그날 이미 셌던 이 브라우저의 방문도 취소합니다. 다른 기기, 다른 브라우저나 별도 프로필에서는 각각 설정하세요. 사이트 데이터를 지우면 다시 설정해야 합니다. 해제하려면 하단의 **Today · Total**을 눌러 체크를 풉니다.

**Today**는 한국 시간 하루 동안 방문한 서로 다른 브라우저 수입니다. **Total**은 집계 시작 후 날짜별 수를 더합니다. 한 사람이 이틀 방문하면 누적 2회입니다. 로그인, IP 주소, 기기 지문으로 개인을 식별하지 않으므로 실제 인원과 다를 수 있습니다.

## 댓글 관리

[do-x-blog의 SQL Editor](https://supabase.com/dashboard/project/mwcbpmngzcejlrngdqxd/sql/new)를 엽니다. 아래 쿼리로 최근 댓글 50건의 번호와 글 주소, 이름, 내용, 작성 시각을 확인합니다.

```sql
select id, article, nickname, message, created_at at time zone 'Asia/Seoul' as posted_kst
from dox.comments
order by id desc
limit 50;
```

삭제할 글의 주소와 댓글 번호를 모두 확인하세요. 아래 예시에서 `graphical-model-01`과 `0`을 확인한 값으로 바꿔 실행하면 해당 댓글 한 건을 삭제합니다. 삭제한 댓글은 사이트에서 복구할 수 없습니다.

```sql
delete from dox.comments
where article = 'graphical-model-01' and id = 0
returning id;
```

## 저장 범위

- 방문 집계는 브라우저가 매일 새로 만든 임의 값으로 중복을 확인합니다. DB에는 해시만 저장합니다. 한국 시간으로 날짜가 바뀐 뒤 첫 방문 집계 또는 제외 요청이 들어오면 과거 방문 식별값을 지웁니다. 일별 합계는 유지합니다.
- 이름과 댓글은 누구나 읽을 수 있습니다. 반응을 누르거나 댓글을 쓸 때만 글별로 다른 작성자 키를 브라우저에 만듭니다. 서버는 해시로 본인 여부를 확인합니다. 키를 공유하거나 공개하지 마세요.
- 반응은 한 브라우저에서 종류별로 한 번씩 선택하고 다시 누르면 취소합니다. 댓글은 1,500자까지 받고 연속 등록과 중복을 제한합니다. 댓글에 쓴 HTML은 텍스트로 표시합니다.
- 방문 제외는 방문 수에만 적용됩니다. 사이트 하단에서 제외해도 반응과 댓글을 쓸 수 있습니다.

## 설정과 배포

- [Hugo 설정](../hugo.toml)의 `[params.community]`에 있는 `endpoint`는 공개 함수 주소입니다. 빈 문자열로 바꾸고 발행하면 방문 표시와 댓글이 모두 꺼집니다. 저장된 데이터는 남습니다. `preview`는 로컬 미리보기용이며 기본값은 비어 있습니다.
- DB 정의는 [마이그레이션](migrations/20261231000100_dox.sql), 요청 검증은 [Edge Function](functions/dox/index.ts), 브라우저 동작은 [community.js](../assets/js/community.js)에 있습니다. SQL과 함수는 Supabase에 별도로 배포합니다. GitHub Pages의 빌드는 사이트 파일만 갱신합니다.
- 함수는 `https://arcstone09.github.io`에서 보낸 요청을 처리합니다. 새 도메인을 쓰게 되면 함수에 지정한 출처도 갱신하세요. 브라우저에는 DB 비밀번호, 관리 API 토큰, 서버 키를 넣지 않습니다.

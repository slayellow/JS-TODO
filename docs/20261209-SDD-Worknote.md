# Worknote 소프트웨어설계기술서 (SDD)

| 문서번호 | 버전 | 작성일 | 작성자 | 시스템 |
|---|---|---|---|---|
| WN-SDD-001 | 1.0 | 2026-12-09 | JSHONG | Worknote |

개정 이력
| 버전 | 일자 | 변경 내용 | 작성자 |
|---|---|---|---|
| 0.1 | 2026-12-09 | 최초 작성 (1단계: 업무용 Windows PC판) | JSHONG |
| 0.2 | 2026-12-09 | 검토 반영: 로그오프 저장, 조합 음절 되살림·조합 중 단축키(DD-35), 망 차단 오라클·계층 보강, 데이터 폴더 거부, REQ-68~74 추적; 사용자 답변: 반복 일정 제외, 주제 페이지 표·이미지 | JSHONG |
| 1.0 | 2026-12-10 | 승인 (Level 0 기준선). 0.2 이후 검토·최종 검증 반영: 표·이미지 편집기 설정과 저장 속성(DD-10, IF-05), 표 붙여넣기 한도 검사(DD-28), 이미지 받기·저장·정리·제공(DD-34, DD-26), 네트워크 위치 파일의 복원·수동 복사(DD-07), 복구 화면의 버전 읽기(DD-03), §7 외부 사실 5건 추가 | JSHONG |

## 1 개요 (Scope)
### 1.1 식별 (Identification)
| 항목 | 내용 |
|---|---|
| CSCI 이름 | Worknote 데스크톱 앱 (화면 이름 '업무노트') |
| 약어 · 식별번호 | WN · WN-CSCI-01 |
| 버전 | 1단계 0.x, 첫 정식판 1.0 |
| 저장소 | https://github.com/slayellow/JS-TODO (공개) |

### 1.2 시스템 개요 (System overview)
한 사람이 쓰는 업무 노트다. 오늘 한 일을 적고, 할 일을 우선순위별로 관리하고, 일정을 달력으로 보고, 간단한 주제 페이지를 쓰고, 바탕화면 위젯으로 할 일을 본다. 1단계는 외부 클라우드 서비스를 쓸 수 없는 업무용 Windows PC에서 네트워크 없이 동작하는 단독 앱이고, 관리자 권한 없이 사용자 계정에 설치한다. 개인 기기 동기화(2단계)는 이 설계에 넣지 않고 자료 구조만 대비한다(DD-05, DD-33).

### 1.3 문서 개요 (Document overview)
§3 전반 설계 결정, §4 아키텍처 설계, §5 상세 설계(모듈 문서 인덱스). 보안 등급 일반.
공개 저장소에 두므로 업무 내용과 회사를 짐작할 수 있는 정보를 쓰지 않는다. 설계가 기대는 외부 사실과 그 1차 출처는 §7 에 모았다. 결정마다 '버린 대안'에 이유를 적어, 저장소 밖 조사 기록 없이 읽히게 했다.

## 2 참조 문서 (Referenced documents)
| 번호 | 제목 | 버전 | 일자 | 출처 |
|---|---|---|---|---|
| WN-SRS-001 | Worknote 소프트웨어요구사항명세서 | 1.0 | 2026-12-10 | `docs/20261209-SRS-Worknote.md` |
| WN-STP-001 | Worknote 소프트웨어통합시험계획서 | 1.0 | 2026-12-10 | `docs/20261209-STP-Worknote.md` |
| spike-0.0.3 | 업무용 PC 확인용 시험판 (버릴 코드. 창·트레이·입력 패턴의 출처) | 0.0.3 | 2026-12-09 | `spike/ime-check/` |
| DI-IPSC-81435 | MIL-STD-498 SDD DID | – | – | – |

## 3 CSCI 전반 설계 결정 (CSCI-wide design decisions)
CSCI 전체에 걸치는 결정. 모듈 하나에만 해당하면 모듈 문서 §2 로.

### 3.1 일반 설계 결정
| ID | 결정 | 이유 | 버린 대안 | 영향 REQ |
|---|---|---|---|---|
| DD-01 | 실행 환경은 Electron 45.x. 업무용 PC 점검(SRS REQ-41·REQ-67)을 통과한 45.x 패치를 정확한 버전으로 고정한다(`^`·`~` 없음, 현재 45.6.1). 45 지원 종료(2027-04-27 예정) 전에 다음 메이저로 올리고, 올릴 때는 한글 입력 자동 시험(STP TP-08)과 업무용 PC 점검을 통과해야 한다 | 위젯·트레이·로그인 시작·관리자 없는 사용자 설치가 모두 성숙했다. 시안 B 의 HTML/CSS 를 그대로 쓴다. Chromium 의 한글 입력이 업무용 PC 에서 확인됐다(시험판 0.0.3). SQLite·FTS5 가 내장돼 있다 | Tauri 2: WebView2 의 한국어 입력 버그가 열려 있고(WebView2Feedback #5808·#5809), 같은 앱의 두 창 사이에서 입력기가 떨어지는 버그(#5799)가 메인 창 + 위젯 구조와 겹친다. Flutter: Windows TextField 한글 음절 누락(flutter #189491), 다중 창 실험 단계. Qt 6: 블록 편집기를 직접 만들어야 하고 CJK 입력 버그·라이선스 부담. .NET(MAUI·Avalonia·Uno): 위젯·트레이 별도 연동, Avalonia 의 한국어·두 번째 창 입력 버그. 네이티브 분리(SwiftUI + WinUI): UI 코드 두 벌. Compose Multiplatform: 직접 그리는 입력 칸의 한국어 버그, JVM 메모리. React Native: Windows 입력기 지원이 늦게 들어옴. PWA 단독: 위젯·트레이·로그인 시작이 없음 | REQ-21 ~ REQ-26, REQ-38 ~ REQ-40, REQ-57, REQ-62, REQ-63 |
| DD-02 | main 프로세스가 DB, 파일, OS 연동을 혼자 맡는다. 렌더러(메인 창, 위젯)는 sandbox 안의 화면만 맡고, preload 가 내보내는 형식 있는 호출 API(IF-01)로만 main 에 요청한다. main 은 쓰기가 끝나면 모든 창에 변경 알림(IF-02)을 보내고, 렌더러는 보이는 화면의 자료를 다시 조회한다. 하루 글의 편집기는 오른쪽 패널 하나다. 기록 탭은 오늘을 읽기 전용으로 보이고 오른쪽 패널에 초점을 준다. 그래서 같은 날 글을 두 편집기가 동시에 저장하지 않는다 | 쓰는 쪽이 하나라 잠금 경합이 없다. 렌더러가 Node 에 닿지 않는다(REQ-51). 다시 조회 방식이면 창 사이 상태 동기화 코드가 필요 없다 | 렌더러 IndexedDB(백업·복원·검색이 Chromium 프로필에 묶임), DB 전용 utilityProcess(이 규모에서 이득 없음), 창 사이 상태 공유 라이브러리 | REQ-04, REQ-15, REQ-21, REQ-31, REQ-51 |
| DD-03 | 저장은 Electron 내장 Node 의 `node:sqlite` `DatabaseSync` 쓰기 연결 하나와, 기동 때 `user_version` 을 읽고 종료 때까지 공유 잠금을 쥐는 읽기 전용 연결 하나(§4.2). 읽기 전용 연결은 `timeout` 5000 ms 만 주고 `user_version` 과, SM-04 화면에 보일 `meta.last_app_version`(읽지 못하면 '알 수 없음') 읽기 말고는 쓰지 않는다(끝나지 않은 문장이 남으면 checkpoint 가 막힌다). 질의·쓰기·`backup()` 원본은 쓰기 연결만 쓴다(원본이 아닌 연결이 쓸 때마다 `backup()` 이 처음부터 다시 복사한다). 쓰기 연결을 열 때 `journal_mode=WAL`(반환값이 'wal' 인지 확인), `synchronous=FULL`, `foreign_keys=ON`, `timeout` 5000 ms, defensive 켬(기본값). macOS 는 `checkpoint_fullfsync=ON` 을 더한다. 모든 쓰기는 `BEGIN IMMEDIATE … COMMIT` 도우미(예외면 ROLLBACK)로 감싸고, 사용자 동작 하나 = 트랜잭션 하나(이미지 넣기는 이미지마다 `assets.put` 하나와 `pages.save` 하나, DD-34). 질의는 main 스레드에서 동기로 돌리고 값은 항상 매개변수로 묶는다. 연결은 §4.2 종료 흐름의 STORE.close 에서 직접 닫는다(GC 에 맡기지 않음): SM-04 가 아니면 쓰기 연결의 `wal_checkpoint(TRUNCATE)` → 쓰기 연결 → 읽기 전용 연결 순서, SM-04 면 checkpoint 없이 같은 순서(쓰기 연결은 SM-04 에 들어갈 때 이미 닫혀 있다). `node:sqlite` 는 Node 24 에서 Stability 1.2(RC)라 semver 밖이므로, DD-01 의 정확한 고정과 Electron 을 올릴 때의 스모크 시험(열기·이전·FTS·백업)으로 막는다 | 네이티브 모듈이 없어 Electron 을 올려도 다시 빌드할 것이 없다. 내장 SQLite 3.54.1 은 FTS5·trigram 을 갖고, WAL 리셋 손상 버그(3.51.2 이하)가 고쳐진 판이다. WAL + FULL 은 앱 강제 종료와 전원 차단 모두에서 커밋된 변경을 지킨다. 쓰기 트랜잭션을 IMMEDIATE 로 시작하면 읽기→쓰기 잠금 승격에서 생기는 BUSY 가 없다 | better-sqlite3(Electron ABI 마다 다시 빌드), sql.js/wasm(DB 전체를 메모리에 두고 통째로 씀), JSON 파일(여러 기록의 원자적 저장·검색 없음), IndexedDB | REQ-18, REQ-31, REQ-32, REQ-36, REQ-59, REQ-60, REQ-69 |
| DD-04 | 스키마 이전: `PRAGMA user_version` 이 스키마 버전이다. 기동 때 먼저 읽기 전용으로 열어 버전만 읽고, 앱이 아는 것보다 크면 쓰지 않고 SM-04 로 간다. 작으면 이전 전 사본(DD-07)을 만든 뒤 `foreign_keys=OFF` → `BEGIN IMMEDIATE` → 밀린 단계 전부 → `foreign_key_check` → `user_version` 갱신 → `COMMIT` → `foreign_keys=ON`. 하나라도 실패하면 ROLLBACK 하고 SM-04. ALTER TABLE 로 안 되는 변경은 SQLite 12단계 재작성(새 표 → 복사 → 삭제 → 이름 변경)으로 하고 `writable_schema` 는 쓰지 않는다(defensive 가 막음). `meta.last_app_version` 에 마지막으로 쓴 앱 버전을 남긴다. 업무용 PC 첫 실사용 판(SRS §6 가정 A9)에서 `user_version` 1 을 고정하고, 그 뒤로 판마다 고정 DB(`test/fixtures/db/v<N>.db`)와 이전 시험을 둔다 | 밀린 단계를 한 트랜잭션에 넣어야 실패해도 이전 상태 그대로다(REQ-35). `user_version` 쓰기는 트랜잭션과 함께 커밋·롤백된다 | 단계마다 트랜잭션(실패 시 중간 버전이 남음), 이전 도구 라이브러리 | REQ-35, REQ-36 |
| DD-05 | 식별자·시각: 모든 기록 표는 `id INTEGER PRIMARY KEY`(이 PC 안에서만 쓰는 번호. API 와 검색 색인의 rowid)와 `uid TEXT UNIQUE`(`crypto.randomUUID()`, 2단계 동기화용)를 가진다. `created_at`·`updated_at` 은 UTC 밀리초 INTEGER, `deleted_at` 은 NULL 또는 UTC 밀리초. 날짜만 있는 값(마감일, 일정 날짜, 업무일지 날짜, 만든 날 `created_day`, 완료한 날 `done_day`)은 그 순간의 지역 날짜 `'YYYY-MM-DD'`, 시각은 `'HH:MM'` 텍스트. 사용자 텍스트는 저장·검색 전에 NFC 로 정규화한다 | 정수 rowid 별칭은 VACUUM 뒤에도 바뀌지 않아 외부 내용 FTS 색인이 어긋나지 않는다. 2^53 을 넘는 rowid 에서 생기는 `run()` 오류(nodejs/node#66464)를 피한다. 업무일지는 '그날 한 일'이므로 완료한 날을 그때의 날짜로 고정한다 | TEXT UUID 기본 키만 두기(암시 rowid 는 VACUUM 때 바뀔 수 있음), UUIDv7, 시간대 라이브러리 | REQ-03, REQ-06, REQ-09, REQ-15, REQ-20, REQ-65 |
| DD-06 | 삭제·되돌리기: 할 일·일정·페이지는 `deleted_at` 으로 숨긴다. 되돌리기는 NULL 로 되돌리는 것이다. 페이지 휴지통 = 삭제 표시된 페이지, 영구 삭제는 행을 지운다(검색 색인은 트리거가 지움). 렌더러는 창마다 최근 목록 동작 20개의 역동작을 들고 있다가 Ctrl+Z 와 5초 '되돌리기'로 실행한다. 편집기 안의 Ctrl+Z 는 편집기 자체의 되돌리기다 | 되돌리기가 값 하나를 되돌리는 일로 끝나고, 같은 표시가 2단계 동기화의 삭제 표시도 된다 | 별도 휴지통 표, main 쪽 되돌리기 기록 | REQ-03, REQ-05, REQ-09, REQ-17 |
| DD-07 | 백업·복원: 사본은 `node:sqlite` 의 `backup()`(libuv 스레드풀에서 페이지 단위 복사, main 스레드를 막지 않음)으로 임시 이름에 만들고, worker_thread 의 별도 연결에서 `quick_check` 가 통과하면 이름을 바꾼다. 백업 파일을 검사하는 연결(이 검사와 아래 복원 검사)은 데이터 폴더 안 파일만 `file:` URL 에 `immutable=1` 을 붙여 읽기 전용으로 연다(Node 내장 SQLite 는 URI authority 를 받지 않아 UNC 경로의 `file://서버/…` 를 'invalid uri authority' 로 거부하므로, 네트워크 위치의 파일은 SQLite 로 직접 열지 않는다): `backup()` 결과는 머리글이 WAL 이지만 내용이 본 파일에 다 있고, 보통 읽기 전용 연결은 옆에 `-wal`·`-shm` 을 만든 뒤 닫을 때 지우지 못한다(§7). 일일 사본은 기동 때, 그리고 켜져 있는 동안 main 의 1시간 타이머·`resume`·`unlock-screen` 때 그날 사본이 없으면 만들고(SM-04 에서는 만들지도 정리하지도 않는다), 이전 직전에도 사본을 만든다. 자동으로 지우는 것은 일일 사본뿐이며 최근 N개(기본 14, REQ-45)를 남긴다. 수동 사본은 `backups/` 의 임시 이름에 같은 방식으로 만들어 검사한 뒤, 사용자가 고른 폴더에 `-manual` 이름(IF-06)으로 복사하고 임시 파일을 지운다. 수동 사본·복원의 `dialog.showSaveDialog`·`showOpenDialog` 의 `defaultPath` 는 로컬 `<데이터 폴더>/backups` 다. 복원은 고른 파일을 먼저 데이터 폴더의 임시 이름으로 복사하고, 그 사본을 읽기 전용으로 열어 `quick_check`, `meta.app_id = 'worknote'`, `user_version` ≤ 앱 버전을 확인 → 현재 DB 사본(`-before-restore`. SM-04 에서는 손상된 DB 를 `backup()` 이 열지 못할 수 있으므로 연결을 다 닫은 뒤 본 파일과 `-wal` 을 같은 이름 짝으로 파일 복사) → 복원 표식 파일 기록 → 연결 닫기(§4.2 STORE.close 순서) → `worknote.db-wal`·`-shm` 지우기(읽기 전용 연결 때문에 닫아도 지워지지 않고, 남은 프레임은 다음에 열 때 새 파일 위에 다시 적용된다. 그 내용은 위 사본에 있다) → 교체(검사한 임시 사본의 이름 바꾸기) → `app.relaunch()` 순서다. 다음 기동 때 표식이 남아 있으면 DB 를 열기 전에(§4.2 기동 3단계) 새 DB 를 같은 검사로 보고, 실패하면 `worknote.db-wal`·`-shm` 을 지우고 보관한 사본(SM-04 의 짝이면 본 파일과 `-wal` 둘 다)으로 되돌린다. 살아 있는 DB 파일은 파일 복사하지 않는다 | WAL DB 를 파일 단위로 복사하면 -wal 과 어긋나 손상될 수 있고, macOS 에서는 같은 파일의 fd 하나를 닫는 순간 프로세스의 잠금이 풀린다. 검사를 worker 에서 하면 기준 크기(360 MB) 사본에서도 화면이 멈추지 않는다. 대화상자의 처음 위치가 로컬이면 문서 폴더가 서버로 리디렉션돼 있어도 그곳에서 열리지 않는다. 고른 파일을 먼저 데이터 폴더로 복사해 검사하면 네트워크 위치의 파일도 같은 방식으로 검사되고, 검사한 바이트가 그대로 교체에 쓰인다 | `VACUUM INTO`(main 스레드를 막고, 중단되면 불완전 파일), 파일 복사, 외부 백업 도구에 맡기기 | REQ-33, REQ-34, REQ-42, REQ-45, REQ-69 |
| DD-08 | 데이터 폴더: 기본 Windows `%LOCALAPPDATA%\Worknote`, macOS `~/Library/Application Support/Worknote`, `--data-dir` 로 바꾼다. 안에 `worknote.db`, `backups\`, `logs\`, `diag\`(망 기록 점검 파일), `profile\`(Chromium 프로필. ready 전에 `app.setPath('userData', …)`)을 둔다. 단일 실행 잠금은 프로필 기준이라 `--data-dir` 이 다르면 따로 뜬다(시험 격리에 쓴다). 데이터 폴더 경로가 `\\`, `//`, `\\?\UNC\`, `\\.\` 로 시작하거나 설치 폴더 안이면, 그 경로에 파일 시스템 호출을 하기 전에 거부하고 안내 뒤 종료한다. 매핑된 네트워크 드라이브 문자는 네이티브 호출 없이 가릴 수 없어 한계로 둔다 | 로밍 프로필·폴더 리디렉션은 `%APPDATA%`(Roaming)를 서버와 오가게 할 수 있고, SQLite WAL 은 네트워크 파일 시스템에서 깨진다. 네트워크 경로의 파일 I/O 는 그 자체가 앱이 시작하는 망 통신이기도 하다(REQ-42). 설치 폴더(`%LOCALAPPDATA%\Programs\…`)와 떨어져 있어 업데이트·제거가 건드리지 않는다. 설치 폴더 안은 업데이트·제거가 폴더째 지운다(§7) | Electron 기본 userData(`%APPDATA%`), 문서 폴더(리디렉션·클라우드 동기화 가능) | REQ-24, REQ-37, REQ-44 |
| DD-09 | 화면 기술: React(설계 시점 최신 안정판, 정확히 고정) + TypeScript strict(`any` 금지). UI 라이브러리 없이 시안 B 의 토큰(oklch 색, 글자 12/13.5/15/17/19/21.5 px, 동작 120/180 ms `cubic-bezier(0.16,1,0.3,1)`)을 CSS 변수로 쓴다. 글꼴 IBM Plex Sans KR 400/500/600 과 Nanum Gothic Coding 을 앱에 넣는다(OFL). 한글을 받는 한 줄 입력은 비제어(uncontrolled) `<input>` 으로 두고 제출할 때 `value` 를 읽는다. 두 창은 출처를 나눈다: `app://main/`, `app://widget/` | 시안을 그대로 옮긴다. 제어 입력은 조합 중에 값을 다시 써서 입력기 상태를 깰 수 있다. Chromium 의 확대 배율은 출처 단위라, 출처를 나눠야 창별 확대(REQ-49)가 된다 | Vue·Svelte(개발 규칙의 GUI 스택 밖), UI 키트(시안과 다른 모양), 글꼴 CDN(네트워크 금지) | REQ-01, REQ-02, REQ-27, REQ-38, REQ-49, REQ-64, REQ-73 |
| DD-10 | 편집기: Tiptap 3.35.2(`@tiptap/react` 포함, 전 패키지 같은 판)와 prosemirror-view 1.44.2 를 pnpm overrides 로 정확히 고정한다. 허용 노드는 업무일지 = 문단, 글머리 목록, 체크리스트 / 주제 페이지 = 그것에 제목 1~3, 번호 목록, 코드 블록, 표, 이미지를 더한 것. 주제 페이지 편집기에는 `@tiptap/extension-table`(`TableKit.configure({table:{resizable:false}, tableHeader:false, tableCell:false})` 에 `TableHeader`·`TableCell` 을 `extend` 해 따로 등록한다. TableKit 옵션으로는 칸 내용을 바꿀 수 없다. 칸 내용은 `paragraph+`, `align` attr 는 `addAttributes` 에서 빼고, `colwidth` 는 HTML 에서 읽지 않는다(`parseHTML` 이 null))와 `@tiptap/extension-image`(`extend` 해 등록. 블록, `inline:false`, `allowBase64:false`, HTML 해석 규칙은 `img[src^="app://asset/"]` 만, Markdown 입력 규칙 끔(`addInputRules` 가 빈 목록), `width`·`height` attr 는 `addAttributes` 에서 뺌, `HTMLAttributes:{loading:'lazy', decoding:'async'}`)를 같은 3.35.2 로 넣고, prosemirror-tables 1.8.5 도 overrides 로 고정한다. 마크는 굵게, 기울임, 인라인 코드, 링크. 저장 형식은 IF-05. Link 는 `openOnClick:false`, `autolink` 켬, 허용 scheme http·https 이고, Ctrl+클릭만 DD-32 경로로 넘긴다 | 시험판의 이 조합으로 업무용 PC(Windows)에서 편집기 문단 Enter(E1, 첫 시도는 Enter 누른 횟수가 하나 많게 세어져 실패로 기록됐으나 글은 맞음), 체크리스트 Enter(E2), 조합 중 Backspace(E3), 같은 칸 클릭(E5)이 통과했다. StarterKit 의 Link(autolink 켬)는 시험판에도 켜져 있었다. 다른 창 클릭(E4)은 DD-20. Chrome/macOS 에서 조합 중 Backspace 가 조합을 취소하는 문제(Tiptap #8626, prosemirror-view 1.42.7 이후)가 이 pin 에서 해결됐는지는 확인되지 않아, macOS 개발 기기 점검(TP-08)으로 본다. 판을 올릴 때마다 TP-08 을 다시 돈다. 위험: `@tiptap/react` 와 제목·코드 블록·번호 목록 안 입력은 시험판에서 쓰지 않았다 — TP-08 자동 곱집합(입력 위치)과 업무용 PC 점검으로 본다. 표 칸 안 입력과 이미지 노드 선택도 시험판에서 쓰지 않았다(TP-08 입력 위치 '표 칸', TP-03) | Lexical·Slate·BlockNote(한글 검증 없음), contenteditable 직접 구현, Markdown 원문 편집 | REQ-14, REQ-16, REQ-19, REQ-39, REQ-58, REQ-63, REQ-70 |
| DD-11 | 빌드·패키징: esbuild 하나로 묶음 5개를 만든다 — `main.js`(CJS, node24, `electron`·`node:*` 외부), `preload.js`, `worker.js`, `main-window.js`·`widget.js`(IIFE, chrome156). npm 패키지는 전부 devDependencies 로 두고 묶음에 넣어, 설치본에는 node_modules 가 없다. 형식 검사 `tsc --noEmit`, 린트 ESLint + typescript-eslint. electron-builder 26.18.x 설정: `allowMissingDependencies:false`, `publish:null`(CLI 도 `--publish never`), `appId` 'local.worknote.app'·`productName` 'Worknote' 첫 릴리스 전 고정, win 대상 `nsis`(nsis-web 아님)·`zip`, nsis `oneClick:true`·`perMachine:false`·`packElevateHelper:false`·`deleteAppDataOnUninstall:false`·`differentialPackage:false`, `include: build/installer.nsh`(설치 때 NSIS System 플러그인으로 `WerAddExcludedApplication("Worknote.exe", FALSE)` 를 불러 WER 제외를 사용자 범위(HKCU)에 등록하고, 업데이트가 아닌 제거 때 `WerRemoveExcludedApplication` 으로 지운다. 레지스트리 값 형식을 직접 쓰지 않는다. 제거 때 로그인 등록 값 삭제, 실행 중 확인은 빈 매크로로 PowerShell 을 부르지 않음). 퓨즈는 DD-30. pnpm 11 은 package.json `packageManager` 로 고정하고, overrides 와 설치 스크립트 허용(allowBuilds)은 `pnpm-workspace.yaml` 에 둔다(pnpm 11 은 package.json 의 `pnpm` 필드를 읽지 않음). 릴리스 노트는 SRS REQ-74 의 항목을 담고, 릴리스 점검표(REQ-63)와 함께 REQ-74 수용 기준으로 점검한다 | 설치본에 의존성 폴더가 없으면 electron-builder 의 pnpm 의존성 수집 회귀(26.x 에서 production 의존성을 조용히 빠뜨린 적이 여러 번)가 영향을 못 준다. `appId` 는 NSIS GUID·AUMID·로그인 등록 이름이 되고 `productName` 은 설치 폴더·시작 메뉴 이름이 되어, 바꾸면 업그레이드가 끊긴다. 빈 실행 중 확인 매크로는 시험판에서 업무용 PC 설치가 통과한 구성이다(대가: 설치 전에 트레이에서 종료). WER 제외: Electron 은 모든 프로세스에서 `SEM_NOGPFAULTERRORBOX` 를 지우고, `crashReporter.start()` 를 부르지 않으면 충돌이 WER 로 간다(Electron 45.6.1 `shell/common/node_bindings.cc`, `shell/app/electron_main_delegate.cc`) | electron-vite·Vite(개발 서버 불필요, 설정 증가), webpack, tsc 출력 + node_modules 동봉, Electron Forge | REQ-37, REQ-42, REQ-61, REQ-62, REQ-66, REQ-74 |
| DD-12 | 시험 도구: 단위 시험은 `node:test` + `node:assert` 를 Electron 45 와 같은 Node 24.23.0(`.nvmrc`, CI 고정)에서 TypeScript 형식 제거(type stripping)로 바로 돌린다(tsconfig `erasableSyntaxOnly`, `allowImportingTsExtensions`). 화면·창·입력 시험은 `@playwright/test` 1.65.2(정확히 고정)의 `_electron` 으로 패키지 전 앱을 `--data-dir=<임시 폴더>` 로 띄워서 한다. 한글 조합은 창마다 CDP 세션으로 `Input.imeSetComposition`(조합) → `Input.insertText`(확정), Windows 입력기의 순서는 `Input.dispatchKeyEvent` rawKeyDown `windowsVirtualKeyCode:229`, `key:'Process'` 로 흉내 낸다. 도우미는 한 파일이고 전송 함수 `send(method, params)` 만 받는다. Playwright 는 모든 창을 '초점 있음'으로 흉내 내므로 blur·focus 에 걸린 시험은 `Emulation.setFocusEmulationEnabled({enabled:false})` 로 끈다. 망 오라클은 `--log-net-log` 파일(DD-24). 패키지 된 설치본은 퓨즈 때문에 Playwright 가 붙지 못하므로 CI Windows 설치본 시험과 업무용 PC 점검(STP)으로 본다 | `node:test` 는 의존성이 없고, `node:sqlite` 를 앱과 같은 SQLite 3.54.1 로 시험한다. Playwright 의 Electron 지원은 '실험' 표시지만 오래 깨지지 않았고, 정확한 고정과 Electron 을 올릴 때의 스모크 시험으로 막는다. CDP 조합 흉내는 OS 입력기 층을 거치지 않으므로 실제 입력기는 사람이 본다(STP) | Vitest(의존성 추가, 이 규모는 node:test 로 충분), WebdriverIO(더 무겁고 IME API 없음, 같은 퓨즈 조건), 시험판의 앱 안 CDP 실행기(시험 코드가 제품에 섞임) | REQ-38 ~ REQ-43, REQ-61, REQ-62 |
| DD-13 | 오류 처리: main 의 IPC 처리기는 예외를 밖으로 던지지 않고 `{ok:true, data}` 또는 `{ok:false, code, message}` 를 돌려준다. code 는 `VALIDATION`·`FORBIDDEN`·`NOT_FOUND`·`CONFLICT`·`DB_BUSY`·`DB_FULL`·`DB_IO`·`DB_CORRUPT`·`INTERNAL`. `VALIDATION` 에는 렌더러가 나눠 처리할 이유를 `reason` 으로 붙일 수 있다(IF-01 의 `assets.put`·`pages.save`. `reason:'asset'` 이면 없거나 정리된 uid 목록 `uids` 도 붙인다). SQLite 오류는 `errcode & 0xff` 로 나눈다(5 BUSY, 6 LOCKED, 10 IOERR, 11 CORRUPT, 13 FULL, 26 NOTADB). message 는 화면에 보일 한국어 한 줄이며 사용자 내용을 넣지 않는다. 렌더러는 해당 입력 옆이나 상태 표시줄에 보인다. 자동 저장 실패는 1, 2, 4 … 60초 간격으로 다시 시도한다(최대 1분 간격, SRS 3.2.7 REQ-31 예외와 같음). 크기 초과(`VALIDATION`)는 다시 시도하지 않는다(DD-27) | IPC 경계에서 예외가 직렬화되며 내용이 새는 일을 막고, 화면 쪽 분기를 code 하나로 끝낸다 | 예외를 그대로 넘기기, 오류 클래스 계층 | REQ-18, REQ-28, REQ-31, REQ-50, REQ-51, REQ-69, REQ-72 |
| DD-14 | 로깅: main 의 로거 하나만 파일에 쓴다. `<데이터 폴더>/logs/worknote-YYYYMMDD.log`, 7일 보관, 수준 error·warn·info. 한 줄 = 시각, 수준, 모듈, 사건 코드, 숫자(id, 건수, 소요 ms). 렌더러 오류는 `app.reportError({code, where})` 로만 넘긴다. 형식은 DD-29 를 지킨다 | 한 곳에서 써야 내용 비노출(REQ-50)을 시험 하나로 확인할 수 있다 | 렌더러 console 수집, 로깅 라이브러리 | REQ-50 |
| DD-15 | 설정: 사용자 설정과 창 위치는 같은 DB 의 `setting` 표(키 → JSON)에 둔다. 허용 키·범위는 공유 코드 한 곳에서 정의하고 main 이 검사한다. 설정 파일은 없다. 명령줄 인자는 `--data-dir`, `--login` 둘. 로그인 시 시작은 `setting` 표에 두지 않는다. OS 로그인 항목이 원본이다(DD-18) | 백업·복원이 파일 하나로 끝난다 | JSON 설정 파일, electron-store | REQ-45 ~ REQ-47, REQ-49 |
| DD-16 | 날짜·시각 갱신: 렌더러가 다음 분 경계에 맞춘 타이머로 '오늘'과 '지금'을 다시 계산하고, main 은 `powerMonitor` 의 `resume`·`unlock-screen` 때 모든 창에 `clock:poke`(IF-02)를 보내 즉시 다시 계산하게 한다. 날짜가 바뀐 것을 알아챈 때(분 타이머 또는 `clock:poke`) 오늘 한 일 편집기에서 조합 중이거나 입력 중(마지막 키 입력 뒤 아직 저장 전)이면 이전 날짜를 유지하고, 유지를 시작한 뒤의 저장·blur·창 숨김·`resume`·`unlock-screen` 중 먼저 오는 때 놓는다. 유지하는 동안 머리말에 편집 중인 날짜를 보인다 | 타이머 하나와 알림 하나로 REQ-13 의 경우를 모두 덮는다. 입력 중에 글이 다른 날짜로 바뀌지 않는다 | 초 단위 폴링, main 의 시각 방송 | REQ-06, REQ-07, REQ-10, REQ-13 |
| DD-17 | 공휴일: 배포 시점에 월력요항으로 발표된 해의 공휴일(대체공휴일 포함)을 공유 코드의 표로 앱에 넣는다. 표를 넘는 해는 공휴일 없이 보이고 정보 화면에 표의 마지막 해를 보인다. 표 갱신 = 새 릴리스 | 네트워크 없이 맞는 값. 음력 공휴일과 대체공휴일 규칙을 코드로 계산하면 발표와 어긋날 수 있다 | 음력 계산 라이브러리, 공공 API(네트워크) | REQ-11, REQ-12 |
| DD-18 | 창·트레이 수명: 메인 창 닫기(X)와 위젯 닫기(Alt+F4)는 숨기기이고, 종료는 트레이 '종료'와 OS 세션 종료뿐이다. 시작 때 `app.setAppUserModelId(appId)` 로 설치 바로가기와 같은 ID 를 쓴다. 기동 때 위젯과 메인 창을 모두 만들고 `--login` 이면 메인 창은 숨긴 채 둔다(다시 열 때 즉시). 위젯은 폭 300, `frame:false`, `resizable:false`, `minimizable:false`, `maximizable:false`, `fullscreenable:false`, `skipTaskbar:true`, Windows 는 `type:'toolbar'`(작업 표시줄·Alt+Tab 에서 빠짐), `focusable:true`(빠른 추가 입력 때문), 로그인 기동 때 `showInactive()`. '항상 위'는 `alwaysOnTop` 기본 수준('floating', 작업 표시줄 아래). 위치는 'moved' 때 `getNormalBounds()`(DIP)와 그 디스플레이의 영역·배율을 저장하고, 복원은 생성자에 x·y·크기를 넘긴 뒤 `screen.getDisplayMatching` 으로 고른 디스플레이의 작업 영역 안으로 맞춘다. 디스플레이 추가·제거·배율 변경(`display-added`·`display-removed`·`display-metrics-changed`) 때 위젯을 그 디스플레이 작업 영역 안으로 옮기고, 배율이 다른 모니터로 옮길 때는 `setPosition` 뒤 크기를 다시 준다. 트레이 아이콘에 GUID 를 주지 않는다. 로그인 시작은 사용자가 켜고 끌 때만 `setLoginItemSettings({openAtLogin, path: process.execPath, args, name:'Worknote'})` 를 부르고(args 는 `['--login']`, `--data-dir` 로 쓰는 중이면 같은 `--data-dir` 를 더함. 값 이름을 고정해 제거 프로그램이 같은 이름을 지운다), 표시는 같은 인자로 읽은 `getLoginItemSettings(...).executableWillLaunchAtLogin` 을 쓴다. 시작 표식(기동 4단계에 쓰고 메인 창 첫 로드 뒤 지움, §4.2)이 기동 때 남아 있으면 ready 전에 `app.disableHardwareAcceleration()` 을 불러 SM-06 으로 띄우고 정보 화면에 '저하 모드'를 보인다. 저하 모드에서도 첫 화면이 뜨면 표식을 지우므로 다음 기동은 보통 모드다 | Win+D 는 최소화 단추가 있는 창을 최소화한 뒤 바탕화면을 올리므로, 최소화 불가 + 맨 위 창은 남는다(업무용 PC 에서 확인). `focusable:false` 는 WS_EX_NOACTIVATE 라 키보드·입력기 입력을 못 받는다. 기동마다 로그인 등록을 쓰면 사용자가 작업 관리자에서 끈 것을 되살린다. 서명 없는 실행 파일의 트레이 GUID 는 경로에 묶여 경로가 바뀌면 아이콘 생성이 깨진다 | 위젯을 바탕화면 층에 붙이기(Electron API 로 불가), 투명 창(크기 조절·클릭 통과 제약), 위젯 지연 생성, `openAsHidden`(45.0 에서 제거) | REQ-21 ~ REQ-26, REQ-30, REQ-47, REQ-48, REQ-68 |
| DD-19 | 한글 입력 공통 규칙(IME 모듈): (1) 앱의 모든 keydown 처리기(Enter 제출, 목록 이동)는 `e.isComposing \|\| e.keyCode === 229` 이면 아무것도 하지 않는다. 조합 중 누른 단축키는 DD-35 를 따른다(조합 확정 뒤 한 번 실행). (2) 한 줄 입력의 Enter 는 기본 동작을 막고, `value` 를 trim·NFC 해 비었으면 무시, 아니면 칸을 그 자리에서 비운 뒤 제출한다(다음 조합이 시작되기 전에 비우려고). 제출이 실패하면 그 글을 칸 아래 '저장 실패 · 다시 시도' 줄에 남긴다. (3) 초안은 `input` 만이 아니라 `compositionend`·`blur` 때도 `value` 를 읽어 보관한다. (4) 같은 창 안의 단추·체크 상자는 `mousedown` 에서 `preventDefault` 해 입력 칸의 초점과 조합을 지킨다(click 은 그대로 동작). (5) win32 에서만 앱 메뉴를 없애(`Menu.setApplicationMenu(null)`) Alt 가 초점을 메뉴로 옮기지 않게 한다. macOS 는 Edit 역할만 있는 최소 메뉴(복사·붙여넣기 단축키 유지)를 둔다. 편집기 안의 조합은 ProseMirror 가 처리하고, 이 규칙은 편집기 바깥만 맡는다 | 업무용 PC 의 Microsoft 한국어 입력기에서 조합 중 Enter 는 `keydown 229 → compositionend → keydown 13` 순서로 왔고(시험판 T1), 이 규칙으로 빠른 추가 시험 T1~T5 가 모두 통과했다. 클릭·초점 이동으로 강제 확정되면 compositionend 만 오고 input 이 없을 수 있다(Chromium 41439787) | 조합 중 Enter 를 타이머로 미루기, 제어 입력 + 상태 비교 | REQ-01, REQ-05, REQ-08, REQ-27, REQ-38 ~ REQ-40 |
| DD-20 | 조합 중 창이 초점을 잃어 끝난 조합을 되살린다: IME 모듈은 `compositionend` 의 data 와 그때 선택 위치를 기억하고, 다음 틱에 칸(한 줄 입력의 값, 편집기 문서)의 그 위치에 data 가 없으면 한 번 넣는다. 이미 있으면 넣지 않는다(중복 금지). 범위(모든 칸 / 편집기만)는 업무용 PC 대조 시험(TP-08)으로 정한다 | 시험판 E4 에서 `compositionend` 는 마지막 음절(막)을 실었지만 칸에는 남지 않았다. 원인(입력기 판, Chromium, ProseMirror)이 정해지지 않아, 어느 경우에도 통하는 앱 쪽 되살림을 기본으로 둔다. 한계: `compositionend` 에 음절이 오지 않으면 되살릴 수 없다. 대조 시험 전에는 Chrome·Edge 동작을 단정하지 않는다 | 설정 안내만(원인 미확정이라 근거 없음), 창 전환 차단 | REQ-39, REQ-41 |
| DD-21 | 플랫폼 의존 코드: `process.platform` 분기는 SHELL(창 type, 트레이, 로그인 시작, 경로, 앱 메뉴)과 SEC(맞춤법 사전 차단은 win32 만 의미) 안에만 둔다. 렌더러의 유일한 분기는 단축키 수식 키(Windows Ctrl, macOS Cmd)이며 BASE 의 함수 하나에 둔다. macOS 는 개발·시험용이라 위젯 type 을 주지 않는다 | 플랫폼 차이를 찾을 곳이 둘뿐이다 | 플랫폼별 파일 복제 | REQ-27, REQ-62 |
| DD-22 | 3rd-party 정책: 런타임 코드는 모두 묶음에 들어가므로 묶음에 들어가는 패키지가 검토 대상이다. 라이선스는 MIT·ISC·Apache-2.0·BSD-2-Clause·BSD-3-Clause·0BSD·SIL OFL-1.1 만(Electron 런타임 제외, SRS REQ-71). 망 기능이 있는 패키지(업데이터, 원격 로깅, 분석, 글꼴 CDN 로더)는 금지. 모든 판을 정확히 고정(lockfile)하고, 새 의존성은 한 줄 이유와 함께 넣는다. 고쳐 쓰기(vendoring)는 없다 | 공개 저장소 · 망 금지 요구 | – | REQ-42, REQ-57 ~ REQ-59, REQ-71 |
| DD-23 | 성능: DB 호출은 main 스레드에서 동기(대부분 수 ms)로 하고, 100 ms 를 넘는 일(사본 검사, 복원 파일 검사)만 worker_thread 로 보낸다. 화면이 한 번에 받는 양을 정해 둔다: 우선순위 화면은 열린 할 일 전부(기준 300건), 기록 탭은 60일씩 더 불러오기, 검색은 종류별 최근 순 50건씩('더 보기'로 그 종류만 다음 50건, `updated_at`·`id` keyset). 3자 미만 검색어는 trigram 색인을 못 쓰는 LIKE 전체 훑기라 기준 데이터셋에서 잰다(TP-10). 프로세스별 메모리 배분은 §4.1 | 단순한 구조로 REQ-53 ~ REQ-56 을 맞추고, 넘는 곳만 재서 옮긴다 | 모든 DB 호출을 worker 로(직렬화 비용, 코드 증가), 가상 스크롤 | REQ-02, REQ-11, REQ-15, REQ-20, REQ-53 ~ REQ-56 |
| DD-34 | 이미지: 원본 바이트를 `asset` 표(IF-03)에 두고, 페이지와의 연결은 `page_asset` 표로 `pages.save` 트랜잭션 안에서 갱신한다. 클립보드에 HTML 과 이미지 자료가 함께 있으면 HTML 이 `<img>` 하나뿐일 때만 이미지 자료를 쓰고, 그 밖에는 HTML 을 쓴다(오피스 표 복사는 표, 브라우저 이미지 복사는 이미지). 렌더러는 넣을 자리가 주제 페이지 본문(표 칸 밖)이 아니면 붙여넣은·끌어놓은 파일을 읽지도 알리지도 않고 버린다. 본문이면 파일의 크기(`File.size`)를 먼저 보고 10 MB 를 넘으면 읽지 않고 '이미지는 10 MB까지'를 보인다. 그 밖에는 `createImageBitmap` 으로 한 번 읽어 보고(바로 `close()`) `assets.put`(IF-01)으로 보낸다. main 은 크기(10 MB)를 먼저 보고 앞 바이트로 형식(PNG·JPEG·GIF·WebP)을 정한다. 알린 MIME·확장자는 보지 않고 main 에서 해독하지 않는다. 같은 SHA-256 은 한 행만 둔다(정리된 행이면 바이트를 다시 넣고 `deleted_at` 을 지운 뒤 같은 uid 를 돌려준다). 문서에는 `app://asset/<uid>` 만 들어가고, SEC 의 `protocol.handle('app')` 가 `asset` 호스트 요청을 STORE 에서 읽어 저장된 형식으로 돌려준다(정리된 행과 없는 uid 는 404). CSP `img-src` 에 `app://asset` 를 더한다. 붙여넣은 HTML 의 `<img>` 는 `app://asset/<uid>` 꼴만 남긴다(DD-10 의 해석 규칙). 렌더러는 저장 전에 main 과 같은 IF-05 검사 함수(`src/shared`)로 문서를 보고, `app://asset/` 꼴이 아닌 이미지 노드를 지운 뒤 보낸다. 저장 때 없거나 정리된 uid 가 있으면 main 은 `VALIDATION`(이유 `asset`, 그 uid 목록 `uids`)으로 거부하고, 렌더러는 그 이미지들을 한 번에 빼고 '없는 이미지를 뺐습니다'를 한 번 보인 뒤 다시 저장한다. 기동 5단계(SM-02)에서 어느 페이지(휴지통 포함)와도 연결이 없는 이미지는 바이트를 비우고 `deleted_at` 을 쓴다 | DB 파일 하나라 사본·복원·수동 사본·나중 동기화가 이미지를 그대로 담는다. 형식을 앞 바이트로 정하면 확장자 위장이 통하지 않는다. 해독을 sandbox 렌더러에만 맡기면 main 에 이미지 해독기 공격면이 없다. 정리를 다음 기동으로 미루면 실행 중 되돌리기가 이미지를 잃지 않는다 | 데이터 폴더의 이미지 파일(사본마다 따로 챙겨야 하고 수동 사본이 파일 하나가 아님), `data:` 주소로 문서에 넣기(문서 2 MB 한도, 검색 평문과 섞임), main 의 `nativeImage` 해독 | REQ-16, REQ-17, REQ-43, REQ-51, REQ-56, REQ-70 |
| DD-35 | 단축키는 `KeyboardEvent.code` 로 맞춘다(한글 자판에서 `key` 가 자모가 되므로). 조합 중(`isComposing` 또는 keyCode 229)에 온 단축키는 조합 확정(`compositionend`) 뒤 한 번 실행한다 | 한국어 입력기 켠 상태에서 Ctrl+F 등이 동작해야 하고, 조합 중 초점 이동은 음절을 잃게 할 수 있다 | `key` 맞춤, 조합 중 단축키 버림 | REQ-27, REQ-38, REQ-39 |

### 3.2 안전·보안·개인정보 설계 결정 (SRS 3.7·3.8 대응)
SRS 3.7(안전)은 해당 없음. 아래는 SRS 3.8 과 3.2.9 차단 요구에 대응한다.

| ID | 결정 | 대응 요구 | 이유 | 잔여 위험 |
|---|---|---|---|---|
| DD-24 | Chromium 쪽 망 차단을 여러 겹으로 둔다. (1) main 맨 위, ready 전에 `host-resolver-rules` = `MAP * ^NOTFOUND` 와 `no-proxy-server` 스위치. (2) ready 뒤 `app.configureHostResolver({secureDnsMode:'off'})`. (3) `app.on('session-created')`(ready 전 등록)에서 모든 세션에: `webRequest.onBeforeRequest` 로 `app:`·`data:`·`blob:` 밖은 전부 취소(이 처리기의 소유자는 SEC 하나, 기동 때 설치 여부 확인), win32 에서 `setSpellCheckerLanguages([])`, 권한 요청·확인 처리기는 전부 거부, `spellcheck-dictionary-download-begin`·`preconnect` 사건은 오류로 기록. (4) 자동 업데이트·`crashReporter`·electron-updater 를 넣지 않고 `GOOGLE_API_KEY` 를 두지 않는다. WER 제외를 등록한다(DD-11). (5) 시험 오라클은 `--log-net-log` 파일(모든 세션과 시스템 문맥의 Chromium 망 사건)이다. 통과 기준(REQ-42): 루프백 밖 대상의 `HOST_RESOLVER_MANAGER_REQUEST`·`TCP_CONNECT`·`UDP_CONNECT`·`UDP_BYTES_SENT`·`PAC_FILE_DECIDER`·`WPAD_DHCP_WIN_FETCH` 0건, 소켓 감시·dns 대체 기록 0건. 해석 규칙에 막혀 실패한 `URL_REQUEST_START_JOB` 은 실패가 아니라 경고로 따로 센다. 업무용 PC 에서는 정보 화면의 '망 기록 점검'(REQ-67)이 같은 기록을 앱 안에서 센다: 시작하면 지금 인자(`--data-dir` 포함)에 `--net-log-check` 를 더해 다시 시작해 ready 전에 `log-net-log` 스위치를 `<데이터 폴더>/diag/netlog-check.json`(logs 밖)으로 붙이고, 기록 시작 직후 점검 신호(`http://127.0.0.1:<닫힌 포트>/wn-netlog-probe` 같은 루프백 요청 1건)를 낸다. 끝내면 `--net-log-check` 만 뺀 같은 인자로 다시 시작한 뒤 파일을 줄 단위로 읽어(잘린 파일 허용) 결과 한 줄을 만들고 파일을 지운다. 소켓 감시·`dns` 대체 기록 수와 맞춤법 사전·preconnect 사건 수는 망 기록 파일에 없으므로, 점검 실행 동안 SEC 가 `diag/netlog-check-counts.json` 에 사건 코드와 건수만 적어 두고(바뀔 때마다 덮어씀) 망 기록 파일과 함께 읽고 지운다. 다음 기동 때 남은 파일도 지운다. 결과 한 줄(SRS REQ-67 과 같음)은 숫자와 정해진 낱말만 담는다: 사건 종류별 루프백 밖 건수(위 6종과 경고로 세는 `URL_REQUEST_START_JOB`), 전체 사건 수, 첫 사건 시각(프로세스 시작 기준 ms), 점검 신호 발견 여부(없으면 '점검 무효'), 루프백 사건 수(점검 신호 제외), 소켓 감시·dns 대체 기록 수, 맞춤법 사전·preconnect 사건 수, 대상 호스트 분류별 개수(알려진 Chromium·Electron 서비스 호스트 표 / 기타). 호스트 원문은 화면 상세에만 보이고 결과 한 줄·로그에는 넣지 않는다 | REQ-42, REQ-43, REQ-67 | 세션이 생기기만 해도 맞춤법 사전 다운로드가 시작되고(`webPreferences.spellcheck:false` 로는 막히지 않음), 이 다운로드·위치 정보·DevTools 요청은 webRequest 를 거치지 않는다. host-resolver-rules 는 모든 NetworkContext 에 적용돼 이름 풀이 자체를 막는다. 직접 연결 고정은 PAC/WPAD 자동 탐색(망에 있을 때)과, 프록시가 대신 이름을 푸는 우회를 막는다. 점검 신호가 없으면 비거나 늦게 시작된 기록을 통과와 가릴 수 없고, 호스트 원문에는 사용자 내용이나 회사 망 이름이 들 수 있다 | `setSpellCheckerLanguages([])` 가 시작 다운로드를 취소하는지는 코드를 읽은 판단뿐(미실행) — host-resolver-rules 가 받치고(규칙에 막힌 URL 요청은 경고로 센다) 업무용 PC 의 망 기록 점검으로 확인한다. IP 주소를 직접 쓴 URL 이 규칙에 걸리는지 미실행 — webRequest·CSP 가 받친다. OS·입력기 자체의 통신, 클라우드 클립보드, 백신 클라우드 조회는 범위 밖(업무용 PC 정책에 따름) |
| DD-25 | Node 쪽 망 금지: main·preload·worker 코드에서 `node:http`·`https`·`http2`·`net`·`tls`·`dns`·`dgram`·`child_process`·`worker_threads`(SEC 의 worker 생성 함수 한 곳만 예외)·`undici`, electron `net` 가져오기, 전역 `fetch`·`WebSocket`, `process.getBuiltinModule`·`process.binding` 을 ESLint 로 막는다: `no-restricted-imports`(정적 가져오기), `no-restricted-syntax` 의 `ImportExpression`(동적 `import()`)과 `require` 호출, `no-restricted-properties`(`process.getBuiltinModule`·`process.binding`, `globalThis`·`global` 의 `fetch`·`WebSocket`), `no-restricted-globals`(`fetch`, `WebSocket`). 빌드 뒤 묶음 문자열 검사로 다시 확인한다: 금지 모듈 이름의 `node:` 접두 있는 꼴과 없는 꼴, 위 전역 이름을 찾는다. 실행 중에는 `diagnostics_channel` 의 `net.client.socket`·`udp.socket` 을 구독하고, 구독 처리기에서 그 소켓의 `blockList` 에 `0.0.0.0/0`·`::/0` 을 넣은 `net.BlockList` 를 지정해 connect 가 `ERR_IP_BLOCKED` 로 실패하게 하고, 내용 없이 기록한다. 기동 때 `dns.lookup`·`dns.promises.lookup`·`dns.Resolver` 를 즉시 `ENOTFOUND` 로 실패하고 호출을 기록하는 함수로 바꾼다. 구독과 대체는 스레드마다 따로라 `worker.js` 도 첫 줄에서 같은 감시를 설치한다(§4.2). 소켓을 끊는(destroy) 방식은 Node 24.23.0 에서 연결을 막지 못함을 확인했다(루프백 probe, §7). `blockList` 를 생성 뒤 대입하는 것은 내부 속성에 기대므로 Electron 을 올릴 때마다 probe 로 다시 확인한다 | REQ-42 | Node 의 망 코드는 webRequest·프록시·host-resolver-rules·netlog 어디에도 보이지 않는다. Node 24 의 권한 모델에는 망 범위가 없다(25부터) | `dns` 는 대체 함수가 실행 중에 막고 기록한다 |
| DD-26 | 렌더러 격리·내용 정책: 모든 창 `sandbox:true`, `contextIsolation:true`, `nodeIntegration:false`, `webviewTag:false`, `spellcheck:false`, 패키지 판은 `devTools:false`. 화면 파일은 `app://` 사용자 프로토콜(`registerSchemesAsPrivileged` standard·secure, `bypassCSP` 는 주지 않음, `protocol.handle` 이 `main`·`widget` 호스트에는 묶음 폴더 안의 파일만, `asset` 호스트에는 STORE 의 이미지만(DD-34) 읽어 돌려줌. SM-04 에서는 DB 에 닿지 않고 404, `file:` 미사용)로만 내보내고, 응답 머리글 CSP 는 `default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' app://asset; font-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'; object-src 'none'`(CSS·아이콘은 묶음 안 파일이나 인라인 SVG 로 두어 `img-src` 에 `data:`·`blob:` 을 두지 않는다). `will-navigate`·`will-redirect` 는 `app:` 밖이면 막고, `setWindowOpenHandler` 는 전부 거부, `will-attach-webview` 거부. WebRTC 는 `web-contents-created` 에서 `setWebRTCIPHandlingPolicy('disable_non_proxied_udp')` 로 직접 UDP 를 막고, 렌더러 코드의 `RTCPeerConnection` 사용은 린트로 금지한다 | REQ-42, REQ-43, REQ-51 | CSP 는 하위 자원만 막고 이동·DNS 미리 조회·main 쪽 요청은 못 막아서 이동 차단을 따로 둔다. 링크의 자동 DNS 미리 조회는 http: 문서에서만 일어나 `app:` 문서에는 없다 | sandbox 렌더러의 결함을 쓰면 화면 권한 안에서 IF-01 을 부를 수 있다 — DD-27 검사가 한계선. IP 주소로 준 TURN 서버(TCP)로의 WebRTC 연결이 막히는지는 미실행 — probe 로 확인 |
| DD-27 | IPC 경계 검사: 모든 `ipcMain.handle` 처리기는 SEC 의 감싸기를 거친다. 보낸 프레임이 우리 창의 main frame 이고 URL 이 `app://main/`·`app://widget/` 인지(`assets.put` 은 `app://main/` 만. 어긋나면 `FORBIDDEN`), 메서드별 검사 함수(형식, 길이: 할 일·일정 제목 ≤ 500자, 페이지 제목 ≤ 200자, 문서 JSON ≤ 2 MB, 검색어 ≤ 100자, 이미지 ≤ 10 MB 와 앞 바이트 형식(DD-34), 날짜·시각 형식과 실제 날짜, 설정 키 허용 목록)가 통과해야만 실행한다. 한도는 SRS 예외 행(REQ-09·14·16·20·70)과 같고, 크기 초과(`VALIDATION`)는 자동 저장 재시도에서 뺀다(DD-13). SM-04 에서는 복구 메서드만 연다 | REQ-51, REQ-69 | 렌더러는 신뢰 경계 밖으로 본다 | 검사 함수 누락 — 메서드 목록과 검사 함수 목록을 시험에서 대조한다 |
| DD-28 | 붙여넣기·문서 정화: 편집기 붙여넣기는 ProseMirror 스키마 파서만 거쳐 허용 노드·마크 밖은 버리고(이미지는 주제 페이지에서 `src` 가 `app://asset/<uid>` 꼴인 것만 남긴다, DD-34. 표 한도 100행·20열을 넘게 되는 붙여넣기는 하지 않는다: 편집기 `editorProps.handlePaste`(prosemirror-tables 의 붙여넣기 처리보다 먼저 돈다)가 붙인 표의 `colspan`·`rowspan` 범위(IF-05)를 먼저 보고, 붙일 자리에 따른 결과 격자(표 밖이면 붙인 표, 커서 칸이면 그 칸부터 덮어쓰며 늘어난 표, 칸 선택이면 선택 범위로 잘려 그대로)가 한도를 넘으면 `true` 를 돌려 문서를 바꾸지 않고 '표는 100행·20열까지'를 보인다), 링크 href 는 http·https 만 남긴다. 화면 어디에서도 원시 HTML 을 넣지 않는다(`dangerouslySetInnerHTML`·`innerHTML` 린트 금지). 복원한 백업의 문서 JSON 도 열 때 같은 스키마로 검사한다 | REQ-16, REQ-43 | 원시 HTML 의 `<link rel=dns-prefetch>` 는 CSP 를 무시하고 DNS 를 조회한다. ProseMirror 는 붙여넣은 HTML 을 화면에 붙지 않은 문서에서 해석해 자원을 불러오지 않는다. prosemirror-tables 1.8.5 는 커서 칸에 붙인 표만큼 표를 늘리고(그 트랜잭션에는 `paste` meta 가 없음), 큰 colspan 은 격자 계산만으로 수 초 이상 걸린다. `transformPasted` 로 빈 조각을 돌려주면 선택 영역이 지워진다 | 스키마 파서의 결함은 Tiptap/ProseMirror 판에 따른다 |
| DD-29 | 로그·진단 위생: DD-14 형식 밖의 문자열은 로그에 쓰지 않고, 오류 메시지에 사용자 내용을 끼워 넣지 않는다. 경로는 데이터 폴더 기준 상대 경로나 `~` 로 줄여 계정 이름을 남기지 않는다. 한글 입력 점검은 앱이 정한 문구만 치게 하고, 결과 한 줄은 계기별 O/X, 사건 순서(제시 문구의 음절만, 다른 글자는 '?'), 사용자가 고른 입력기 판, 앱·Electron 판만 담는다. 망 기록 점검의 결과 한 줄은 숫자와 정해진 낱말만 담는다(DD-24) | REQ-41, REQ-50, REQ-67 | 로그는 문제 보고 때 밖으로 나갈 수 있는 유일한 파일이다 | 새 코드의 위반은 표식 문자열 시험(REQ-50)에서 잡힌다 |
| DD-30 | 실행 파일 강화: 퓨즈 `runAsNode:false`, `enableNodeOptionsEnvironmentVariable:false`, `enableNodeCliInspectArguments:false`, `onlyLoadAppFromAsar:true`, `enableEmbeddedAsarIntegrityValidation:true`, `grantFileProtocolExtraPrivileges:false`(electron-builder `electronFuses`). 패키지 판은 main 첫 줄에서 `remote-debugging-port`·`remote-debugging-pipe` 스위치를 지운다. `child_process` 는 금지한다(DD-25). 자식 실행은 SEC 의 worker 하나뿐이다 | REQ-42, REQ-51 | ELECTRON_RUN_AS_NODE·NODE_OPTIONS·`--inspect` 로 앱을 일반 Node 로 바꿔 모든 세션 보호를 우회하는 길을 닫는다 | 서명이 없으면 같은 사용자 권한으로 퓨즈 비트를 되돌릴 수 있다(로컬 사용자는 신뢰). 스위치 제거가 디버깅 포트를 완전히 막는지는 미확인 — 패키지 판에 스위치를 주고 띄워 확인한다(STP TP-09) |
| DD-31 | 저장 자료 보호: 1단계는 DB·백업을 암호화하지 않고 OS 계정 권한과 디스크 암호화에 맡긴다(SRS §6 가정 A1). 데이터 폴더는 사용자 프로필 아래라 다른 계정은 기본 권한으로 읽지 못한다 | SRS 3.8 | 열쇠를 둘 곳이 같은 계정 안밖에 없어, 같은 계정 권한의 공격자에게는 암호화 이득이 작다 | 같은 계정 권한의 프로그램과 사람은 읽을 수 있다. 백업 파일을 PC 밖으로 옮기면 보호가 없다 |
| DD-32 | 외부 주소 넘기기: `shell.openExternal` 은 SEC 의 함수 하나로만 부르고 http·https 주소만 넘긴다. main 은 그 webContents 의 `before-input-event`·`before-mouse-event` 로 Ctrl 을 누른 mouseDown 과 정보 화면 단추의 mouseUp·Enter 시각을 기록하고, 그 뒤 1초 안에 온 `app.openExternal` 한 번만 받는다. 렌더러가 보낸 사용자 동작 표시는 믿지 않는다(`IpcMainInvokeEvent` 에 사용자 활성화 정보가 없음). 앱은 그 주소에 접속하지 않는다 | REQ-19, REQ-29, REQ-42 | 브라우저 접속은 사용자의 명시적 행동이다 | 넘긴 주소는 기본 브라우저가 연다(회사 망 정책을 따름) |
| DD-33 | 2단계 동기화 격리: 1단계 저장소에는 동기화 코드·계정·토큰·서버 주소가 없다. 2단계 동기화는 별도 모듈로 만들고 업무용 PC 빌드에 넣지 않는다. 1단계는 자료 구조(DD-05, DD-06)만 대비한다 | REQ-42, REQ-65 | 업무 기록이 PC 밖으로 나가는 길 자체를 만들지 않는다 | 2단계 설계 때 이 경계를 다시 확인한다 |

## 4 CSCI 아키텍처 설계 (CSCI architectural design)
### 4.1 CSCI 구성 요소 (CSCI components)
기능 단위 수직 모듈: 기능 모듈(TASK·CAL·LOG·SRCH)은 자기 표의 저장소·IPC 처리기(main 쪽), 파서·검사 함수(공유), 화면(렌더러)을 함께 가진다. 경로는 `src/{main,shared,renderer}/<모듈>/`.

| 모듈 (ID) | 경로 / 빌드 타겟 | 책임 (한 줄) | 개발 상태 | 자원 예산 | 담당 REQ | 의존 → | 상세 설계 |
|---|---|---|---|---|---|---|---|
| Base (BASE) | `src/shared/base/`, `src/renderer/base/` / 모든 묶음 | 결과형, IF-01 형식, 지역 날짜 함수, 렌더러 공통(API 클라이언트, 변경 구독, 분 타이머, 토스트·되돌리기 스택, 단축키 등록, 수식 키) | 신규 | – | REQ-13 | – | 5.1 |
| Ime (IME) | `src/renderer/ime/`, `test/e2e/ime/` / 렌더러 묶음 | DD-19 규칙 도우미, 조합 되살림(DD-20), 한글 입력 점검용 조합 감시·사건 기록기·결과 한 줄 형식(BASE 에만 기댐), CDP 조합 시험 도우미와 차원 곱집합 생성기 | 재작업 (시험판 `capture.js`) | – | REQ-38 ~ REQ-41 | BASE | 5.2 |
| Sec (SEC) | `src/main/sec/`, 빌드 설정(퓨즈, 린트 규칙), `test/e2e/sec/` / `main.js`, `worker.js` | 망 차단(DD-24·25), 창·세션 강화(DD-26), IPC 감싸기(DD-27), `assets.put` 검사, `app://asset` 제공(DD-34. STORE 의 읽기 함수는 SHELL 이 넘겨준다), 외부 주소(DD-32), 로거(DD-14·29), 소켓 감시(blockList)·`dns` 대체, worker 생성 함수, 망 probe 생성기(곱 A·B·C 와 정적 검사 예제 D 를 만듦) | 신규 | main 몫 안 | REQ-19, REQ-42, REQ-43, REQ-50, REQ-51, REQ-67, REQ-70 | BASE | 5.3 |
| Store (STORE) | `src/main/store/` / `main.js`, `worker.js` | DB 열기·PRAGMA·트랜잭션 도우미, 이전 실행기, 백업·복원·검사, 복구 상태 판정(SM-04), 설정 저장소, 변경 알림 발송, FTS 공통, `asset`·`page_asset` 표와 쓰지 않는 이미지 정리(DD-34) | 신규 | DB ≤ 360 MB, 단건 질의 p95 ≤ 20 ms | REQ-04, REQ-17, REQ-18, REQ-20, REQ-31 ~ REQ-36, REQ-44, REQ-45, REQ-54, REQ-56, REQ-59, REQ-65, REQ-69, REQ-70 | SEC, BASE | 5.4 |
| Task (TASK) | `src/{shared,main,renderer}/task/` | 할 일 표·저장소·IPC, 빠른 추가 파서, 우선순위 화면, 완료 유예·완료 목록, 이월·마감 표시, 한 줄 편집, 삭제·되돌리기, 키보드 이동 | 신규 | 추가·체크 반영 p95 ≤ 100 ms | REQ-01 ~ REQ-08, REQ-55 | STORE, SEC, IME, BASE | 5.5 |
| Cal (CAL) | `src/{shared,main,renderer}/cal/` | 일정 표·저장소·IPC, 일정 입력 파서, 오늘 화면, 달력 화면, 공휴일 표, 업무 시간 | 신규 | 월 이동 ≤ 200 ms | REQ-09 ~ REQ-13, REQ-46, REQ-55 | TASK, STORE, SEC, IME, BASE | 5.6 |
| Log (LOG) | `src/{shared,main,renderer}/log/` | 업무일지·주제 페이지 표·저장소·IPC, 편집기 구성(DD-10. 표·이미지 블록 포함), 이미지 붙여넣기·끌어놓기 처리(DD-34), 오른쪽 패널, 기록 탭, 휴지통, 자동 저장 | 신규 | 입력 멈춤 → 커밋 p95 ≤ 1 s | REQ-14 ~ REQ-19, REQ-39, REQ-43, REQ-58, REQ-70 | CAL, TASK, STORE, SEC, IME, BASE | 5.7 |
| Srch (SRCH) | `src/{main,renderer}/srch/` | 검색 질의(MATCH·LIKE 분기, 종류별 결과), 검색 칸·결과 목록, 결과 열기 요청 | 신규 | 결과 p95 ≤ 300 ms | REQ-20 | STORE, SEC, IME, BASE | 5.8 |
| Widg (WIDG) | `src/renderer/widg/` / `widget.js` | 위젯 화면(날짜, 다음 일정, 묶음별 할 일, 빠른 추가), 높이 맞춤 요청, 오른쪽 클릭 메뉴 | 신규 | 위젯 렌더러 ≤ 75 MB | REQ-04, REQ-21 ~ REQ-23 | CAL, TASK, IME, BASE | 5.9 |
| Frame (FRAME) | `src/renderer/frame/` / `main-window.js` | 메인 창 뼈대: 탭, 상태 표시줄, 단축키 배치, 확대, 정보 화면, 한글 입력 점검 화면(TASK 빠른 추가·WIDG 입력·LOG 편집기 구성 요소에 저장하지 않는 sink 를 주입해 띄우고(주제 페이지 편집기는 2행 × 2열 표 하나를 미리 넣고 이미지 붙여넣기·끌어놓기를 끈 채, `assets.put` 호출 0회), 대조용 일반 `<input>`·꾸밈 없는 contenteditable 도 둠), 첫 실행 문구, 복구 화면, 검색 결과로 이동 | 신규 | 메인 창 렌더러 ≤ 140 MB | REQ-27 ~ REQ-30, REQ-41, REQ-49, REQ-55, REQ-64, REQ-67, REQ-72, REQ-73 | LOG, CAL, TASK, SRCH, WIDG, IME, BASE | 5.10 |
| Shell (SHELL) | `src/main/shell/`, `src/preload/`, `build/` / `main.js`, `preload.js`, 설치본 | 앱 수명·단일 실행·명령줄, 창 생성·위치·수명(DD-18), 트레이, 로그인 시작, 전원·세션 사건, 렌더러 비정상 종료 처리, 시작·실행 표식(SM-06), 기능 모듈 IPC 등록, preload API, 설치 구성 | 재작업 (시험판 `main.js`, `preload.js`, `installer.nsh`) | main 프로세스 ≤ 70 MB | REQ-13, REQ-22 ~ REQ-26, REQ-29, REQ-37, REQ-44, REQ-47, REQ-48, REQ-54, REQ-66, REQ-68, REQ-69 | TASK, CAL, LOG, SRCH(main 쪽), STORE, SEC, BASE | 5.11 |

의존 방향은 한 방향이다. 역방향 가져오기 금지(폴더별 ESLint `no-restricted-imports` 로 강제, 플러그인 없음).

정적 관계:
```mermaid
flowchart TB
  subgraph main["main 프로세스 (main.js, worker.js)"]
    SHELL --> TASKm[TASK main] & CALm[CAL main] & LOGm[LOG main] & SRCHm[SRCH main]
    TASKm & CALm & LOGm & SRCHm --> STORE --> SEC --> BASEs[BASE shared]
    SHELL --> STORE & SEC
  end
  subgraph renderer["렌더러 (main-window.js, widget.js)"]
    FRAME --> LOGr[LOG] --> CALr[CAL] --> TASKr[TASK] --> IME --> BASEr[BASE]
    FRAME --> SRCHr[SRCH] --> IME
    FRAME --> WIDG
    WIDG --> CALr
  end
  PRELOAD[preload.js · SHELL] --> BASEs
```

프로그램 라이브러리(빌드 산출물):
| 산출물 | 내용 | 설치 위치 |
|---|---|---|
| `dist/main.js`, `dist/worker.js` | main 프로세스 묶음, 사본 검사 worker | `%LOCALAPPDATA%\Programs\Worknote\resources\app.asar` |
| `dist/preload.js` | contextBridge API (IF-01) | 같은 asar |
| `dist/main/`, `dist/widget/` | `index.html`, 묶음 js, css | 같은 asar (`app://main/`, `app://widget/`) |
| `dist/fonts/` | IBM Plex Sans KR, Nanum Gothic Coding (woff2) + OFL 고지 | 같은 asar |
| `release/Worknote-Setup-<ver>.exe`, `release/Worknote-<ver>-win-x64.zip` | 설치본, 압축본 | GitHub Releases (SHA-256 함께) |

프로세스별 메모리 배분 (REQ-53, 합 350 MB private, 시험판 실측 합 227 MB): main 70, GPU 50, 망 서비스 15, 메인 창 렌더러 140, 위젯 렌더러 75. 이미지 노드는 `loading:'lazy'`·`decoding:'async'` 로 그려 보이는 곳 가까이만 해독하고, DD-34 의 읽기 검사에서 만든 `ImageBitmap` 은 바로 `close()` 한다. 메인 창 렌더러 140 MB 는 이미지 50장 페이지를 연 상태를 포함한다(TP-10 에서 실측).

### 4.2 실행 개념 (Concept of execution)
프로세스·스레드:
| 이름 | 생성 주체 | 하는 일 | 종료 조건 |
|---|---|---|---|
| main | OS (설치 경로의 exe) | JS 스레드 하나: 수명, 창, IPC, DB 동기 호출. libuv 스레드풀: `backup()` 단계 | 트레이 '종료', 세션 종료 |
| worker | main (SEC 의 worker 생성 함수로 `new Worker('worker.js')`, 필요할 때만) | `worker.js` 첫 줄에서 main 과 같은 SEC 감시(blockList, dns 대체)를 설치한 뒤 사본·복원 파일 `quick_check`, 끝나면 종료 | 검사 끝 |
| 렌더러: 메인 창 | main | FRAME 이하 화면 | 앱 종료 (닫기는 숨기기) |
| 렌더러: 위젯 | main | WIDG 화면 | 앱 종료 |
| GPU, 망 서비스 | Chromium | 그리기, Chromium 망 스택(DD-24 로 모든 요청이 실패) | 앱 종료 |

제어 흐름 — 기동 (순서가 보안 요구다):
1. `main.js` 맨 위(동기): SEC 가 스위치 추가(`host-resolver-rules`, `no-proxy-server`, `--net-log-check` 인자가 있으면 `log-net-log`), 패키지 판이면 디버깅 스위치 제거, 소켓 감시 구독(blockList)과 `dns` 대체 함수 설치, `session-created`·`web-contents-created` 처리기 등록, `app` 스킴 권한 등록.
2. SHELL: 인자 해석(`--data-dir`, `--login`, 모르는 인자는 무시) → 데이터 폴더 경로 검사(DD-08. 거부면 그 경로에 파일 시스템 호출 없이 안내 뒤 종료) → 데이터 폴더 결정·생성, `app.setPath('userData', <데이터>/profile)`, 단일 실행 잠금(실패하면 기존 앱이 `second-instance` 로 메인 창을 띄우고 이 프로세스는 끝), 시작 표식이 남아 있으면 SM-06(`disableHardwareAcceleration`), 앱 메뉴 설정(win32 는 제거, macOS 는 Edit 역할만 있는 최소 메뉴, DD-19).
3. ready: SEC 가 `configureHostResolver`, `protocol.handle('app')`. STORE.open(): 복원 표식이 남아 있으면 먼저 DD-07 의 검사·되돌리기(검사 연결을 닫은 뒤 되돌린다. 'DB 가 없으면 만든다'보다 앞) → 읽기 전용 연결로 `user_version` 확인(DB 가 없으면 쓰기 연결로 만든 뒤 연다. 읽기 전용 연결은 종료 때까지 열어 둔다, 아래 종료 흐름) → 새 스키마면 SM-04 → 쓰기 연결 열기와 PRAGMA(`journal_mode` 반환 'wal' 확인) → 읽기 전용 연결로 `user_version` 을 한 번 더 읽음(WAL 을 켜기 전에 읽었거나 열기만 한 읽기 전용 연결은 공유 잠금을 쥐지 않는다. 새로 만든 DB 가 이 경우다, §7) → 실행 표식이 남아 있으면(지난번 비정상 종료, 또는 SM-04 에서 끝냄) `integrity_check`(이 기동은 SRS REQ-54 측정에서 뺀다) → 이전이 필요하면 이전 전 사본 → 이전 → 실패하면 SM-04. SM-04 에 들어가면(기동 중이든 운용 중이든) 쓰기 연결이 열려 있을 때 checkpoint 없이 닫고 SM-04 동안 다시 열지 않는다. STORE 의 쓰기 도우미는 SM-04 에서 아무것도 하지 않는다(렌더러의 저장 IPC, 창 위치·확대 저장처럼 main 이 스스로 하는 쓰기, 일일 사본 모두. REQ-36, REQ-69).
4. SHELL: IPC 등록(SM-02 는 전부, SM-04 는 복구 메서드만), 위젯 생성(로그인 기동이면 `showInactive`), 메인 창 생성(로그인 기동이면 숨김), 트레이, `powerMonitor` 구독. 시작·실행 표식 기록.
5. 메인 창 첫 로드 뒤: 시작 표식 지움. 쓰지 않는 이미지 정리(SM-02 에서만, DD-34). 그날 일일 사본이 없으면 만든다(`backup()` → worker 검사 → 이름 바꾸기 → 오래된 일일 사본 정리. 정리는 IF-06 의 일일 사본 정규식에 맞는 파일만). 같은 확인을 1시간 타이머와 `resume`·`unlock-screen` 때 되풀이한다. SM-04 에서는 일일 사본을 만들지 않고 정리도 하지 않는다. 망 기록 점검을 끝내고 다시 뜬 기동이면 기록 파일을 세고 지우고, 그 밖의 기동에서 남은 기록 파일은 지운다(DD-24).

제어 흐름 — 정상: 렌더러 동작 → BASE API 클라이언트 → preload → `ipcRenderer.invoke(메서드, 값)` → SEC 감싸기(보낸 프레임, 값 검사) → 기능 모듈 처리기 → STORE 트랜잭션 → `{ok, …}` 반환 → STORE 가 모든 창에 `data:changed` → 각 렌더러가 보이는 화면 자료를 다시 조회.

제어 흐름 — 종료: 트레이 '종료' → `before-quit`: 종료 중 표시 → 모든 창에 `app:flush` → 응답이 다 오거나 1초 → STORE.close(SM-04 가 아니면 `wal_checkpoint(TRUNCATE)`) → 실행 표식 지움(SM-04 에서는 남긴다: '다시 시도'나 종료 뒤 기동이 `integrity_check` 로 다시 보고, 원인이 남았으면 다시 SM-04 로 간다) → 끝. Windows 로그오프·종료: 보이는 창의 `query-session-end` 에서 `event.preventDefault()` 로 세션 끝을 미루고, 위와 같은 순서(`app:flush` → 응답이 다 오거나 1초 → STORE.close → 실행 표식 지움)를 마친 뒤 `app.quit()` 한다. 미룰 수 없이 `session-end` 가 먼저 오면 같은 순서를 기다림 없이 한다. 편집기 자동 저장(마지막 변경 뒤 500 ms)보다 늦게 온 입력도 `app:flush` 로 저장된다. STORE.close 는 쓰기 연결을 먼저 닫고 기동 3단계의 읽기 전용 연결을 마지막에 닫는다. 읽기 전용 연결이 공유 잠금을 쥐고 있어 쓰기 연결을 닫을 때 자동 checkpoint 가 일어나지 않고, 읽기 전용 연결은 배타 잠금을 얻지 못해 마지막에 닫아도 checkpoint 하지 않는다(§7). 그래서 정상 종료 뒤에도 0 바이트 `-wal` 과 `-shm` 이 남는다. SM-04 에서는 쓰기 연결이 이미 닫혀 있고 `wal_checkpoint` 도 부르지 않으므로 본 파일·`-wal` 이 그대로다(REQ-36, REQ-69).

데이터 흐름:
```mermaid
flowchart LR
  K[키보드·입력기] --> R1[메인 창 렌더러] & R2[위젯 렌더러]
  R1 & R2 -->|IF-01 invoke| P[preload] --> S[SEC 검사] --> F[기능 모듈 처리기] --> D[(STORE: worknote.db)]
  D -->|IF-02 data:changed| R1 & R2
  D -->|backup()| B[(backups/)] -->|quick_check| W[worker]
```

시점·순서:
| 항목 | 값 |
|---|---|
| 완료 유예 | 체크 즉시 `tasks.setDone` 저장, 600 ms 는 화면 효과(목록에서 빼기)만. 유예 안에 풀면 `tasks.setDone({done:false})` |
| 되돌리기 안내 | 5초 표시, 창마다 최근 20개 역동작 |
| 편집기 자동 저장 | 마지막 변경 뒤 500 ms, 그리고 blur·창 숨김·`app:flush` 때 즉시 |
| 날짜 갱신 | 다음 분 경계 타이머 + `clock:poke` (resume, unlock-screen) |
| 위젯 위치 저장 | `moved`·`resized` 뒤 500 ms 묶어서. SM-04 에서는 쓰지 않음(기동 3단계) |
| 종료 flush 대기 | 최대 1초 (로그오프 포함) |
| DB 잠금 대기 | `timeout` 5000 ms, 기동 때 BUSY 는 한 번 다시 시도 |
| 일일 사본 | 메인 창 첫 로드 뒤 비동기. 이후 1시간마다와 `resume`·`unlock-screen` 때 그날 사본이 없으면 |

예외 상황:
| 상황 | 동작 |
|---|---|
| 렌더러 비정상 종료 | 그 창을 한 번 다시 읽기(`launch-failed` 는 제외). 같은 실행 중 두 번째면 오류 안내 |
| 화면이 뜨기 전 비정상 종료 | 다음 기동 SM-06 (하드웨어 가속 끔) |
| DB 쓰기 오류(가득 참, IO) | 그 호출 `{ok:false}`, 상태 표시줄 '저장 실패', 자동 저장은 재시도(DD-13) |
| 이미지 정리 중 오류 | 기록만 남기고 다음 기동 때 다시(`DB_CORRUPT` 는 아래 '운용 중 DB 손상 감지' 행대로 SM-04) |
| 운용 중 DB 손상 감지 (`DB_CORRUPT`) | 쓰기를 멈추고 쓰기 연결을 checkpoint 없이 닫은 뒤(종료 흐름의 STORE.close 순서) 두 창을 복구 화면(SM-04)으로 바꿈 |
| DB 열기 실패·손상·새 스키마·잠김·디스크 부족 | SM-04 복구 화면 (백업에서 복원, 다시 시도, 데이터 폴더 열기, 종료) |
| 디스플레이 추가·제거·배율 변경 | 위젯을 그 디스플레이 작업 영역 안으로 옮김(배율이 다르면 `setPosition` 뒤 크기를 다시 줌, DD-18) |
| 망 시도 감지(소켓, `dns` 호출, 사전 다운로드, preconnect 사건) | 내용 없이 오류 기록, blockList 로 연결 실패, dns 는 ENOTFOUND |
| 두 번째 실행 | 기존 앱의 메인 창을 띄우고 새 프로세스는 끝 |
| Windows 로그오프·종료 | `query-session-end` 에서 1초까지 미루고 저장 뒤 끝냄 |

### 4.3 인터페이스 설계 (Interface design)
#### 4.3.1 인터페이스 식별 및 다이어그램 (Interface identification and diagrams)
| ID | 인터페이스 이름 | 제공 (개체) | 사용 (개체) | 특성 구분 | 관련 REQ / EIF |
|---|---|---|---|---|---|
| IF-01 | 호출 API (`window.wn`) | SHELL(preload) + 기능 모듈 처리기 | 렌더러 전체 | 개발·수정 중 | REQ-01 ~ REQ-30, REQ-51, REQ-67, REQ-69, REQ-70 / – |
| IF-02 | main → 렌더러 알림 | STORE, SHELL | 렌더러 전체 | 개발·수정 중 | REQ-04, REQ-13, REQ-18, REQ-25 / EIF-03 |
| IF-03 | DB 스키마 | STORE | 기능 모듈 main 쪽 | 개발·수정 중 (이전으로만 변경) | REQ-17, REQ-20, REQ-31 ~ REQ-36, REQ-56, REQ-65, REQ-70 / EIF-01 |
| IF-04 | 명령줄 · OS 셸 | SHELL | OS, 사용자 | 고정 | REQ-22 ~ REQ-26, REQ-37, REQ-44 / EIF-03 |
| IF-05 | 편집 문서 형식 | LOG | STORE, SRCH | 개발·수정 중 | REQ-14, REQ-16, REQ-43, REQ-70 / EIF-05 |
| IF-06 | 백업 파일 | STORE | 사용자, STORE(복원) | 고정 | REQ-33, REQ-34 / EIF-01 |

```mermaid
flowchart LR
  subgraph R[렌더러]
    FRAME & WIDG
  end
  R -- "IF-01 invoke" --> M[main: SEC 감싸기 → 처리기]
  M -- "IF-02 send" --> R
  M -- "IF-03 SQL" --> DB[(worknote.db)]
  DB -- "IF-06 backup()" --> BK[(backups/*.db)]
  LOG -. "IF-05 JSON" .-> DB
  OS[OS 셸·로그인·트레이] <-- "IF-04" --> M
```

#### 4.3.2 IF-01 호출 API
| 항목 | 내용 |
|---|---|
| 우선순위 · 유형 | 동기식 요청·응답 (`ipcRenderer.invoke` / `ipcMain.handle`). 사용자 동작마다 1회 |
| 데이터 요소 | `tasks.listOpen()`, `tasks.listDone({day})`, `tasks.listDue({fromDay, toDay})`, `tasks.create({title, priority, dueDay})`, `tasks.update({id, title?, priority?, dueDay?})`, `tasks.setDone({id, done})`, `tasks.remove({id})`, `tasks.restore({id})` / `events.listRange({fromDay, toDay})`, `events.create({…})`, `events.update({id, …})`, `events.remove({id})`, `events.restore({id})` / `logs.get({day})`, `logs.save({day, doc, body})`, `logs.listDays({beforeDay, limit})` / `pages.list({trash})`, `pages.get({id})`, `pages.create({title})`, `pages.save({id, title?, doc?, body?})`, `pages.trash({id})`, `pages.restore({id})`, `pages.purge({id})` / `assets.put({bytes: ArrayBuffer})` → `{ok:true, data:{uid}}` 또는 `{ok:false, code:'VALIDATION', reason:'type'\|'size'}`(렌더러는 넣을 자리가 주제 페이지 본문(표 칸 밖)일 때만 부른다. 메인 창 최상위 프레임만 부를 수 있고, 다른 곳에서 부르면 `FORBIDDEN`. DD-34) / `search.query({q, kind?, cursor?})`(종류별 최근 순 50건과 다음 쪽 `cursor`(`updated_at`, `id` keyset). '더 보기'는 그 종류만 다음 50건) / `settings.get({keys})`, `settings.set({key, value})` / `backup.create()`, `backup.restore()`, `backup.openFolder()` (파일 대화상자는 main 이 띄움) / `app.info()`(버전, 메모리, 폴더, 공휴일 표 마지막 해, 망 기록 점검 상태와 결과), `app.openExternal({url})`, `app.setZoom({factor})`, `app.widget({visible?, alwaysOnTop?, height?})`, `app.showMain({route})`, `app.reportError({code, where})`, `app.flushed({token})` / 진단: `diag.netLog({action})`(action 은 'start' 또는 'stop', REQ-67) / SM-04 전용: `recovery.status()`, `recovery.listBackups()`, `recovery.restore({file})`, `recovery.retry()` |
| 데이터 조립체 | TypeScript 형식이 원본: `src/shared/base/api.ts`. 예: `Task {id:number; uid:string; title:string; priority:1\|2\|3; dueDay:string\|null; createdDay:string; doneAt:number\|null; doneDay:string\|null; createdAt:number; updatedAt:number}`. 날짜 `'YYYY-MM-DD'`, 시각 `'HH:MM'`, 시각값 UTC ms |
| 통신 방법 | Electron IPC (structured clone). 채널 이름 = 메서드 이름. preload 는 메서드마다 함수 하나를 `contextBridge.exposeInMainWorld('wn', …)` 로 내보내고 임의 채널 호출은 내보내지 않는다 |
| 오류 처리 | 반환 `{ok:true, data}` / `{ok:false, code, message}` (DD-13). SEC 감싸기가 보낸 프레임·값을 검사(DD-27). `pages.save` 는 문서의 이미지 uid 가 `asset` 에 없거나 정리됐으면 `{ok:false, code:'VALIDATION', reason:'asset', uids:[…]}`(그런 uid 전부)이고, 렌더러는 `uids` 의 이미지를 한 번에 빼고 다시 저장한다(DD-34). 제한 시간 없음(DB 동기) |

#### 4.3.3 IF-02 main → 렌더러 알림
| 항목 | 내용 |
|---|---|
| 우선순위 · 유형 | 메시지 (단방향 `webContents.send('wn:event', …)`), 모든 창에 |
| 데이터 요소 | `{type:'data:changed', entity:'task'\|'event'\|'log'\|'page'\|'setting', ids:number[], op:'upsert'\|'remove'}`, `{type:'clock:poke'}`, `{type:'app:flush', token}`, `{type:'ui:focus-capture'}`(트레이로 열 때 빠른 추가에 초점) |
| 데이터 조립체 | `src/shared/base/events.ts` 의 판별 합집합 형식 |
| 통신 방법 | preload 의 `wn.on(handler)` 하나로 받는다 |
| 오류 처리 | 알림을 놓쳐도 다음 조회가 바로잡는다(렌더러는 창이 보일 때마다 다시 조회). `app:flush` 는 `app.flushed({token})` 로 답하고, main 은 1초까지만 기다린다 |

#### 4.3.4 IF-03 DB 스키마 (user_version 1)
| 항목 | 내용 |
|---|---|
| 우선순위 · 유형 | 파일 (SQLite 3, WAL) |
| 데이터 요소 | 아래 SQL. 모든 표 `STRICT` |
| 데이터 조립체 | 표: `meta`, `setting`, `task`, `event`, `daily_log`, `page`, `asset`, `page_asset` / 검색: 외부 내용 FTS5 trigram 표 4개와 표마다 삽입·삭제·갱신 트리거 3개(sqlite.org/fts5.html 의 외부 내용 표 방식) |
| 통신 방법 | main 의 쓰기 연결 하나와 읽기 전용 연결 하나(DD-03). 다른 프로세스는 열지 않는다 |
| 오류 처리 | CHECK 제약이 검사 함수(DD-27)를 받친다. 한도는 SRS 예외 행(REQ-09·14·16·20·70)과 같고, 크기 초과(`VALIDATION`)는 자동 저장 재시도에서 뺀다(DD-13). 무결성은 비정상 종료·SM-04 뒤 기동에서 `integrity_check`, 사본·복원 파일에서 `quick_check`(§4.2, DD-07) |

```sql
CREATE TABLE meta (key TEXT PRIMARY KEY, value TEXT NOT NULL) STRICT;           -- app_id='worknote', device_uid, last_app_version
CREATE TABLE setting (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at INTEGER NOT NULL) STRICT;  -- value = JSON
CREATE TABLE task (
  id INTEGER PRIMARY KEY, uid TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 500),
  priority INTEGER NOT NULL CHECK (priority IN (1, 2, 3)),
  due_day TEXT, created_day TEXT NOT NULL, done_at INTEGER, done_day TEXT,
  created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, deleted_at INTEGER) STRICT;
CREATE INDEX task_open ON task (priority, created_at) WHERE done_at IS NULL AND deleted_at IS NULL;
CREATE INDEX task_done ON task (done_day) WHERE done_day IS NOT NULL;
CREATE INDEX task_due ON task (due_day) WHERE due_day IS NOT NULL;
CREATE TABLE event (
  id INTEGER PRIMARY KEY, uid TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 500),
  start_day TEXT NOT NULL, end_day TEXT, start_time TEXT, end_time TEXT,
  is_off INTEGER NOT NULL DEFAULT 0 CHECK (is_off IN (0, 1)),
  created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, deleted_at INTEGER) STRICT;
CREATE INDEX event_day ON event (start_day, end_day);
CREATE TABLE daily_log (
  id INTEGER PRIMARY KEY, uid TEXT NOT NULL UNIQUE, day TEXT NOT NULL UNIQUE,
  doc TEXT NOT NULL, body TEXT NOT NULL,
  created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, deleted_at INTEGER) STRICT;
CREATE TABLE page (
  id INTEGER PRIMARY KEY, uid TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL CHECK (length(title) <= 200), doc TEXT NOT NULL, body TEXT NOT NULL,
  created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, deleted_at INTEGER) STRICT;
CREATE INDEX page_recent ON page (updated_at) WHERE deleted_at IS NULL;
CREATE TABLE asset (
  id INTEGER PRIMARY KEY, uid TEXT NOT NULL UNIQUE, sha256 TEXT NOT NULL UNIQUE,
  mime TEXT NOT NULL CHECK (mime IN ('image/png', 'image/jpeg', 'image/gif', 'image/webp')),
  size INTEGER NOT NULL CHECK (size BETWEEN 1 AND 10485760), bytes BLOB,  -- 정리 때 bytes 를 비우고 deleted_at 을 쓴다. 같은 바이트가 다시 오면 그 행을 되살린다 (DD-34)
  created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, deleted_at INTEGER) STRICT;
CREATE TABLE page_asset (
  page_id INTEGER NOT NULL REFERENCES page (id) ON DELETE CASCADE,
  asset_id INTEGER NOT NULL REFERENCES asset (id),
  PRIMARY KEY (page_id, asset_id)) STRICT;  -- 페이지 문서의 app://asset/<uid> 로 다시 만들 수 있는 연결 (DD-34)
CREATE VIRTUAL TABLE task_fts  USING fts5(title,       content='task',      content_rowid='id', tokenize='trigram');
CREATE VIRTUAL TABLE event_fts USING fts5(title,       content='event',     content_rowid='id', tokenize='trigram');
CREATE VIRTUAL TABLE log_fts   USING fts5(body,        content='daily_log', content_rowid='id', tokenize='trigram');
CREATE VIRTUAL TABLE page_fts  USING fts5(title, body, content='page',      content_rowid='id', tokenize='trigram');
```

검색 질의: 검색어(NFC)가 3자 이상이면 큰따옴표로 감싼 구절(안의 `"` 는 두 번)로 `MATCH`, 3자 미만이면 같은 FTS 표에 `LIKE '%…%' ESCAPE '\'`(`%`·`_`·`\` 이스케이프). 기준 표와 이어 `deleted_at IS NULL` 만 남기고 종류별 최근 순(`updated_at`, `id` 내림차순) 50건. '더 보기'는 그 종류만 마지막 결과의 (`updated_at`, `id`) 보다 앞선 행에서 다음 50건을 읽는다(keyset, IF-01 `cursor`).

#### 4.3.5 IF-04 명령줄 · OS 셸
| 항목 | 내용 |
|---|---|
| 우선순위 · 유형 | 기동 인자, OS 등록, 이벤트 |
| 데이터 요소 | 인자: `--data-dir=<경로>`(데이터 폴더), `--login`(위젯만 띄움), `--net-log-check`(망 기록 점검 때 앱이 스스로 붙임). 로그인 항목: HKCU Run 값 이름 'Worknote', 경로 = 설치 exe, 인자 `--login`(`--data-dir` 로 쓰는 중이면 같은 `--data-dir` 를 더함, DD-18). 트레이 메뉴: 메인 창 열기, 위젯 보이기/숨기기, 항상 위, 로그인 시 시작, 종료. 창: 메인 창 기본 폭 min(1160, 작업 영역 폭 − 360)·높이 min(860, 작업 영역 높이 − 32) DIP, 위젯 300×380 DIP 오른쪽 위(시험판과 같음, DD-18). 사건: `second-instance`, `powerMonitor` `resume`·`unlock-screen`, 창 `query-session-end`·`session-end`, `screen` `display-added`·`display-removed`·`display-metrics-changed` |
| 데이터 조립체 | 창 위치 설정 값 `{x, y, width, height, display:{x, y, width, height, scaleFactor}}` (DIP) |
| 통신 방법 | Electron `app`, `Tray`, `BrowserWindow`, `screen`, `powerMonitor` |
| 오류 처리 | `--data-dir` 가 네트워크 경로이거나 설치 폴더 안이면 그 경로에 파일 시스템 호출을 하기 전에 거부하고 안내 뒤 종료(DD-08). 저장된 위치가 어느 디스플레이와도 겹치지 않으면 주 디스플레이 작업 영역 오른쪽 위(오른쪽 여백 20 DIP). 제거 프로그램은 업데이트가 아닐 때만 로그인 등록 값과 StartupApproved 값을 지운다(`${ifNot} ${isUpdated}`) |

#### 4.3.6 IF-05 편집 문서 형식
| 항목 | 내용 |
|---|---|
| 우선순위 · 유형 | 파일 안 자료 (DB 열 `doc`, `body`) |
| 데이터 요소 | `doc`: Tiptap JSON `{type:'doc', content:[…]}`. 허용 노드 — 업무일지: `paragraph`, `bulletList`, `listItem`, `taskList`, `taskItem`, `hardBreak`, `text` / 주제 페이지: 여기에 `heading`(level 1~3), `orderedList`, `codeBlock`, `table`, `tableRow`, `tableHeader`·`tableCell`(둘 다 칸 내용은 `paragraph+`. attrs 는 정확히 `colspan`(1~20 정수)·`rowspan`(1~100 정수)(칸 합치기)과 `colwidth`(null 만, SRS J23). 표 격자는 100행·20열 이하), `image`(attrs 는 정확히 `src`·`alt`·`title`. `src` 는 `app://asset/<uid>` 꼴만 쓰고, 그 uid 가 `asset` 에 있어야 한다. 정리된 행은 없는 것으로 본다. `alt`·`title` 은 문자열 또는 null). 칸의 `align` 과 이미지의 `width`·`height` 는 편집기 스키마에 두지 않는다(DD-10, SRS J28). 허용 마크: `bold`, `italic`, `code`, `link`(href 는 http·https). `body`: 블록 사이를 `\n` 으로 이은 평문(NFC), 검색 색인용. 표는 칸마다 줄을 바꿔 잇고, 이미지는 평문이 없다 |
| 데이터 조립체 | 크기 `doc` ≤ 2 MB, `body` ≤ 1 MB. 판 표기는 따로 두지 않고, 형식이 바뀌면 DB 이전(DD-04)이 JSON 을 바꾼다. 노드·마크를 더할 때는 저장된 JSON 은 그대로 두고 `user_version` 만 올린다(빈 이전 단계): 그래야 되돌린 이전 판이 그 DB 를 거부하고(REQ-36) 모르는 노드를 버린 채 저장하지 않는다. 표·이미지는 첫 실사용 판(스키마 1)부터 있다 |
| 통신 방법 | `logs.save`·`pages.save` (IF-01) |
| 오류 처리 | main 은 허용 목록 밖 노드·마크가 있거나 표 격자·크기 한도를 넘으면 `VALIDATION` 으로 거부. 한도는 SRS 예외 행(REQ-09·14·16·20)과 같고, 크기 초과(`VALIDATION`)는 자동 저장 재시도에서 뺀다(DD-13). 없거나 정리된 uid 는 `VALIDATION`(이유 `asset`, `uids`)이고, 렌더러가 복구한다(DD-34). 열 때 스키마에 맞지 않는 노드는 버리고 경고 기록 |

#### 4.3.7 IF-06 백업 파일
| 항목 | 내용 |
|---|---|
| 우선순위 · 유형 | 파일 |
| 데이터 요소 | 자동 일일: `backups/worknote-YYYYMMDD-HHMMSS.db`. 이전 전: `…-premigrate-v<N>.db`. 복원 전: `…-before-restore.db`(SM-04 에서 만든 것은 `…-before-restore.db-wal` 과 짝). 수동: 사용자가 고른 폴더에 `worknote-YYYYMMDD-HHMMSS-manual.db` |
| 데이터 조립체 | IF-03 과 같은 SQLite 파일 하나로 내용이 완결된다(`backup()` 결과의 머리글은 WAL 이지만 `-wal` 없이 본 파일에 내용이 다 있다. 검사는 `immutable=1` 로 열어 옆에 파일을 만들지 않는다, DD-07). 예외: SM-04 에서 만든 복원 전 사본은 본 파일과 `-wal` 짝이며 되돌릴 때 함께 옮긴다 |
| 통신 방법 | `backup()` (DD-07). SM-04 의 복원 전 사본만 연결을 다 닫은 뒤 파일 복사 |
| 오류 처리 | 일일 사본만 개수 제한(REQ-45). 정리는 `backups/` 에서 일일 사본 정규식 `^worknote-\d{8}-\d{6}\.db$` 에 맞는 파일만 하고, 이전 전·복원 전·수동 사본은 지우지 않는다. SM-04 에서는 일일 사본을 만들지도 정리하지도 않는다. 복원 때 `quick_check`, `meta.app_id`, `user_version` 을 확인하고 하나라도 어긋나면 거부 |

## 5 CSCI 상세 설계 (CSCI detailed design)
5.x 는 모듈 하나. 본문은 모듈 문서 §3 에 있고, 모듈 문서는 Level 1 에서 그 모듈을 만들기 직전에 쓴다. 작성 순서는 SRS §6 가정 A6 를 따른다: BASE·SEC·STORE·SHELL·IME → TASK·WIDG·FRAME·LOG(오늘 한 일) → CAL → LOG(기록·페이지)·SRCH.
### 5.1 Base
모듈 문서 미작성 (Level 1: `docs/modules/<작성일>-MOD-Base.md` §3). 포함 단위: `Result`, API 형식, 지역 날짜 함수, API 클라이언트, 변경 구독 훅 `useLive`, 분 타이머 훅 `useClock`, 토스트·되돌리기 스택, 단축키 등록.
### 5.2 Ime
모듈 문서 미작성 (`-MOD-Ime.md`). 포함 단위: keydown 가드, 비제어 입력 도우미, 초안 보관, mousedown 도우미, 조합 되살림(DD-20), 한글 입력 점검용 조합 감시·사건 기록기·결과 한 줄 형식(BASE 에만 기댐. 화면은 FRAME), CDP 조합 도우미, 차원 곱집합 생성기.
### 5.3 Sec
모듈 문서 미작성 (`-MOD-Sec.md`). 포함 단위: 스위치 설정, 세션 보호, 창 보호, `app:` 프로토콜 처리기(`app://asset` 이미지 제공 포함), IPC 감싸기와 검사 함수 대조(`assets.put` 검사 포함), 소켓 감시(blockList)·`dns` 대체 함수, worker 생성 함수, 외부 주소 함수(입력 사건 시각 기록), 로거, 망 probe 생성기(곱 A·B·C 와 정적 검사 예제 D 를 만듦).
### 5.4 Store
모듈 문서 미작성 (`-MOD-Store.md`). 포함 단위: 연결·PRAGMA, `tx()` 도우미, 이전 실행기와 이전 단계 목록, 백업·복원·사본 검사 worker, 복구 상태 판정, 설정 저장소, 변경 알림, FTS 트리거 생성기, `asset`·`page_asset` 저장소, 쓰지 않는 이미지 정리.
### 5.5 Task
모듈 문서 미작성 (`-MOD-Task.md`). 포함 단위: 빠른 추가 파서, 할 일 저장소·처리기, 우선순위 화면, 완료 목록, 한 줄 편집기, 이월·마감 표시 함수.
### 5.6 Cal
모듈 문서 미작성 (`-MOD-Cal.md`). 포함 단위: 일정 입력 파서, 일정 저장소·처리기, 오늘 화면, 달력 화면, 공휴일 표.
### 5.7 Log
모듈 문서 미작성 (`-MOD-Log.md`, 클 경우 `-MOD-Log-Daily.md`·`-MOD-Log-Page.md` 로 나눔). 포함 단위: 편집기 구성(표·이미지 블록 포함), 이미지 붙여넣기·끌어놓기 처리, 업무일지·페이지 저장소·처리기, 오른쪽 패널, 기록 탭, 주제 페이지 화면, 휴지통, 자동 저장기.
### 5.8 Srch
모듈 문서 미작성 (`-MOD-Srch.md`). 포함 단위: 질의 분기(MATCH·LIKE), 결과 묶기, 검색 칸·결과 화면.
### 5.9 Widg
모듈 문서 미작성 (`-MOD-Widg.md`). 포함 단위: 위젯 화면, 높이 맞춤, 오른쪽 클릭 메뉴.
### 5.10 Frame
모듈 문서 미작성 (`-MOD-Frame.md`). 포함 단위: 탭·라우팅, 상태 표시줄, 단축키 배치, 확대, 정보 화면, 한글 입력 점검 화면(TASK 빠른 추가·WIDG 입력·LOG 편집기 구성 요소에 저장하지 않는 sink 를 주입해 띄움(주제 페이지 편집기는 2행 × 2열 표 하나를 미리 넣고 이미지 붙여넣기·끌어놓기를 끈 채, `assets.put` 호출 0회). 대조용 일반 `<input>`·꾸밈 없는 contenteditable 도 둔다. 점검은 STORE `tx()` 커밋 수로 '쓰기 0회'를 확인한다), 첫 실행 문구, 복구 화면.
### 5.11 Shell
모듈 문서 미작성 (`-MOD-Shell.md`). 포함 단위: 수명·인자, 창 관리자, 위치 저장·복원, 트레이, 로그인 시작, 전원·세션 처리, 표식, IPC 등록, preload, electron-builder 설정, `installer.nsh`.

## 6 요구사항 추적성 (Requirements traceability)
| 소프트웨어 단위 / 모듈 | 할당된 REQ |
|---|---|
| BASE | REQ-13 |
| IME | REQ-38, REQ-39, REQ-40, REQ-41 |
| SEC | REQ-19, REQ-42, REQ-43, REQ-50, REQ-51, REQ-67, REQ-70 |
| STORE | REQ-04, REQ-17, REQ-18, REQ-20, REQ-31 ~ REQ-36, REQ-44, REQ-45, REQ-54, REQ-56, REQ-59, REQ-65, REQ-69, REQ-70 |
| TASK | REQ-01 ~ REQ-08, REQ-55 |
| CAL | REQ-09 ~ REQ-13, REQ-46, REQ-55 |
| LOG | REQ-14 ~ REQ-19, REQ-39, REQ-43, REQ-58, REQ-70 |
| SRCH | REQ-20 |
| WIDG | REQ-04, REQ-21, REQ-22, REQ-23 |
| FRAME | REQ-27 ~ REQ-30, REQ-41, REQ-49, REQ-55, REQ-64, REQ-67, REQ-72, REQ-73 |
| SHELL | REQ-13, REQ-22 ~ REQ-26, REQ-29, REQ-37, REQ-44, REQ-47, REQ-48, REQ-54, REQ-66, REQ-68, REQ-69 |
| 전체 | REQ-53, REQ-60, REQ-61, REQ-62, REQ-63 |
| 모듈 없음 (환경·구성·릴리스) | REQ-52, REQ-57, REQ-71, REQ-74 |

| REQ | 모듈 | DD | IF |
|---|---|---|---|
| REQ-01 | TASK | DD-09, DD-19 | IF-01 |
| REQ-02 | TASK | DD-09, DD-23 | IF-01 |
| REQ-03 | TASK | DD-05, DD-06 | IF-01, IF-02 |
| REQ-04 | TASK, WIDG, STORE | DD-02 | IF-01, IF-02 |
| REQ-05 | TASK | DD-06, DD-19 | IF-01 |
| REQ-06 | TASK | DD-05, DD-16 | IF-01 |
| REQ-07 | TASK | DD-16 | IF-01 |
| REQ-08 | TASK | DD-19 | – |
| REQ-09 | CAL | DD-05, DD-06 | IF-01 |
| REQ-10 | CAL | DD-16 | IF-01, IF-02 |
| REQ-11 | CAL | DD-17, DD-23 | IF-01 |
| REQ-12 | CAL | DD-17 | – |
| REQ-13 | BASE, SHELL, CAL | DD-16 | IF-02, IF-04 |
| REQ-14 | LOG | DD-10 | IF-01, IF-05 |
| REQ-15 | LOG | DD-02, DD-05, DD-23 | IF-01 |
| REQ-16 | LOG | DD-10, DD-28, DD-34 | IF-01, IF-05 |
| REQ-17 | LOG, STORE | DD-06, DD-34 | IF-01, IF-03 |
| REQ-18 | LOG, STORE | DD-03, DD-13 | IF-01, IF-02 |
| REQ-19 | LOG, SEC | DD-10, DD-32 | IF-01 |
| REQ-20 | SRCH, STORE | DD-05, DD-23 | IF-01, IF-03 |
| REQ-21 | WIDG | DD-01, DD-02, DD-18 | IF-01, IF-02 |
| REQ-22 | SHELL, WIDG | DD-01, DD-18 | IF-04 |
| REQ-23 | SHELL, WIDG | DD-01, DD-18 | IF-04 |
| REQ-24 | SHELL | DD-01, DD-08, DD-18 | IF-04 |
| REQ-25 | SHELL | DD-01, DD-18 | IF-02, IF-04 |
| REQ-26 | SHELL | DD-01, DD-18 | IF-04 |
| REQ-27 | FRAME | DD-09, DD-19, DD-21, DD-35 | – |
| REQ-28 | FRAME | DD-13 | IF-01 |
| REQ-29 | FRAME, SHELL | DD-32 | IF-01 |
| REQ-30 | FRAME | DD-18 | – |
| REQ-31 | STORE | DD-02, DD-03, DD-13 | IF-03 |
| REQ-32 | STORE | DD-03 | IF-03 |
| REQ-33 | STORE | DD-07 | IF-06 |
| REQ-34 | STORE | DD-07 | IF-06 |
| REQ-35 | STORE | DD-04 | IF-03 |
| REQ-36 | STORE | DD-03, DD-04 | IF-03 |
| REQ-37 | SHELL | DD-08, DD-11 | IF-04 |
| REQ-38 | IME | DD-01, DD-09, DD-12, DD-19, DD-35 | – |
| REQ-39 | IME, LOG | DD-01, DD-10, DD-12, DD-19, DD-20, DD-35 | – |
| REQ-40 | IME | DD-01, DD-12, DD-19 | IF-02 |
| REQ-41 | IME, FRAME | DD-12, DD-20, DD-29 | – |
| REQ-42 | SEC | DD-07, DD-11, DD-12, DD-22, DD-24, DD-25, DD-26, DD-30, DD-32, DD-33 | – |
| REQ-43 | SEC, LOG | DD-12, DD-24, DD-26, DD-28, DD-34 | IF-05 |
| REQ-44 | STORE, SHELL | DD-08 | IF-04 |
| REQ-45 | STORE | DD-07, DD-15 | IF-06 |
| REQ-46 | CAL | DD-15 | IF-01 |
| REQ-47 | SHELL | DD-15, DD-18 | IF-04 |
| REQ-48 | SHELL | DD-18 | IF-04 |
| REQ-49 | FRAME | DD-09, DD-15 | IF-01 |
| REQ-50 | SEC | DD-13, DD-14, DD-29 | – |
| REQ-51 | SEC | DD-02, DD-13, DD-26, DD-27, DD-30, DD-34 | IF-01 |
| REQ-52 | – (환경) | – | – |
| REQ-53 | 전체 | DD-23 | – |
| REQ-54 | SHELL, STORE | DD-23 | – |
| REQ-55 | TASK, CAL, FRAME | DD-23 | IF-01 |
| REQ-56 | STORE | DD-23, DD-34 | IF-03 |
| REQ-57 | – (구성) | DD-01, DD-22 | – |
| REQ-58 | LOG | DD-10, DD-22 | – |
| REQ-59 | STORE | DD-03, DD-22 | – |
| REQ-60 | 전체 | DD-03 | – |
| REQ-61 | 전체 | DD-11, DD-12 | – |
| REQ-62 | 전체 | DD-01, DD-11, DD-12, DD-21 | – |
| REQ-63 | 전체 | DD-01, DD-10 | – |
| REQ-64 | FRAME | DD-09 | – |
| REQ-65 | STORE | DD-05, DD-33 | IF-03 |
| REQ-66 | SHELL | DD-11 | IF-04 |
| REQ-67 | SEC, FRAME | DD-24, DD-29 | IF-01, IF-04 |
| REQ-68 | SHELL | DD-18 | – |
| REQ-69 | STORE, SHELL | DD-03, DD-07, DD-13, DD-27 | IF-01 |
| REQ-70 | LOG, STORE, SEC | DD-10, DD-34 | IF-01, IF-03, IF-05 |
| REQ-71 | – (구성) | DD-22 | – |
| REQ-72 | FRAME | DD-13 | – |
| REQ-73 | FRAME | DD-09 | – |
| REQ-74 | – (릴리스) | DD-11 | – |

## 7 주석 (Notes)
| 약어 | 뜻 |
|---|---|
| CSCI | Computer Software Configuration Item |
| AUMID | Application User Model ID (Windows 앱 식별자) |
| CDP | Chrome DevTools Protocol |
| CSP | Content Security Policy |
| DIP | 기기 독립 픽셀 (배율 적용 전 좌표) |
| DoH | DNS over HTTPS (보안 DNS) |
| FTS5 | SQLite 전문 검색 모듈 |
| IPC | 프로세스 사이 통신 |
| NFC | 유니코드 정규화 형식 C (완성형 한글) |
| PAC / WPAD | 프록시 자동 설정 파일 / 그 파일의 자동 탐색 |
| WAL | SQLite Write-Ahead Logging |
| WER | Windows Error Reporting (Windows 오류 보고) |

설계가 기대는 외부 사실 (판: Electron 45.6.1 = Chromium 156.0.8078.129, Node 24.23.0, SQLite 3.54.1. 2026-12-09 에 1차 출처로 확인. Electron 을 올릴 때 다시 확인한다):
| 사실 | 1차 출처 | 쓰인 곳 |
|---|---|---|
| Electron 45.6.1 의 Chromium·Node 판 | github.com/electron/electron/blob/v45.6.1/DEPS | DD-01 |
| 세션 생성만으로 맞춤법 사전 다운로드가 시작되고, Electron 자신의 시험 실행기도 이를 막는다 | github.com/electron/electron/blob/v45.6.1/spec/index.js (L53-57) | DD-24 |
| 사전 다운로드는 webRequest 를 거치지 않는다 | chromium 156.0.8078.129 `content/browser/storage_partition_impl.cc`, electron PR #53183 | DD-24 |
| `MAP * ^NOTFOUND` 규칙이 모든 NetworkContext 에 적용 | chromium 156 `net/dns/mapped_host_resolver.h`, `services/network/network_context.cc` (L3238-3240) | DD-24 |
| 스위치 범위(`--host-resolver-rules`, `--proxy-server`, `--no-proxy-server`) | github.com/electron/electron/blob/v45.6.1/docs/api/command-line-switches.md | DD-24 |
| Node 망 코드는 세션 통제 밖, `net` 은 Chromium 망 사용 | github.com/electron/electron/blob/v45.6.1/docs/api/net.md | DD-25 |
| `net.client.socket`·`udp.socket` 진단 채널 | github.com/nodejs/node/blob/v24.23.0/lib/net.js (L1580-1598) | DD-25 |
| 구독 처리기에서 소켓을 끊는(destroy) 방식은 막지 못한다: 즉시 끊으면 connect 가 파괴 상태를 되돌려 연결이 맺어지고(수락 3건), 다음 틱에 끊으면 호스트 이름 조회가 이미 나간 뒤다(수락 1건은 main 구독에 안 보인 worker 소켓). 그 소켓에 `blockList`(`0.0.0.0/0`·`::/0`)를 지정하고 `dns` 를 대체하면 막힌다(수락 0건, `ERR_IP_BLOCKED`·`ENOTFOUND`) | 루프백 probe(Electron 45.6.1 내장 Node 24.23.0), github.com/nodejs/node/blob/v24.23.0/lib/net.js (L335, L1436, L1529, L1594-1637) | DD-25 |
| Node 24 권한 모델에 망 범위 없음 | github.com/nodejs/node/blob/v24.23.0/doc/api/permissions.md | DD-25 |
| `node:sqlite` Stability 1.2, defensive 기본 켬, 잠금 대기 기본 0, `backup()` | github.com/nodejs/node/blob/v24.23.0/doc/api/sqlite.md | DD-03, DD-07 |
| `node:sqlite` 는 닫을 때 checkpoint 를 끄는 설정(`SQLITE_DBCONFIG_NO_CKPT_ON_CLOSE`)을 열어 두지 않는다. SQLite 는 연결을 닫을 때 배타 잠금을 얻으면 checkpoint 하고 `-wal`·`-shm` 을 지운다. 다른 읽기 전용 연결이 WAL 모드 DB 에서 읽기를 한 번 해 공유 잠금을 쥐고 있으면 쓰기 연결을 닫아도 본 파일·`-wal` 이 그대로다(WAL 을 켜기 전에 읽었거나 열기만 한 연결은 잠금을 쥐지 않아 checkpoint 된다). 읽기 전용 연결은 배타 잠금을 얻지 못하므로(unix 는 읽기 전용 fd 의 쓰기 잠금이 EBADF, Windows 는 `winLock` 이 읽기 전용 핸들을 거부) 마지막에 닫아도 그대로고 `-wal`·`-shm` 도 지우지 않는다. 남은 `-wal` 의 프레임은 다음에 열 때 본 파일이 바뀌었어도 다시 적용된다. `backup()` 원본이 아닌 연결이 쓰면 복사가 처음부터 다시 시작한다. macOS 에서 Electron 45.6.1 의 Node 로 실행 확인. Windows 는 아래 미확인 항목 | nodejs/node v24.23.0 `src/node_sqlite.cc`(`DatabaseSync::Open`), `deps/sqlite/sqlite3.c`(`sqlite3PagerClose`, `sqlite3WalClose`, `pager_unlock`, `unixLock`, `winLock`, `sqlite3BackupRestart`) | §4.2, DD-03, DD-07 |
| `backup()` 결과는 머리글이 WAL(18·19번 바이트 2)이고, 보통 읽기 전용 연결로 열면 옆에 `-wal`·`-shm` 이 생겨 닫은 뒤에도 남는다. `file:` URL 에 `immutable=1` 을 붙여 읽기 전용으로 열면 옆 파일 없이 `quick_check` 와 행 수가 같다(한글·공백 경로 포함) | macOS 에서 Electron 45.6.1 의 Node 로 실행 확인, sqlite.org/uri.html | DD-07, IF-06 |
| SQLite 3.54.1 내장, FTS5 켜짐 | nodejs/node v24.23.0 `deps/sqlite/sqlite3.h`, `deps/sqlite/unofficial.gni` | DD-03 |
| trigram 은 3자 이상, LIKE 색인 조건 | sqlite.org/fts5.html | §4.3.4 |
| WAL 리셋 버그 범위, 네트워크 파일 시스템 불가 | sqlite.org/wal.html | DD-03, DD-08 |
| Playwright `_electron`: 실험, `--inspect=0`·`--remote-debugging-port=0` 추가, 퓨즈 조건 | github.com/microsoft/playwright v1.65.2 `docs/src/electron-api/class-electron.md`, `packages/playwright-core/src/server/electron/electron.ts` | DD-12 |
| CDP `Input.imeSetComposition`·`insertText`, 조합 사건 순서 | chromium 156 `third_party/blink/public/devtools_protocol/`, `third_party/blink/renderer/core/editing/ime/` | DD-12 |
| 한글 마지막 음절 손실 보고 (열림. 시험판 E4 와 같은 원인인지는 미확정, TP-08 대조 시험) | issues.chromium.org/issues/40798358 | DD-20 |
| 강제 확정 때 input 없음 (열림) | issues.chromium.org/issues/41439787 | DD-19 |
| 한국어 입력기 판 정책 | learn.microsoft.com/windows/client-management/mdm/policy-csp-textinput (ConfigureKoreanIMEVersion) | STP TP-08 (이전 입력기 돌림 항목) |
| NSIS 사용자 설치, 업그레이드 때 자료 유지 | electron-builder 26.18.1 `packages/app-builder-lib/templates/nsis/installer.nsi`, `uninstaller.nsh` | DD-11 |
| 업데이트·제거는 설치 폴더를 통째로 지우고, 제거의 `--delete-app-data` 는 `%APPDATA%\<앱 이름>`(Roaming)만 지운다(데이터 폴더 `%LOCALAPPDATA%\Worknote` 에는 닿지 않음) | electron-builder 26.18 `packages/app-builder-lib/templates/nsis/uninstaller.nsh` | DD-08, DD-11 |
| Electron 은 모든 프로세스에서 `SEM_NOGPFAULTERRORBOX` 를 지우고, `crashReporter.start()` 를 부르지 않으면 충돌이 WER 로 간다 | electron v45.6.1 `shell/common/node_bindings.cc`, `shell/app/electron_main_delegate.cc` | DD-11, DD-24 |
| `WerAddExcludedApplication(…, FALSE)` 는 제외 목록을 HKCU 에 두어 관리자 권한이 필요 없다 | learn.microsoft.com/windows/win32/api/werapi/nf-werapi-weraddexcludedapplication | DD-11 |
| `allowMissingDependencies` 기본 true, pnpm 수집 회귀 | electron-builder 26.18.1 `packages/app-builder-lib/src/configuration.ts`, 릴리스 노트 | DD-11 |
| pnpm 11 설정 위치·설치 스크립트 차단 | github.com/pnpm/pnpm/releases/tag/v11.0.0 | DD-11 |
| `@tiptap/extension-table`·`@tiptap/extension-image` 3.35.2 는 MIT 이고, `@tiptap/pm` 3.35.2 는 prosemirror-tables ^1.8.5(MIT, 최신 1.8.5)에 기댄다 | registry.npmjs.org 패키지 메타데이터(2026-12-09 확인) | DD-10, DD-22 |
| Win+D 동작 | devblogs.microsoft.com/oldnewthing/20241021-00/?p=110393 | DD-18 |
| 창 옵션의 Win32 스타일 대응(`minimizable`, `type:'toolbar'`, `focusable`) | electron v45.6.1 `shell/browser/native_window_views.cc` | DD-18 |
| 로그인 항목 인자·`executableWillLaunchAtLogin` | github.com/electron/electron/blob/v45.6.1/docs/api/app.md | DD-18 |
| 대안 스택의 한국어 입력 결함 | WebView2Feedback #5799·#5808·#5809, flutter #189491 | DD-01 |
| Tiptap 3.35.2 Image 의 attrs(`src`·`alt`·`title`·`width`·`height`)·Markdown 입력 규칙·`allowBase64` 해석 규칙, TableCell·TableHeader 의 `align` attr, TableKit 옵션(칸 `content` 는 옵션이 아님) | github.com/ueberdosis/tiptap/tree/v3.35.2/packages/extension-image, …/extension-table | DD-10 |
| prosemirror-tables 1.8.5 붙여넣기: 커서 칸이면 표를 늘림(`insertCells`·`growTable`), 칸 선택이면 잘림(`clipCells`), 큰 colspan 은 격자 계산이 수 초 이상 | prosemirror-tables 1.8.5 `dist/index.js`, Electron 45.6.1 probe | DD-28 |
| `node:sqlite` 는 `file:` URL 을 `SQLITE_OPEN_URI` 로 열고, SQLite 3.54.1 은 URI authority(UNC 서버 이름)를 거부 | nodejs/node v24.23.0 `src/node_sqlite.cc`, SQLite `sqlite3ParseUri`, sqlite.org/uri.html | DD-07 |
| Electron 45 `clipboard.write` 는 `ClipboardItem[]` 를 받는다(44 에서 바뀜) | electron v45.6.1 `docs/api/clipboard.md`, `electron.d.ts` | DD-34 |
| CSP 소스 일치: standard scheme 이라 `app://asset` 가 호스트로 일치하고, `'self'` 는 `app://main` 만 | Chromium 156 `csp_source.cc`, `source_list_directive.cc` | DD-26 |

확인되지 않은 것 (시험으로 확인할 항목, STP 에 배정):
- `session-created` 의 `setSpellCheckerLanguages([])` 가 시작 다운로드를 취소하는지, 대안인 `setSpellCheckerDictionaryDownloadURL`(사전 주소를 루프백으로 바꿈)이 같은 다운로드를 막는지 (TP-09, 업무용 PC netlog).
- IP 주소를 직접 쓴 URL 이 host-resolver-rules 에 걸리는지 (TP-09 (9)).
- 패키지 판에서 디버깅 스위치 제거의 효과 (TP-09).
- 1~2자 한글 검색어의 LIKE 결과와 속도 (TP-04, TP-10).
- Chrome/macOS 조합 중 Backspace 문제(Tiptap #8626)가 prosemirror-view 1.44.2 에 있는지 (TP-08, macOS).
- 업무용 PC 한국어 입력기로 표 칸에서 조합 중 Tab 이 음절을 잃거나 옮기지 않는지 (TP-08 업무용 PC 점검).
- Windows 에서 오피스 표 복사·브라우저 이미지 복사가 붙여넣기 사건에 HTML 과 이미지 파일 항목을 함께 내는지 (Chromium 156 소스로는 그렇다: `clipboard_win.cc` 가 CF_DIB 가 있으면 image/png 를 알리고 Blink 가 그것을 파일 항목으로 만든다. TP-03, CI Windows 에서 Electron 45 의 `clipboard.write([ClipboardItem])`('text/html' 과 'image/png' 를 한 항목에 넣어 한 번에 기록)로 함께 넣고, 창과 편집기에 초점을 준 뒤 `webContents.paste()`).
- 앱이 main 에서 붙인 `log-net-log` 스위치가 기동 직후 사건까지 담는지 (TP-09 (11), CI 에서 바깥에서 준 스위치의 기록과 비교).
- WebRTC 의 IP 주소 TURN(TCP) 연결이 막히는지 (TP-09 (10) probe).
- `query-session-end` 에서 `preventDefault` 로 미룬 뒤 앱이 끝나면 Windows 가 로그오프를 그대로 이어 가는지, 그동안 보이는 화면 (TP-03, 업무용 PC 점검과 CI 의 WM_QUERYENDSESSION 주입).
- WER 제외 뒤 렌더러·GPU 충돌에서 WER 보고가 생기지 않는지 (TP-09 (4), CI 설치본).
- Windows 에서도 읽기 전용 연결(다른 핸들)이 쥔 공유 잠금이 쓰기 연결을 닫을 때의 배타 잠금을 막아 SM-04 의 본 파일·`-wal` 이 그대로인지, `immutable=1` URL 열기가 Windows 드라이브 경로에서도 옆 파일을 만들지 않는지(UNC 경로는 SQLite 가 URI authority 로 거부하므로 DD-07 은 데이터 폴더 안 사본만 검사한다) (TP-07 REQ-36·REQ-69 곱집합과 백업 시험, CI Windows). 마지막에 닫는 읽기 전용 연결이 checkpoint 하지 않는 것은 코드로 확인했다(`winLock` 이 읽기 전용 핸들의 RESERVED 이상 잠금을 거부).

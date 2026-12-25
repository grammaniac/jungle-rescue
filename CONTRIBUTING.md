# 밀림의 심장 개발 가이드

[grammaniac/jungle-rescue](https://github.com/grammaniac/jungle-rescue/tree/main)의 `main`이 공식 소스입니다. 웹은 [OpenAI Sites](https://jungle-heart-rescue.grammaniac875562.chatgpt.site/)에서 별도로 배포합니다. GitHub에 코드를 올려도 공개 게임은 자동으로 바뀌지 않습니다.

## Mac 또는 클라우드에서 시작하기

첫 복제 때에는 기준 브랜치를 명시합니다.

```sh
git clone --branch main https://github.com/grammaniac/jungle-rescue.git
cd jungle-rescue
python3 scripts/offline.py
python3 -m http.server 8000 --bind 127.0.0.1
```

브라우저에서 http://127.0.0.1:8000/ 을 엽니다. WebGL 2를 지원하는 브라우저를 사용하세요. 설치할 게임 패키지는 없습니다.

놀이터의 두 HTML 파일은 빌드 결과물입니다. 캐릭터, 장면, 음악 또는 놀이터 코드를 변경하면 `python3 scripts/offline.py`를 다시 실행하세요.

## 같은 프로젝트를 여러 도구에서 편집하기

이미 복제한 저장소는 `git status`로 현재 변경을 확인합니다. 미완성 작업이 있다면 먼저 별도 브랜치에 보존하세요. 깨끗한 작업 폴더에서 다음과 같이 기준을 맞춥니다.

```sh
git fetch origin --prune --tags
git switch main
git pull --ff-only origin main
```

- Codex와 Claude Code의 작업은 각각 `codex/기능명`, `claude/기능명`처럼 구분합니다. 각각의 새 작업은 최신 `origin/main`에서 시작합니다.
- 두 도구를 한 컴퓨터에서 동시에 쓰려면 아래 예시처럼 작업 폴더를 분리하세요. 두 폴더가 같은 파일을 동시에 덮어쓰는 일을 피할 수 있습니다.

```sh
git worktree add -b codex/camera ../jungle-camera origin/main
git worktree add -b claude/controls ../jungle-controls origin/main
```

- 작업 폴더별로 변경 파일을 확인하고 커밋합니다. `git push -u origin HEAD`로 해당 작업 브랜치를 올린 다음 대상 브랜치가 `main`인 Pull Request를 만듭니다.
- [GitHub Actions](https://github.com/grammaniac/jungle-rescue/actions/workflows/game.yml) 결과와 변경 내용을 검토하고 병합합니다. 다음 작업을 시작할 때 다시 `main`을 동기화합니다.
- iCloud에는 필요에 따라 소스 백업과 배포 파일을 보관할 수 있습니다. 여러 기기의 코드 변경은 Git 커밋으로 주고받습니다.

## 확인과 배포

GitHub Actions는 Node.js 24와 Python 3에서 [게임 테스트](.github/workflows/game.yml)를 실행합니다. 아래 명령은 버전 확인과 대표 테스트, 다운로드용 파일 제작을 재현합니다.

```sh
node scripts/release.mjs --check
node tests/game.mjs
node tests/expedition.mjs
node tests/drums.mjs
node tests/wildfire.mjs
node arcade/beat/check.mjs
node --test arcade/zone/*.test.cjs
python3 scripts/offline.py
node tests/offline.mjs
```

- `dist/Jungle-V18.0.html`처럼 현재 버전이 포함된 파일이 생성됩니다. 열어서 네트워크가 끊겨도 표지, 오디오와 주요 구간이 작동하는지 점검하세요. 자동 테스트는 실제 기기에서의 조작감까지 보장하지 않습니다.
- 화면이나 구간을 바꿨다면 [README의 브라우저 검사](README.md#실행과-테스트)도 실행하세요. GitHub Actions에는 브라우저가 없어 30단계 시작, 105구간 진입, 공연 기록 보호, 우리들의 사진, 두 표지의 비교, 화면 전환과 두 손가락 조작, 오프라인 파일, 직전 버전에서의 갱신은 로컬에서 확인합니다.
- 동물이나 Tom, Julia의 모습을 바꿨다면 `node scripts/portraits.mjs`로 `friends.webp`를 다시 만듭니다. 사진과 합류 표시에 쓰는 얼굴 31개를 게임 모델에서 그대로 찍습니다. 여기에도 Playwright가 필요합니다.
- 첫 화면에는 후보 표지가 한 벌 더 있습니다. 기본 표지는 그대로이고, 주소 끝에 `?cover=b`를 붙이면 두리, 콩이와 Tom이 있는 후보가 나옵니다. 후보로 만든 단일 파일은 `python3 scripts/offline.py --cover b`로 제작합니다. 그림은 `node scripts/cover.mjs`가 게임 모델에서 그대로 찍으며, 가로 화면용 `cover-b.webp`와 세로 화면용 `cover-b-tall.webp`가 나옵니다. 후보를 채택할 때는 `index.html`의 `--wide`와 `--tall`에 후보 값을 옮기고 미리 불러오는 그림의 이름도 바꿉니다. 채택하지 않으면 두 그림과 `data-cover=b` 규칙을 지웁니다.
- 다음 버전에서는 `scripts/release.mjs`의 버전을 바꾸고 `node scripts/release.mjs`로 시작 화면과 모듈 주소를 함께 갱신합니다.
- 릴리스를 준비할 때는 GitHub에 올린 커밋의 전체 SHA를 대상으로 `v18.0` 형식의 릴리스 초안을 먼저 만들고, 같은 커밋을 가리키는 태그를 푸시합니다. Actions가 테스트를 통과한 HTML을 같은 태그와 SHA의 초안에 첨부합니다. 태그만 만들면 소스와 테스트 결과만 남습니다. 파일을 확인한 뒤 릴리스를 직접 게시합니다.
- Sites에는 같은 커밋의 루트 `index.html`, JavaScript 모듈, `arcade/beat/pose.js`, 빌드된 `arcade/beat.html`과 `arcade/zone.html`, `assets/`, 표지 3종, 후보 표지 `cover-b.webp`와 `cover-b-tall.webp`, 친구들의 얼굴 `friends.webp`, `title.ttf`, `CREDITS.md`, `OFL.txt`, `THREE-LICENSE.txt`를 반영합니다. 게시 전후에 원본과 배포 파일, 시작 화면 버전을 대조합니다.
- 공개하기 전에 `node tests/update.mjs`로 직전 버전에서 올라오고 되돌아가는 과정을 확인합니다. 새 버전에 문제가 생기면 직전 태그의 파일을 같은 주소에 다시 올리세요. V18.0의 직전 버전은 `v17.0`(커밋 `b16c43c`)입니다. 저장 형식이 같아서 기록은 브라우저에 그대로 남습니다. 따로 보관하려면 **설정 → 기록 관리 → 기록 파일 내보내기**를 사용합니다.
- 브라우저 저장 데이터와 비공개 설정, 개인 토큰은 공개 저장소에 포함하지 않습니다.

## 버전 이력

[태그 목록](https://github.com/grammaniac/jungle-rescue/tags)에서 소스가 확인된 버전을 선택할 수 있습니다. V9.1까지는 기존 GitHub 커밋을 보존했습니다. V9.2, V9.3, V10.0, V10.1, V15.0은 보관한 소스 ZIP에서 차례대로 복원했고 각 커밋 메시지에 원본 ZIP의 SHA-256을 기록했습니다. V15.0의 최초 복원 지점은 [dd491dc](https://github.com/grammaniac/jungle-rescue/commit/dd491dc396a950490648eaafbfee14c741e7cf04)입니다. 별도 원본이 없는 중간 개발 단계는 V15.0에 포함되어 있습니다.

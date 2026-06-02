# 📄 One-Pager Deck

> 프로젝트 폴더 하나로, **처음 보는 사람도 30초 안에 이해하는** 한 장짜리 프로젝트 소개 포스터(원페이저)를 만들어 주는 [Claude Code](https://claude.com/claude-code) 스킬.

데모/발표자료 **QR 코드**, 프로젝트명·한줄 소개·문제 정의·해결 방식·동작 흐름·핵심 효과·주요 기술까지 — 제안서·README·코드에서 내용을 자동으로 뽑아 채우고, 골라둔 디자인 템플릿으로 **HTML + 인쇄용 PDF + 고해상도 PNG**를 한 번에 렌더링합니다.

<p align="center">
  <img src="assets/previews/midnight.png" width="24%" alt="midnight">
  <img src="assets/previews/aurora.png"   width="24%" alt="aurora">
  <img src="assets/previews/pop.png"       width="24%" alt="pop">
  <img src="assets/previews/paper.png"     width="24%" alt="paper">
</p>

---

## ✨ 무엇을 만들어 주나요

한 장 안에 첫 방문자가 궁금해할 모든 것을 담습니다:

| 블록 | 내용 |
|------|------|
| **헤더** | 프로젝트명 + 한줄 소개(한줄 pitch) |
| **QR 링크** | 데모 링크 + QR, 발표자료 링크 + QR (스캔하면 바로 이동) |
| **어떻게 동작하나요** | 입력 → 처리 → 결과 3단계 플로우 *(첫인상 이해의 핵심)* |
| **문제 정의 / 해결 방식** | 어떤 문제를, 어떻게 푸는지 |
| **핵심 효과** | before→after 숫자 등 임팩트 지표 |
| **이런 분께 / 차별점** | 누구를 위한 것인지, 무엇이 다른지 |
| **주요 기술** | 실제 사용 스택 |

출력물 3종:

- `one-pager.html` — QR·이미지가 모두 내장된 **자체 완결형** 파일. 그대로 보내면 어디서든 열립니다.
- `one-pager.pdf` — 단일 페이지 **인쇄용** PDF.
- `one-pager.png` — 2배 해상도(2000×3000) **이미지**. 슬랙·슬라이드·썸네일용.

---

## 🎨 디자인 템플릿

| 템플릿 | 분위기 | 추천 |
|--------|--------|------|
| `aurora`   | 밝은 SaaS, 인디고→바이올렛 그라데이션 | 가장 무난한 기본값 |
| `midnight` | 다크 + 네온, 개발자 감성 | AI/ML·인프라·개발 도구 |
| `paper`    | 미니멀 에디토리얼, 세리프 | 연구·academic·진지한 톤 |
| `pop`      | 볼드 해커톤 에너지, 큰 타이포 | 데모데이·해커톤·학생 쇼케이스 |

> 브랜드 컬러·로고·폰트가 있으면 그대로 반영할 수 있습니다.

---

## 🚀 설치

이 스킬은 Claude Code의 개인 스킬 디렉터리에 두면 바로 인식됩니다.

```bash
git clone https://github.com/sunwoong-upstage/claude-one-pager-deck.git \
  ~/.claude/skills/one-pager-deck
```

> 디렉터리 이름은 반드시 `one-pager-deck` 여야 합니다(스킬 이름과 일치).

### 요구 사항

| 도구 | 용도 | 비고 |
|------|------|------|
| [`uv`](https://docs.astral.sh/uv/) | QR 코드 생성(`segno`) | `uv run --with segno` 로 의존성 자동 설치 |
| **Node.js** | 포스터 렌더링 스크립트 | 별도 npm 설치 불필요 |
| **Chrome / Chromium / Edge** | HTML→PDF·PNG 렌더 | 이미 깔려 있으면 됨. 위치가 특이하면 `CHROME_PATH` 지정 |

설치형 의존성이 없어 새 머신에서도 바로 동작합니다.

---

## 💡 사용법

Claude Code 세션에서 자연어로 요청하면 됩니다. 스킬이 자동으로 트리거됩니다:

```
team11 프로젝트로 원페이저 만들어줘
```
```
~/dev/my-app 폴더 기반으로 데모데이 포스터 한 장 만들어줘
```
```
make a one-pager for the project in ./hackathon-app
```

트리거 키워드: `원페이저`, `one-pager`, `프로젝트 소개 포스터`, `데모데이/해커톤 포스터`, `project intro poster`, `demo day poster` 등.

### 진행 흐름

1. **분석** — 지정한 프로젝트 폴더의 제안서·README·코드를 읽어 내용 초안을 만듭니다.
2. **확인** — 초안을 보여주고, 빈 칸과 **데모/발표자료 링크**(QR용)를 물어봅니다.
3. **템플릿 선택** — aurora / midnight / paper / pop 중 선택.
4. **생성** — QR 생성 → 포스터 작성 → PDF·PNG 렌더 → 시각 검수 후 전달.

> 링크가 아직 없으면? 날조하지 않고 GitHub 레포로 연결하거나 "준비 중" 카드로 표시합니다.

### 수동으로 직접 돌리기 (선택)

스킬 없이 스크립트만 쓸 수도 있습니다:

```bash
# 1) QR 생성
uv run --with segno scripts/qr.py "https://demo.example.com" out/images/qr-demo.png 10 "#1a1c2e"

# 2) 템플릿 복사 후 내용 편집 (EDIT: 마커 영역을 채우면 됨)
cp templates/midnight/template.html out/poster.html

# 3) 렌더 (캔버스 크기는 자동 감지)
node scripts/render.js out/poster.html
# → out/dist/one-pager.{html,pdf,png}
```

---

## 📁 구조

```
one-pager-deck/
├── SKILL.md                  # 스킬 워크플로우(분석→확인→생성→검수)
├── templates/                # 4종 디자인 (각각 self-contained HTML)
│   ├── aurora/ midnight/ paper/ pop/
├── scripts/
│   ├── qr.py                 # QR 생성 (segno, 의존성 자동)
│   └── render.js             # HTML→PDF+PNG (headless Chrome, 높이 자동 감지)
├── evals/                    # 테스트용 평가 케이스
└── assets/previews/          # 템플릿 미리보기 이미지
```

---

## 🛠 커스터마이징

- **새 템플릿 추가** — `templates/<이름>/template.html` 로 추가하면 스킬이 자동으로 목록에 포함합니다(`EDIT:` 마커와 1000×N 캔버스 규칙만 따르면 됨).
- **캔버스 높이** — 내용이 많으면 `@page { size: 1000px <H>px }` 와 `.poster { height: <H>px }` 만 같이 키우면 렌더러가 자동으로 따라갑니다.
- **색·폰트** — 각 템플릿 상단 CSS 변수(`--c1/--c2`, accent, font)만 바꾸면 됩니다.

---

## 📝 라이선스

[MIT](LICENSE)

---

<p align="center"><sub>Built with Claude Code · 🤖</sub></p>

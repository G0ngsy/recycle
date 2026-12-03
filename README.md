# 분리수거 AI

사진 속 물체의 **재질 후보와 분리배출 마크를 확인하고, 사용자가 확정한 품목에 맞춰 지역별 배출 정보를 안내하는 웹앱**입니다.

<img src="frontend/public/brand-mark-clear.svg" alt="분리수거 AI 로고" width="96" />

React 웹 화면과 FastAPI 서버로 구성합니다. 모바일 브라우저와 PC에서 이용할 수 있으며, 사진 재질 분석은 **실제 휴대폰 환경의 정확도 검증 전인 실험 기능**입니다.

## 주요 기능

| 기능 | 현재 동작 |
| --- | --- |
| 사진 촬영·업로드 | 카메라 또는 앨범에서 물체 하나의 사진 선택, PC 드래그 지원 |
| 재질 후보 | TrashNet으로 추가 학습한 MobileNetV3 Small의 상위 후보 표시 |
| 마크 확인 | EasyOCR로 분리배출 표시의 텍스트·세부 재질 분석 |
| 품목 확인 | 사진 분석 후 사용자가 품목명을 확인·수정한 뒤 안내 요청 |
| 품목명 검색 | 직접 입력·추천 품목·캐릭터 품목을 통한 안내 조회 |
| 지역 설정 | 첫 이용 시 기본 지역·배출장소 저장, 홈에서 확인·변경 |
| 배출 안내 | 선택한 관리번호의 장소·요일·시간·방법, AI 참고 설명, 공식 PDF 근거 표시 |
| 내 기록 | 안내 저장·조회·삭제 취소, 저장 당시 안내와 최신 조회 구분 |
| 화면 이동 | 뒤로가기 입력·사진·스크롤 복원, 페이드 업·푸시 전환, 동작 줄이기 지원 |

기본 지역과 기록은 현재 브라우저에 저장합니다. 다른 기기로 동기화하지 않으며, 새 기록에 원본 사진을 저장하지 않습니다. 화면 복원용 임시 상태는 새로고침·탭 종료 이후까지 보존을 보장하지 않습니다. 결과에서 지역을 바꾸는 조회는 홈의 기본 지역을 덮어쓰지 않습니다.

## 사용자 흐름

- **첫 이용:** 지역·실제 배출장소 선택 → 기본 지역 저장 → 홈
- **사진:** 촬영 또는 앨범 선택 → 사진 분석 → 품목 확인 → 배출 안내
- **검색:** 품목 입력 또는 추천 선택 → 배출 안내
- **기록:** 내 기록 → 저장 당시 안내 → 필요하면 지역을 선택해 최신 정보 조회

지역이 저장되지 않은 경로에서는 입력한 품목과 사진을 유지한 채 지역 선택으로 이동합니다. 분석 대기·오류 시 직접 입력 경로를 제공하고, 안내 생성 중에도 지역 정보와 공식 근거를 먼저 조회합니다.

## 구조와 기술

```mermaid
flowchart LR
    User[사용자: 촬영·검색·품목 확인] --> Web[React + TypeScript + Vite]
    Web --> API[FastAPI]
    Web --> Local[브라우저 저장: 기본 지역·안내 기록]
    API --> Material[MobileNetV3 Small: 재질 후보]
    API --> OCR[EasyOCR: 마크 텍스트]
    API --> Data[공공데이터: 관리번호별 배출 정보]
    API --> PDF[2018 환경부 가이드라인: 검색·원문]
    API --> AI[Ollama / EXAONE: 참고 설명]
```

| 영역 | 사용 기술·역할 |
| --- | --- |
| 프런트엔드 | React 19, TypeScript, React Router, Vite 6, Tailwind CSS, Lucide |
| 백엔드 | FastAPI, Uvicorn, Python |
| 사진 분석 | PyTorch·Torchvision / MobileNetV3 Small, EasyOCR, OpenCV, Pillow |
| 안내 생성 | 기본 Ollama / EXAONE 3.5, 선택적으로 Hugging Face 호출 설정 |
| 데이터 | 생활쓰레기 배출 정보 JSON, 환경부 PDF 및 페이지별 검색 색인 |
| 검사 | Vitest, pytest, TypeScript, ESLint |

현재 화면 전환은 CSS로 구현합니다. 코드에 남아 있는 YOLO·Neo4j 보조 기능은 현재 사진 분석·배출 안내 API의 실행 경로에 연결하지 않았습니다.

## 로컬 실행

아래는 **Windows PowerShell** 기준입니다. 프로젝트 기준 환경은 Node.js 20.x와 Python 3.11.x이며 Python 버전은 `.python-version`에 기록합니다. 모델 가중치·가상환경·실제 `.env`는 저장소에 포함하지 않습니다.

### 1. 프로젝트 받기

```powershell
git clone https://github.com/G0ngsy/recycle.git
cd recycle
```

### 2. 백엔드 — 첫 번째 터미널

```powershell
cd backend
py -3.11 -m venv venv
.\venv\Scripts\python.exe -m pip install -r requirements.txt
if (!(Test-Path .env)) { Copy-Item .env.example .env }
.\venv\Scripts\python.exe -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

- 상태 확인: <http://127.0.0.1:8000/health>
- API 문서: <http://127.0.0.1:8000/docs>
- 가상환경을 활성화하지 않아도 위 명령은 해당 가상환경의 Python을 사용합니다.

### 3. 프런트엔드 — 두 번째 터미널

프로젝트 루트에서 실행합니다.

```powershell
cd frontend
if (!(Test-Path .env)) { Copy-Item .env.example .env }
npm ci
npm run dev -- --host 127.0.0.1 --port 3000 --strictPort
```

<http://127.0.0.1:3000/>에서 앱을 엽니다. 이미 `.env`가 있다면 기존 설정을 유지합니다.

**3001 포트를 사용할 때:** 프런트 실행 명령의 포트를 `3001`로 바꾸고, `backend/.env`의 `ALLOWED_ORIGINS`에 `http://127.0.0.1:3001`을 추가한 뒤 백엔드를 다시 시작합니다. 기본 CORS는 `localhost:3000`과 `127.0.0.1:3000`만 허용합니다.

### 4. AI·사진 모델 준비

서버 실행과 각 모델의 준비는 별개입니다. 저장소를 복제한 것만으로 학습 가중치가 배치되지는 않습니다.

| 기능 | 필요한 준비 | 준비되지 않았을 때 |
| --- | --- | --- |
| 지역 정보·PDF 근거 | 저장소에 포함한 JSON·PDF | 파일이 없으면 해당 데이터 조회 실패 |
| AI 참고 설명 | Ollama 실행 및 `.env`의 `OLLAMA_MODEL`과 같은 모델 준비 | 확인 필요 상태로 표시, 지역·공식 정보 조회 유지 |
| OCR 마크 확인 | EasyOCR 한국어·영어 가중치 | OCR 실패 표시, 재질 후보·직접 입력 이용 |
| 재질 분류 | 아래 TrashNet 준비·학습 또는 같은 형식의 모델 폴더 배치 | 모델 없음 표시, OCR·직접 입력 이용 |

Ollama를 설치한 환경에서 기본 모델은 다음과 같이 준비합니다.

```powershell
ollama pull exaone3.5
```

백엔드 템플릿은 `USE_OLLAMA=true`, `OLLAMA_MODEL=exaone3.5`, `AI_TIMEOUT_SECONDS=60`을 사용합니다. 다른 모델 이름을 받았다면 설정도 맞춰주세요. 원격 제공자 설정을 사용할 경우에는 해당 모델 지원 여부와 토큰을 별도로 확인해야 합니다.

EasyOCR는 기본적으로 최초 실행 시 가중치를 내려받을 수 있습니다. 미리 준비한 환경에서는 `EASYOCR_MODEL_DIR`를 지정하고 `EASYOCR_DOWNLOAD_ENABLED=false`로 설정합니다. CPU가 기본이며 GPU 사용은 검증된 CUDA 환경에서만 켭니다.

## 사진 재질 분류: TrashNet

**골판지·유리·금속·종이·플라스틱·기타** 6개 분류의 후보를 제공합니다. 모델 점수는 정답 확률이 아니며, 유리를 유리병으로, 금속을 캔으로 자동 확정하지 않습니다. `trash`는 일반쓰레기 배출 판정으로 사용하지 않습니다.

- 원본: [TrashNet 저장소](https://github.com/garythung/trashnet), [Hugging Face 데이터](https://huggingface.co/datasets/garythung/trashnet/tree/main)
- 원본 2,527장에 손상·픽셀 중복·직접 검토한 변형 사진 검사를 적용합니다.
- 검토된 분리: 2,501장, 학습 1,748 / 검증 373 / 평가 380장. 원본 다운로드 폴더는 수정하지 않습니다.
- 평가·API 전처리: RGB·EXIF 방향 보정, 256 resize, 224 center crop, ImageNet 정규화.
- 학습: ImageNet 사전 학습, 분류층 5회·전체 미세조정 최대 20회, AdamW, 배치 32, 분류별 손실 가중치, 학습 사진에만 증강, 검증 macro-F1 기준 조기 종료.
- 검증 데이터의 분류별 정밀도 90%·최소 예측 10건으로 후보 표시 기준을 구합니다. 해당 기준을 확보하지 못하거나 점수가 낮으면 추가 확인을 요구합니다.

<details>
<summary>데이터 준비·학습 명령과 산출물</summary>

프로젝트 루트에서 실행합니다. 아래 `C:\data\dataset-resized`는 `cardboard`, `glass`, `metal`, `paper`, `plastic`, `trash` 폴더가 있는 **실제 원본 경로**로 바꿔주세요.

```powershell
# 기존 가상환경에 사진 분류 의존성 설치
backend\venv\Scripts\python.exe -m pip install -r backend/requirements-material.txt
backend\venv\Scripts\python.exe backend/scripts/prepare_trashnet.py "C:\data\dataset-resized" --output backend/data/trashnet-reviewed-v2 --reviewed-groups backend/data/trashnet_reviewed_groups.json
$env:TORCH_HOME = "$PWD\backend\.cache\torch"
backend\venv\Scripts\python.exe backend/scripts/train_trashnet.py
```

검증한 RTX 4070용 CUDA 12.4 패키지 조합을 재현하려면 `requirements-material.txt` 설치 전에 아래 명령을 사용합니다. GPU·드라이버가 다른 환경에 그대로 적용하지 마세요.

```powershell
backend\venv\Scripts\python.exe -m pip install torch==2.6.0 torchvision==0.21.0 --index-url https://download.pytorch.org/whl/cu124
```

- `backend/data/trashnet-reviewed-v2/manifest.json`: 검사·중복 제외·분리 기록
- `backend/data/trashnet_reviewed_groups.json`: 원본 픽셀 해시가 있는 수동 검토 목록
- `backend/models/trashnet-reviewed-v2/model.pt`: 검증에서 선택한 가중치
- `backend/models/trashnet-reviewed-v2/metadata.json`: 분류 순서·전처리·점수 기준·모델 버전
- `backend/models/trashnet-reviewed-v2/evaluation.json`: 학습 기록·평가 지표·혼동행렬

데이터 준비는 출력 폴더가 비어 있지 않거나 검토 목록의 원본 해시가 달라지면 중단합니다. 다시 학습할 때는 준비·학습 명령에 새 `--output` 및 해당 `--data` 경로를 지정하세요. 유사도 검사만으로 자동 삭제하지 않습니다.

모델은 최초 사진 분석 요청에서 CPU로 한 번 로딩하며 요청 중 재학습하거나 가중치를 다운로드하지 않습니다. `MATERIAL_MODEL_DIR`로 폴더를 바꿀 수 있고, 모델 변경 후 백엔드 재시작이 필요합니다.

</details>

2026-10-12 재검증 기록의 평가 380장 정확도는 **86.6%**, macro-F1은 **0.858**입니다. 이는 TrashNet 평가 결과이며 실제 휴대폰 정확도가 아닙니다. 유사 중복 검사의 한계와 분류별 혼동은 [재검증 보고서](docs/project-audit-2026-10-12.md)를 참고하세요. [첫 학습 기록](docs/trashnet-evaluation.md)의 86.2%와는 데이터 분리가 달라 직접 성능 향상으로 비교하지 않습니다.

## 지역 데이터와 공식 근거

| 자료 | 사용 방식 |
| --- | --- |
| [생활쓰레기 배출 정보](https://www.data.go.kr/data/15025450/standard.do) | 앱용 `waste_records.json` 10,187건, 관리번호별 실제 배출장소 한 건 조회 |
| 환경부 분리배출 가이드라인 | 2018년 PDF 36쪽과 검색 색인, 품목별 발췌·원문 쪽 번호 제공 |
| EXAONE | 품목별 참고 설명 생성, 지역 요일·시간·장소는 공공데이터 그대로 표시 |

여러 장소가 있는 시·군·구는 `managementId`를 선택해야 합니다. 오래된 자료나 누락된 값은 ‘확인 필요’로 표시하며, 지역 데이터 기준일과 가이드라인의 **2018년** 표기를 유지합니다. PDF 검색 결과나 AI 답변으로 재활용 여부를 확정하지 않습니다.

[환경부 원문 게시물](https://mcee.go.kr/home/web/board/read.do?boardId=875840&boardMasterId=54&maxIndexPages=10&maxPageItems=10&menuId=10181&pagerOffset=0)의 자료를 보관하며, 검색 색인에는 PDF의 SHA-256을 기록합니다. 다른 판본으로 교체할 때는 쪽 수와 주요 쪽 검증 기준도 갱신해야 합니다.

```powershell
# 프로젝트 루트: CP949 원본 CSV를 앱용 JSON으로 변환
backend\venv\Scripts\python.exe backend/scripts/import_waste_csv.py "C:\data\생활쓰레기배출정보.csv"
# 보관한 PDF와 검색 색인의 일치 여부 확인
backend\venv\Scripts\python.exe backend/scripts/import_guideline_pdf.py --check
```

CSV 변환기는 필수 열·행 수·관리번호 중복·기준일을 검사합니다. 관리번호가 다른 공식 기록은 유사하다는 이유만으로 합치지 않습니다. 과거 시도별 JSON은 현재 API 조회에 사용하지 않습니다.

## API

| 메서드·경로 | 용도 |
| --- | --- |
| `GET /health` | 서버 상태 |
| `GET /api/regions` | 지원 시·도 |
| `GET /api/regions/{sido}/sigungu` | 시·군·구 |
| `GET /api/regions/{sido}/sigungu/{sigungu}/waste-records` | 장소 후보, `q`·`limit`·`offset` 지원 |
| `POST /api/analyze-image` | JPEG/PNG Data URL의 OCR·재질 후보 |
| `POST /api/recycling-context` | AI 생성과 독립적인 지역 정보·공식 근거 선조회 |
| `POST /api/recycling-guide` | 확정한 품목의 참고 안내·지역 정보·공식 근거 |
| `GET /api/guideline/search?q=페트병&limit=2` | 공식 발췌 검색 |
| `GET /api/guideline/pdf` | 원문 PDF, `#page=9`로 쪽 이동 |

안내·선조회 요청은 `itemName`, `sido`, `sigungu`, `managementId`를 사용합니다. 상세 요청·응답은 실행 중인 서버의 `/docs`에서 확인할 수 있습니다. 장소 선택 누락은 `409`, 일치하지 않는 지역·관리번호는 `404`입니다.

사진 응답은 기존 `category`, `material`, `texts`와 함께 `ocrStatus`, `materialPrediction`, `materialConflict`를 제공합니다. 지원하지 않는 형식·손상 이미지는 거절하며 API 이미지 크기는 기본 5MB까지입니다. AI 실패 시 `guideStatus: "unavailable"`, `isRecyclable: null`로 반환하고 조회 가능한 지역·공식 정보를 유지합니다.

## 검사

```powershell
# frontend 폴더
npm run typecheck
npm run lint
npm test
npm run build
```

```powershell
# backend 폴더
.\venv\Scripts\python.exe -m pip install -r requirements-test.txt
.\venv\Scripts\python.exe -m pytest -q
```

2026-12-03 기준 로컬 검사: **프런트엔드 44개·백엔드 64개 통과**, OCR 실환경 통합 검사 1개는 기본 실행에서 건너뜁니다. 타입 검사·린트·빌드도 통과했습니다. 실제 브라우저에서 검색 복원, 사진 업로드·품목 복원, AI 대기 중 지역 정보 표시, 기록 저장·삭제 취소와 기본 지역 유지 흐름을 확인했습니다. 이 결과는 인식 정확도·전체 기기 호환성을 보장하지 않습니다.

<details>
<summary>실제 OCR 통합 검사</summary>

기본 테스트는 OCR 가중치를 내려받거나 실행하지 않습니다. 런타임·한국어·영어 가중치를 미리 준비한 뒤 `backend`에서 실행합니다.

```powershell
$env:RUN_OCR_INTEGRATION='1'
$env:EASYOCR_GPU='false'
$env:EASYOCR_MODEL_DIR='C:\models\EasyOCR'
$env:EASYOCR_DOWNLOAD_ENABLED='false'
.\venv\Scripts\python.exe -m pytest tests/integration/test_ocr_marks.py -m ocr -v
```

결과는 Git 제외 대상인 `backend/test-results/ocr-baseline.json`에 저장합니다. `OCR_ENFORCE_THRESHOLDS=1`로 분류 90%·세부 재질 80% 기준을 강제할 수 있습니다. 2026-10-12 기록의 OCR 원본 분류 일치율은 87.5%로 목표에 못 미쳤습니다. 통합 검사의 기록 모드 통과를 출시 기준 충족으로 해석하지 않습니다.

</details>

## 현재 범위와 남은 과제

- 사진 한 장의 단일 물체 재질 후보와 사용자 확인을 통한 안내를 제공합니다. 실시간 영상 판별·여러 물체 탐지·TACO 학습·PET/PP 구분·오염 및 코팅 판별은 구현 범위에 포함하지 않았습니다.
- 국내 포장재·다양한 배경과 조명·빈 배경·일반 물체의 별도 평가가 필요합니다. 실제 휴대폰 촬영·소프트 키보드·글자 확대·화면 읽기 도구 검증도 남아 있습니다.
- 온디바이스·오프라인 기능과 기기 간 기록 동기화는 구현하지 않았습니다. API 서버가 필요하며 현재 Tailwind CDN·웹 폰트도 외부에서 받습니다.
- 가이드라인은 2018년 자료이고 지역 자료도 오래되거나 누락된 항목이 있습니다. 배출 전 해당 지자체의 최신 안내를 확인해야 합니다.
- 기본 설정은 로컬 개발용입니다. 외부 운영 시 HTTPS·접근 제어·배포 환경의 허용 출처 설정을 별도로 준비해야 합니다. 실제 토큰·비밀번호·원본 학습 이미지·가중치·캐시는 커밋하지 않습니다.

## 프로젝트 문서

- [사용자 흐름·UI/UX 개선 및 검증](docs/ui-ux-review-2026-12-01.md)
- [기본 지역 저장 설계](docs/saved-region-2026-11-02.md)
- [Stitch 디자인 반영](docs/stitch-design-2026-11-04.md)
- [구현·데이터 재검증과 최신 모델 평가](docs/project-audit-2026-10-12.md)
- [초기 학습 기록](docs/trashnet-evaluation.md)
- [기획 기록](PLANNING.md)

데이터와 모델을 재배포하거나 다른 용도로 활용할 때는 각 원본 제공처의 이용 조건을 확인해주세요.

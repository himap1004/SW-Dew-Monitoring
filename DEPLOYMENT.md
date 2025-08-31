# 🚀 GitHub Pages 배포 가이드

이 프로젝트를 GitHub Pages에 배포하는 방법을 안내합니다.

## 📋 사전 준비

1. **GitHub 계정**: GitHub 계정이 필요합니다.
2. **Git 설치**: 로컬에 Git이 설치되어 있어야 합니다.

## 🔧 배포 단계

### 1. GitHub 저장소 생성

1. GitHub에 로그인
2. "New repository" 클릭
3. 저장소 이름 입력: `electrical-panel-condensation-monitor`
4. "Public" 선택
5. "Create repository" 클릭

### 2. 로컬 프로젝트를 GitHub에 업로드

```bash
# 프로젝트 디렉토리로 이동
cd electrical-panel-condensation-monitor

# Git 초기화
git init

# 파일 추가
git add .

# 첫 번째 커밋
git commit -m "Initial commit: Electrical Panel Condensation Monitor"

# 원격 저장소 추가 (YOUR_USERNAME을 실제 사용자명으로 변경)
git remote add origin https://github.com/YOUR_USERNAME/electrical-panel-condensation-monitor.git

# 메인 브랜치로 푸시
git branch -M main
git push -u origin main
```

### 3. GitHub Pages 설정

1. GitHub 저장소 페이지로 이동
2. "Settings" 탭 클릭
3. 왼쪽 메뉴에서 "Pages" 클릭
4. "Source" 섹션에서 "Deploy from a branch" 선택
5. "Branch" 드롭다운에서 "main" 선택
6. "Folder" 드롭다운에서 "/ (root)" 선택
7. "Save" 클릭

### 4. 배포 확인

- 몇 분 후 `https://YOUR_USERNAME.github.io/electrical-panel-condensation-monitor/`에서 접속 가능
- 배포 상태는 저장소의 "Actions" 탭에서 확인 가능

## 🔄 업데이트 배포

코드를 수정한 후 새로운 버전을 배포하려면:

```bash
# 변경사항 추가
git add .

# 커밋
git commit -m "Update: [변경사항 설명]"

# GitHub에 푸시
git push origin main
```

## 🌐 커스텀 도메인 설정 (선택사항)

### 1. 도메인 구매
- 원하는 도메인을 구매합니다.

### 2. DNS 설정
- 도메인 제공업체에서 DNS 레코드를 설정합니다:
  - Type: `CNAME`
  - Name: `@` 또는 `www`
  - Value: `YOUR_USERNAME.github.io`

### 3. GitHub Pages 설정
1. 저장소 Settings → Pages
2. "Custom domain" 섹션에 도메인 입력
3. "Save" 클릭
4. "Enforce HTTPS" 체크박스 선택

## 🛠️ 문제 해결

### 배포가 안 되는 경우
1. **파일명 확인**: `index.html`이 루트 디렉토리에 있는지 확인
2. **브랜치 확인**: 올바른 브랜치에서 배포하고 있는지 확인
3. **권한 확인**: 저장소에 대한 쓰기 권한이 있는지 확인

### HTTPS 오류
1. Settings → Pages에서 "Enforce HTTPS" 체크
2. DNS 설정이 올바른지 확인

### 404 오류
1. 파일 경로가 올바른지 확인
2. `index.html`이 루트 디렉토리에 있는지 확인

## 📱 모바일 최적화

배포 후 모바일에서 테스트하여 다음을 확인하세요:

- ✅ 반응형 디자인이 제대로 작동하는지
- ✅ 터치 인터페이스가 원활한지
- ✅ 차트가 모바일에서 잘 보이는지

## 🔍 성능 최적화

### 이미지 최적화
- 이미지가 있다면 WebP 형식으로 변환
- 적절한 크기로 리사이징

### 코드 최적화
- CSS/JS 파일 압축
- 불필요한 코드 제거

## 📊 분석 도구 추가

### Google Analytics
```html
<!-- index.html의 <head> 섹션에 추가 -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_MEASUREMENT_ID');
</script>
```

### GitHub Pages 상태 확인
- 저장소의 "Actions" 탭에서 배포 상태 확인
- "Pages" 탭에서 도메인 및 HTTPS 상태 확인

## 🎯 추가 팁

1. **README 업데이트**: 배포 URL을 README에 추가
2. **이슈 템플릿**: 버그 리포트를 위한 이슈 템플릿 생성
3. **위키**: 프로젝트 위키에 상세한 사용법 추가
4. **릴리즈**: 주요 업데이트마다 GitHub 릴리즈 생성

---

배포가 완료되면 프로젝트를 더 많은 사람들과 공유할 수 있습니다! 🎉

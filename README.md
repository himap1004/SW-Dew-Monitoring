# 🏭 배전반 결로감시 시스템 (Electrical Panel Condensation Monitoring System)

실시간으로 배전반의 결로 발생 위험을 모니터링하고 예측하는 웹 기반 시스템입니다.

## 🌟 주요 기능

### 📊 실시간 모니터링
- **온도, 상대습도, 표면온도, 부하전류** 실시간 입력 및 모니터링
- **이슬점 계산**: Magnus 공식을 사용한 정확한 이슬점 계산
- **결로 위험도 분석**: Δdp (표면온도 - 이슬점) 기반 위험도 평가
- **ML 기반 예측**: 결로 발생 확률 예측 (LightGBM, Random Forest, Neural Network)

### 📈 시각화 및 차트
- **포화 수증기압 곡선**: 절대습도 vs 온도 그래프
- **안전 영역 구분**: 정상(녹색), 주의(주황), 경고(빨강) 영역 시각화
- **실시간 포인트 표시**: 현재 측정 위치 및 이슬점 표시
- **반응형 차트**: Chart.js 기반 인터랙티브 차트

### 🚨 알람 시스템
- **자동 알람**: 위험 상태 감지 시 모달 팝업 및 시각적 경고
- **중복 알람 방지**: 알람 확인 후 동일한 상태에서는 재발생 방지
- **히스테리시스**: 3초 지연으로 깜빡임 방지

### 🔧 고급 기능
- **센서 융합**: 다중 센서 데이터 융합 (가중평균, 칼만필터, 중간값)
- **실시간 업데이트**: 1초마다 상태 재계산
- **이벤트 로그**: 시스템 상태 변화 기록
- **반응형 디자인**: Bootstrap 5.3.0 기반 모바일 친화적 UI

## 🛠️ 기술 스택

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **UI Framework**: Bootstrap 5.3.0
- **차트 라이브러리**: Chart.js
- **아이콘**: Font Awesome 6.4.0
- **폰트**: Pretendard Variable
- **서버**: Python HTTP Server (개발용)

## 📋 설치 및 실행

### 1. 저장소 클론
```bash
git clone https://github.com/your-username/electrical-panel-condensation-monitor.git
cd electrical-panel-condensation-monitor
```

### 2. 로컬 서버 실행
```bash
# Python 3.x
python -m http.server 8000

# 또는 Python 2.x
python -m SimpleHTTPServer 8000
```

### 3. 브라우저에서 접속
```
http://localhost:8000
```

## 📖 사용법

### 기본 모니터링
1. **센서 데이터 입력**: 온도, 상대습도, 표면온도, 부하전류 값 입력
2. **실시간 모니터링**: 시스템이 자동으로 이슬점, Δdp, 결로확률 계산
3. **상태 확인**: 정상/주의/경고 상태를 색상으로 구분하여 표시

### 고급 설정
- **센서 융합**: 다중 센서 사용 시 융합 방법 선택
- **ML 모델**: 예측 모델 변경 (LightGBM, Random Forest, Neural Network)
- **테스트**: `test.html`에서 시스템 기능 테스트

### 알람 관리
- **자동 알람**: 위험 상태 시 자동 팝업
- **알람 확인**: "알람 확인" 버튼으로 알람 해제
- **로그 확인**: 이벤트 로그에서 상태 변화 기록 확인

## 🔬 계산 공식

### 이슬점 계산 (Magnus 공식)
```
Tdp = (b × α) / (a - α)
where: α = (a × T) / (b + T) + ln(RH/100)
a = 17.27, b = 237.7
```

### 절대습도 계산
```
절대습도 = (RH/100) × 0.622 × es / 1013.25 × 1000 (g/m³)
where: es = 6.112 × exp((17.27 × T) / (T + 237.7))
```

### 결로 위험도
```
Δdp = T_surface - Tdp
```

## 📊 상태 분류 기준

| 상태 | Δdp 범위 | 결로확률 | 조치사항 |
|------|----------|----------|----------|
| **정상** | > 5°C | < 50% | 현재 설정 유지 |
| **주의** | 2-5°C | 50-70% | 주기적 모니터링 |
| **경고** | ≤ 2°C | ≥ 70% | 즉시 조치 필요 |

## 🎯 주요 특징

### 🔍 정확한 계산
- **Magnus 공식**: 과학적으로 검증된 이슬점 계산
- **절대습도 변환**: 상대습도 입력 → 절대습도 자동 변환
- **실시간 업데이트**: 입력값 변경 시 즉시 재계산

### 🎨 직관적 UI
- **색상 코딩**: 상태별 색상 구분 (녹색/주황/빨강)
- **진행바**: 위험도 시각적 표현
- **반응형**: 모바일/태블릿/데스크톱 지원

### 🛡️ 안정성
- **히스테리시스**: 상태 변화 시 3초 지연으로 안정성 확보
- **중복 알람 방지**: 불필요한 알람 반복 방지
- **에러 처리**: 잘못된 입력값에 대한 안전한 처리

## 📁 프로젝트 구조

```
electrical-panel-condensation-monitor/
├── index.html          # 메인 웹 애플리케이션
├── script.js           # 핵심 JavaScript 로직
├── test.html           # 시스템 테스트 페이지
├── README.md           # 프로젝트 문서
└── .gitignore          # Git 무시 파일
```

## 🧪 테스트

`test.html` 페이지에서 다음 기능들을 테스트할 수 있습니다:

- ✅ 시스템 상태 확인
- ⚠️ 경고 상태 시뮬레이션
- 🔬 계산 공식 테스트
- 📈 차트 및 시각화 테스트
- 🚨 알람 시스템 테스트
- 📱 반응형 디자인 테스트

## 🤝 기여하기

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 라이선스

이 프로젝트는 MIT 라이선스 하에 배포됩니다. 자세한 내용은 `LICENSE` 파일을 참조하세요.

## 📞 문의

프로젝트에 대한 문의사항이나 버그 리포트는 [Issues](https://github.com/your-username/electrical-panel-condensation-monitor/issues) 페이지를 이용해 주세요.

## 🙏 감사의 말

- **Bootstrap**: 반응형 UI 프레임워크
- **Chart.js**: 인터랙티브 차트 라이브러리
- **Font Awesome**: 아이콘 라이브러리
- **Pretendard**: 한글 최적화 폰트

---

⭐ 이 프로젝트가 도움이 되었다면 Star를 눌러주세요!

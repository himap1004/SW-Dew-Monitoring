// 배전반 결로감시 시스템 - 메인 JavaScript
class CondensationMonitor {
    constructor() {
        this.state = {
            T: 25,           // 온도 [°C]
            RH: 60,          // 상대습도 [%]
            T_surface: 20,   // 표면온도 [°C]
            I_load: 100,     // 부하전류 [A]
            Tdp: 0,          // 이슬점 [°C]
            deltaDp: 0,      // Δdp [°C]
            Pcond: 0,        // 결로확률 [%]
            status: 'normal', // 상태: normal, warning, danger
            lastUpdate: new Date()
        };
        
        this.previousStatus = 'normal';
        this.statusHoldTimer = 0;
        this.statusHoldThreshold = 3000; // 3초
        
        this.alarmModal = null;
        this.psychrometricChart = null;
        this.alarmTriggered = false; // 알람 발생 상태 추적
        
        this.init();
    }
    
    init() {
        this.initializeEventListeners();
        this.initializeChart();
        this.updateTime();
        this.calculateAll();
        this.startRealTimeUpdates();
        
        // Bootstrap 모달 초기화
        this.alarmModal = new bootstrap.Modal(document.getElementById('alarmModal'));
        
        console.log('배전반 결로감시 시스템이 초기화되었습니다.');
    }
    
    // 이벤트 리스너 초기화
    initializeEventListeners() {
        // 입력 필드 이벤트
        document.getElementById('temperature').addEventListener('input', (e) => {
            this.state.T = parseFloat(e.target.value);
            this.calculateAll();
        });
        
        document.getElementById('humidity').addEventListener('input', (e) => {
            this.state.RH = parseFloat(e.target.value);
            this.calculateAll();
        });
        
        document.getElementById('surfaceTemp').addEventListener('input', (e) => {
            this.state.T_surface = parseFloat(e.target.value);
            this.calculateAll();
        });
        
        document.getElementById('loadCurrent').addEventListener('input', (e) => {
            this.state.I_load = parseFloat(e.target.value);
            this.calculateAll();
        });
        
        // 센서 융합 설정 변경
        document.getElementById('sensor-count').addEventListener('change', (e) => {
            this.updateSensorFusion();
        });
        
        document.getElementById('calibration-method').addEventListener('change', (e) => {
            this.updateSensorFusion();
        });
        
        // ML 모델 변경
        document.getElementById('ml-model').addEventListener('change', (e) => {
            this.updateMLPrediction();
        });
        
        // 알람 확인 버튼
        document.getElementById('acknowledge-alarm').addEventListener('click', () => {
            this.acknowledgeAlarm();
        });
    }
    
    // 절대습도 계산 (g/m³)
    calculateAbsoluteHumidity(T, RH) {
        // Magnus 공식을 사용하여 포화 수증기압 계산
        const a = 17.27;
        const b = 237.7;
        const es = 6.112 * Math.exp((a * T) / (b + T)); // 포화 수증기압 (hPa)
        
        // 절대습도 = (RH/100) * 포화 수증기압 * 0.622 / (1013.25 - 0.378 * (RH/100) * es)
        // 단순화된 공식: 절대습도 ≈ (RH/100) * 0.622 * es / 1013.25 * 1000 (g/m³)
        const absoluteHumidity = (RH / 100) * 0.622 * es / 1013.25 * 1000;
        
        return absoluteHumidity;
    }
    
    // 이슬점 계산 (절대습도 기반)
    calculateDewPointFromAbsolute(T, absoluteHumidity) {
        // 절대습도에서 이슬점 역산
        // 절대습도 = 0.622 * es / 1013.25 * 1000
        // es = 절대습도 * 1013.25 / (0.622 * 1000)
        const es = absoluteHumidity * 1013.25 / (0.622 * 1000);
        
        // Magnus 공식 역산
        const a = 17.27;
        const b = 237.7;
        const Tdp = (b * Math.log(es / 6.112)) / (a - Math.log(es / 6.112));
        
        return Tdp;
    }
    
    // 이슬점 계산 (Magnus 공식) - 기존 함수 유지
    calculateDewPoint(T, RH) {
        const a = 17.27;
        const b = 237.7;
        
        const alpha = ((a * T) / (b + T)) + Math.log(RH / 100);
        const Tdp = (b * alpha) / (a - alpha);
        
        return Tdp;
    }
    
    // Δdp 계산 (표면온도 - 이슬점)
    calculateDeltaDp(T_surface, Tdp) {
        return T_surface - Tdp;
    }
    
    // 결로 확률 계산 (ML 기반 시뮬레이션)
    calculateCondensationProbability(T, RH, T_surface, I_load, deltaDp) {
        // 실제로는 ML 모델을 호출하지만, 여기서는 시뮬레이션 로직 사용
        let baseProb = 0;
        
        // Δdp 기반 기본 확률
        if (deltaDp <= 0) {
            baseProb = 95; // 표면온도가 이슬점 이하
        } else if (deltaDp <= 2) {
            baseProb = 80; // 매우 위험
        } else if (deltaDp <= 5) {
            baseProb = 50; // 위험
        } else if (deltaDp <= 10) {
            baseProb = 20; // 주의
        } else {
            baseProb = 5;  // 안전
        }
        
        // 습도 보정
        const humidityFactor = RH / 100;
        baseProb *= humidityFactor;
        
        // 부하전류 보정 (부하가 높을수록 결로 위험 증가)
        const loadFactor = Math.min(I_load / 500, 1.5);
        baseProb *= loadFactor;
        
        // 온도 변동성 보정
        const tempVariability = Math.abs(T - T_surface) / 20;
        baseProb *= (1 + tempVariability * 0.2);
        
        return Math.min(Math.max(baseProb, 0), 100);
    }
    
    // 상태 분류
    classifyStatus(deltaDp, Pcond) {
        if (deltaDp <= 2 || Pcond >= 70) {
            return 'danger';
        } else if (deltaDp <= 5 || Pcond >= 50) {
            return 'warning';
        } else {
            return 'normal';
        }
    }
    
    // 권장 조치사항 생성
    generateRecommendation(status, deltaDp, Pcond) {
        switch (status) {
            case 'danger':
                return '즉시 조치 필요: 환기 개선, 온도 상승, 습도 감소 조치를 취하세요.';
            case 'warning':
                return '주의 필요: 주기적 모니터링 및 예방 조치를 고려하세요.';
            default:
                return '정상 상태입니다. 현재 설정을 유지하세요.';
        }
    }
    
    // 센서 융합 시뮬레이션
    updateSensorFusion() {
        const sensorCount = parseInt(document.getElementById('sensor-count').value);
        const method = document.getElementById('calibration-method').value;
        
        let result = '';
        
        if (sensorCount === 1) {
            result = '단일 센서 모드: 보정 없음';
        } else {
            switch (method) {
                case 'average':
                    result = `${sensorCount}개 센서 가중평균 적용`;
                    break;
                case 'kalman':
                    result = `${sensorCount}개 센서 칼만필터 적용`;
                    break;
                case 'median':
                    result = `${sensorCount}개 센서 중간값 적용`;
                    break;
            }
        }
        
        document.getElementById('fusion-result').textContent = result;
    }
    
    // ML 예측 업데이트
    updateMLPrediction() {
        const model = document.getElementById('ml-model').value;
        const confidence = Math.floor(Math.random() * 20) + 80; // 80-100% 랜덤
        
        document.getElementById('confidence-value').textContent = confidence;
        document.getElementById('confidence-progress').style.width = confidence + '%';
        
        let result = '';
        switch (model) {
            case 'lightgbm':
                result = 'LightGBM 모델을 사용하여 결로 확률을 예측합니다.';
                break;
            case 'randomforest':
                result = 'Random Forest 모델을 사용하여 결로 확률을 예측합니다.';
                break;
            case 'neural':
                result = 'Neural Network 모델을 사용하여 결로 확률을 예측합니다.';
                break;
        }
        
        document.getElementById('ml-result').textContent = result;
    }
    
    // 모든 계산 수행
    calculateAll() {
        // 상대습도에서 이슬점 계산
        this.state.Tdp = this.calculateDewPoint(this.state.T, this.state.RH);
        
        // Δdp 계산
        this.state.deltaDp = this.calculateDeltaDp(this.state.T_surface, this.state.Tdp);
        
        // 결로 확률 계산 (상대습도 기반)
        this.state.Pcond = this.calculateCondensationProbability(
            this.state.T, this.state.RH, this.state.T_surface, 
            this.state.I_load, this.state.deltaDp
        );
        
        // 상태 분류
        const newStatus = this.classifyStatus(this.state.deltaDp, this.state.Pcond);
        
        // 상태 변화 감지 및 히스테리시스 적용
        if (newStatus !== this.state.status) {
            if (this.previousStatus === this.state.status) {
                this.statusHoldTimer += 100; // 100ms 증가
                
                if (this.statusHoldTimer >= this.statusHoldThreshold) {
                    this.changeStatus(newStatus);
                }
            } else {
                this.statusHoldTimer = 0;
                this.previousStatus = this.state.status;
            }
        } else {
            this.statusHoldTimer = 0;
        }
        
        this.state.lastUpdate = new Date();
        this.updateUI();
        this.updateChart();
        this.checkAlarms();
    }
    
    // 상태 변경
    changeStatus(newStatus) {
        this.state.status = newStatus;
        this.statusHoldTimer = 0;
        this.previousStatus = newStatus;
        
        // 정상 상태로 돌아갔을 때 알람 재설정
        if (newStatus === 'normal') {
            this.alarmTriggered = false;
        }
        
        // 이벤트 로그 추가
        this.addEventLog(`상태 변경: ${this.getStatusText(newStatus)}`);
        
        // UI 업데이트
        this.updateUI();
    }
    
    // 상태 텍스트 변환
    getStatusText(status) {
        switch (status) {
            case 'normal': return '정상';
            case 'warning': return '주의';
            case 'danger': return '경고';
            default: return '알 수 없음';
        }
    }
    
    // UI 업데이트
    updateUI() {
        // 상태 표시기
        const statusIndicator = document.getElementById('status-indicator');
        const currentStatus = document.getElementById('current-status');
        const statusAlert = document.getElementById('status-alert');
        const statusMessage = document.getElementById('status-message');
        
        // 상태별 색상 및 텍스트 설정
        let statusClass, statusText, alertClass, message;
        
        switch (this.state.status) {
            case 'normal':
                statusClass = 'status-bg-normal';
                statusText = '정상';
                alertClass = 'alert-custom normal';
                message = '결로 위험이 낮습니다.';
                break;
            case 'warning':
                statusClass = 'status-bg-warning';
                statusText = '주의';
                alertClass = 'alert-custom warning';
                message = '결로 위험이 증가했습니다. 주의가 필요합니다.';
                break;
            case 'danger':
                statusClass = 'status-bg-danger';
                statusText = '경고';
                alertClass = 'alert-custom danger';
                message = '결로 위험이 높습니다. 즉시 조치가 필요합니다!';
                break;
        }
        
        statusIndicator.className = `status-indicator ${statusClass}`;
        currentStatus.textContent = statusText;
        statusAlert.className = `alert ${alertClass}`;
        statusMessage.textContent = message;
        
        // 수치 업데이트
        document.getElementById('delta-dp-value').textContent = this.state.deltaDp.toFixed(1);
        document.getElementById('dewpoint-value').textContent = this.state.Tdp.toFixed(1);
        document.getElementById('pcond-value').textContent = this.state.Pcond.toFixed(1);
        
        // 진행바 업데이트
        const deltaDpProgress = document.getElementById('delta-dp-progress');
        const pcondProgress = document.getElementById('pcond-progress');
        
        // Δdp 진행바 (0-20°C 범위)
        const deltaDpPercent = Math.min((this.state.deltaDp / 20) * 100, 100);
        deltaDpProgress.style.width = Math.max(deltaDpPercent, 0) + '%';
        
        // Pcond 진행바
        pcondProgress.style.width = this.state.Pcond + '%';
        
        // 권장 조치사항
        document.getElementById('recommendation').textContent = 
            this.generateRecommendation(this.state.status, this.state.deltaDp, this.state.Pcond);
        
        // 현재 위치 및 안전 마진
        const absoluteHumidity = this.calculateAbsoluteHumidity(this.state.T, this.state.RH);
        document.getElementById('current-position').textContent = 
            `T: ${this.state.T}°C, RH: ${this.state.RH}%, 절대습도: ${absoluteHumidity.toFixed(1)} g/m³`;
        document.getElementById('dewpoint-display').textContent = 
            `${this.state.Tdp.toFixed(1)}°C`;
        document.getElementById('safety-margin').textContent = 
            `${this.state.deltaDp.toFixed(1)}°C`;
        
        // 마지막 업데이트 시간
        document.getElementById('last-update').textContent = 
            this.state.lastUpdate.toLocaleTimeString();
        
        // 알람 상태
        const alarmStatus = document.getElementById('alarm-status');
        alarmStatus.textContent = this.getStatusText(this.state.status);
        alarmStatus.className = `fw-bold status-${this.state.status}`;
    }
    
    // 차트 초기화
    initializeChart() {
        const ctx = document.getElementById('psychrometric-chart').getContext('2d');
        
        // 포화 수증기압 곡선 데이터 생성 (절대습도 vs 온도)
        const temperatureRange = Array.from({length: 41}, (_, i) => -20 + i * 2.5);
        const saturationCurve = temperatureRange.map(T => {
            // 포화 수증기압에서 절대습도 계산
            const es = 6.112 * Math.exp((17.27 * T) / (T + 237.7)); // 포화 수증기압 (hPa)
            const absoluteHumidity = 0.622 * es / 1013.25 * 1000; // 절대습도 (g/m³)
            return absoluteHumidity;
        });
        
        // 안전 영역 데이터 생성 (온도별 안전 절대습도 범위)
        const safeZoneData = temperatureRange.map(T => {
            // 안전 영역: 절대습도 40-60% 범위
            const es = 6.112 * Math.exp((17.27 * T) / (T + 237.7));
            const maxSafeHumidity = 0.622 * es / 1013.25 * 1000 * 0.6; // 60% 상대습도에 해당
            return maxSafeHumidity;
        });
        
        // 주의 영역 데이터 생성
        const warningZoneData = temperatureRange.map(T => {
            // 주의 영역: 절대습도 60-80% 범위
            const es = 6.112 * Math.exp((17.27 * T) / (T + 237.7));
            const maxWarningHumidity = 0.622 * es / 1013.25 * 1000 * 0.8; // 80% 상대습도에 해당
            return maxWarningHumidity;
        });
        
        // 경고 영역 데이터 생성
        const dangerZoneData = temperatureRange.map(T => {
            // 경고 영역: 절대습도 80-100% 범위
            const es = 6.112 * Math.exp((17.27 * T) / (T + 237.7));
            const maxDangerHumidity = 0.622 * es / 1013.25 * 1000 * 0.9; // 90% 상대습도에 해당
            return maxDangerHumidity;
        });
        
        this.psychrometricChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: temperatureRange.map(T => `${T}°C`),
                datasets: [
                    {
                        label: '포화 수증기압 곡선 (100% RH)',
                        data: saturationCurve,
                        borderColor: 'rgba(54, 162, 235, 0.8)',
                        backgroundColor: 'rgba(54, 162, 235, 0.1)',
                        borderWidth: 2,
                        fill: false,
                        tension: 0.4
                    },
                    {
                        label: '안전 영역 (정상)',
                        data: safeZoneData,
                        borderColor: 'rgba(40, 167, 69, 0.6)',
                        backgroundColor: 'rgba(40, 167, 69, 0.2)',
                        borderWidth: 1,
                        fill: true,
                        tension: 0.4
                    },
                    {
                        label: '주의 영역',
                        data: warningZoneData,
                        borderColor: 'rgba(255, 193, 7, 0.6)',
                        backgroundColor: 'rgba(255, 193, 7, 0.2)',
                        borderWidth: 1,
                        fill: true,
                        tension: 0.4
                    },
                    {
                        label: '경고 영역',
                        data: dangerZoneData,
                        borderColor: 'rgba(220, 53, 69, 0.6)',
                        backgroundColor: 'rgba(220, 53, 69, 0.2)',
                        borderWidth: 1,
                        fill: true,
                        tension: 0.4
                    },
                    {
                        label: '현재 측정 위치',
                        data: [],
                        pointBackgroundColor: 'rgba(255, 99, 132, 1)',
                        pointBorderColor: 'rgba(255, 99, 132, 1)',
                        pointRadius: 8,
                        pointHoverRadius: 10,
                        showLine: false
                    },
                    {
                        label: '이슬점',
                        data: [],
                        pointBackgroundColor: 'rgba(75, 192, 192, 1)',
                        pointBorderColor: 'rgba(75, 192, 192, 1)',
                        pointRadius: 6,
                        pointHoverRadius: 8,
                        showLine: false
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: '포화 수증기압 곡선 및 측정 위치 (절대습도 vs 온도)',
                        font: { size: 16 }
                    },
                    legend: {
                        position: 'top',
                        labels: {
                            usePointStyle: true,
                            padding: 20
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                if (context.datasetIndex === 4) {
                                    return '현재 위치: ' + context.parsed.x.toFixed(1) + '°C, ' + context.parsed.y.toFixed(1) + ' g/m³';
                                } else if (context.datasetIndex === 5) {
                                    return '이슬점: ' + context.parsed.x.toFixed(1) + '°C, ' + context.parsed.y.toFixed(1) + ' g/m³';
                                }
                                return context.dataset.label + ': ' + context.parsed.y.toFixed(1) + ' g/m³';
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: '온도 (°C)'
                        },
                        grid: {
                            color: 'rgba(0,0,0,0.1)'
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: '절대습도 (g/m³)'
                        },
                        min: 0,
                        max: 100,
                        grid: {
                            color: 'rgba(0,0,0,0.1)'
                        }
                    }
                },
                interaction: {
                    intersect: false,
                    mode: 'index'
                }
            }
        });
    }
    
    // 차트 업데이트
    updateChart() {
        if (this.psychrometricChart) {
            // 현재 측정 위치 데이터 업데이트 (표면온도, 절대습도)
            const absoluteHumidity = this.calculateAbsoluteHumidity(this.state.T, this.state.RH);
            this.psychrometricChart.data.datasets[4].data = [{
                x: this.state.T_surface,
                y: absoluteHumidity
            }];
            
            // 이슬점 데이터 업데이트 (이슬점 온도, 해당 온도에서의 포화 절대습도)
            const es = 6.112 * Math.exp((17.27 * this.state.Tdp) / (this.state.Tdp + 237.7));
            const saturationAbsoluteHumidity = 0.622 * es / 1013.25 * 1000;
            
            this.psychrometricChart.data.datasets[5].data = [{
                x: this.state.Tdp,
                y: saturationAbsoluteHumidity
            }];
            
            this.psychrometricChart.update('none');
        }
    }
    
    // 알람 체크
    checkAlarms() {
        // 이미 알람이 발생한 상태라면 중복 알람 방지
        if (this.alarmTriggered) {
            return;
        }
        
        if (this.state.status === 'danger' || 
            (this.state.status === 'warning' && this.previousStatus !== 'warning')) {
            this.triggerAlarm();
        }
    }
    
    // 알람 트리거
    triggerAlarm() {
        // 모달 내용 업데이트
        document.getElementById('modal-alarm-level').textContent = 
            this.getStatusText(this.state.status);
        document.getElementById('modal-alarm-message').textContent = 
            this.generateRecommendation(this.state.status, this.state.deltaDp, this.state.Pcond);
        
        document.getElementById('modal-temp').textContent = this.state.T;
        document.getElementById('modal-humidity').textContent = this.state.RH;
        document.getElementById('modal-surface-temp').textContent = this.state.T_surface;
        document.getElementById('modal-load-current').textContent = this.state.I_load;
        document.getElementById('modal-dewpoint').textContent = this.state.Tdp.toFixed(1);
        document.getElementById('modal-delta-dp').textContent = this.state.deltaDp.toFixed(1);
        document.getElementById('modal-pcond').textContent = this.state.Pcond.toFixed(1);
        
        // 알람 모달 표시
        this.alarmModal.show();
        
        // 알람 발생 상태 설정
        this.alarmTriggered = true;
        
        // 알람 컨테이너 업데이트
        this.updateAlarmContainer();
        
        // 이벤트 로그 추가
        this.addEventLog(`알람 발생: ${this.getStatusText(this.state.status)} 상태`);
    }
    
    // 알람 컨테이너 업데이트
    updateAlarmContainer() {
        const container = document.getElementById('alarm-container');
        
        if (this.state.status === 'normal') {
            container.innerHTML = `
                <div class="alert alert-info">
                    <i class="fas fa-info-circle me-2"></i>
                    현재 알람이 없습니다.
                </div>
            `;
        } else {
            const alertClass = this.state.status === 'danger' ? 'alert-danger' : 'alert-warning';
            const icon = this.state.status === 'danger' ? 'exclamation-triangle' : 'exclamation-circle';
            
            container.innerHTML = `
                <div class="alert ${alertClass}">
                    <i class="fas fa-${icon} me-2"></i>
                    <strong>${this.getStatusText(this.state.status)} 상태</strong><br>
                    ${this.generateRecommendation(this.state.status, this.state.deltaDp, this.state.Pcond)}
                </div>
            `;
        }
    }
    
    // 알람 확인
    acknowledgeAlarm() {
        this.alarmModal.hide();
        this.alarmTriggered = false; // 알람 발생 상태 해제
        this.addEventLog('알람 확인됨');
    }
    
    // 이벤트 로그 추가
    addEventLog(message) {
        const logContainer = document.getElementById('event-log');
        const timestamp = new Date().toLocaleTimeString();
        
        const logEntry = document.createElement('div');
        logEntry.className = 'small mb-2';
        logEntry.innerHTML = `
            <span class="text-muted">[${timestamp}]</span> ${message}
        `;
        
        // 최대 10개 로그 유지
        if (logContainer.children.length >= 10) {
            logContainer.removeChild(logContainer.firstChild);
        }
        
        logContainer.appendChild(logEntry);
    }
    
    // 시간 업데이트
    updateTime() {
        const timeElement = document.getElementById('current-time');
        const updateTime = () => {
            const now = new Date();
            timeElement.textContent = now.toLocaleString('ko-KR');
        };
        
        updateTime();
        setInterval(updateTime, 1000);
    }
    
    // 실시간 업데이트 시작
    startRealTimeUpdates() {
        // 1초마다 상태 체크
        setInterval(() => {
            this.calculateAll();
        }, 1000);
        
        // 5초마다 센서 융합 및 ML 예측 업데이트
        setInterval(() => {
            this.updateSensorFusion();
            this.updateMLPrediction();
        }, 5000);
    }
}

// 페이지 로드 시 시스템 초기화
document.addEventListener('DOMContentLoaded', () => {
    window.condensationMonitor = new CondensationMonitor();
});

// 전역 함수들 (디버깅용)
window.debugState = () => {
    console.log('현재 상태:', window.condensationMonitor.state);
};

window.simulateWarning = () => {
    document.getElementById('humidity').value = 85;
    document.getElementById('surfaceTemp').value = 18;
    window.condensationMonitor.state.RH = 85;
    window.condensationMonitor.state.T_surface = 18;
    window.condensationMonitor.calculateAll();
};

window.simulateDanger = () => {
    document.getElementById('humidity').value = 95;
    document.getElementById('surfaceTemp').value = 15;
    window.condensationMonitor.state.RH = 95;
    window.condensationMonitor.state.T_surface = 15;
    window.condensationMonitor.calculateAll();
};

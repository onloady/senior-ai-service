document.addEventListener('DOMContentLoaded', () => {
    // === 1. DOM 요소 선택 ===
    const currentTimeEl = document.getElementById('current-time');
    const homeBtn = document.querySelector('.home-btn');
    const prevBtn = document.querySelector('.prev-btn');
    const logo = document.querySelector('.logo');
    const aiModal = document.getElementById('ai-modal');
    const modalMessageEl = document.getElementById('modal-message');
    const modalCloseBtn = document.querySelector('.modal-close-btn');
    const serviceCards = document.querySelectorAll('.service-card');

    // === 2. 상태 관리 ===
    let screenHistory = ['service-screen'];

    // === 3. 핵심 기능 함수 ===

    // 시간 업데이트
    function updateTime() {
        if (!currentTimeEl) return;
        const now = new Date();
        currentTimeEl.textContent = now.toLocaleTimeString('ko-KR', {
            hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
        });
    }
    setInterval(updateTime, 1000);
    updateTime();

    // 화면 전환 (가장 중요)
    function showScreen(screenId, addToHistory = true) {
        console.log(`[Navigation] Target -> ${screenId}`);

        const targetScreen = document.getElementById(screenId);
        const allScreens = document.querySelectorAll('.screen');

        if (!targetScreen) {
            console.error(`[Error] Screen "${screenId}" not found.`);
            if (screenId !== 'service-screen') showScreen('service-screen', false);
            return;
        }

        // 모든 화면 숨기기
        allScreens.forEach(screen => {
            screen.classList.remove('visible');
            screen.style.display = 'none';
        });

        // 대상 화면 보이게 하기
        targetScreen.classList.add('visible');
        targetScreen.style.display = 'flex';

        // 히스토리 업데이트
        if (addToHistory && screenHistory[screenHistory.length - 1] !== screenId) {
            screenHistory.push(screenId);
        }

        // 버튼 상태 업데이트
        if (prevBtn) {
            const isHome = screenId === 'service-screen';
            prevBtn.style.opacity = isHome ? '0.5' : '1';
            prevBtn.style.pointerEvents = isHome ? 'none' : 'auto';
        }
    }

    // AI 안내 팝업
    function showAiLimitModal() {
        if (!aiModal || !modalMessageEl) return;
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const dateStr = `${tomorrow.getFullYear()}년 ${tomorrow.getMonth() + 1}월 ${tomorrow.getDate()}일`;
        modalMessageEl.innerHTML = `원활한 서비스 제공을 위해 모델 사용량을 조절하고 있습니다.<br><b>${dateStr} 13시</b>부터 다시 이용이 가능합니다.`;
        aiModal.style.display = 'flex';
    }

    // === 4. 이벤트 핸들러 ===

    // 홈으로 돌아가기 (통합 로직)
    const resetToHome = (e) => {
        if (e) e.preventDefault();
        console.log('[Action] Resetting to Home Screen');

        // 1. 모든 서비스 팝업 닫기
        if (aiModal) aiModal.style.display = 'none';

        // 2. 메인 서비스 화면 표시 (명시적 강제 실행)
        showScreen('service-screen', false);

        // 3. 히스토리 리셋
        screenHistory = ['service-screen'];
    };

    // 홈 버튼 및 로고 클릭 이벤트
    if (homeBtn) homeBtn.addEventListener('click', resetToHome);
    if (logo) {
        logo.style.cursor = 'pointer';
        logo.addEventListener('click', resetToHome);
    }

    // 이전 버튼 클릭
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            if (screenHistory.length > 1) {
                screenHistory.pop();
                showScreen(screenHistory[screenHistory.length - 1], false);
            }
        });
    }

    // 서비스 카드 클릭 이벤트
    serviceCards.forEach(card => {
        card.addEventListener('click', () => {
            const serviceId = card.getAttribute('data-service');
            if (serviceId === 'ai-guide') {
                showAiLimitModal();
            } else {
                showScreen(`${serviceId}-screen`);
            }
        });
    });

    // 팝업 닫기
    if (modalCloseBtn) {
        modalCloseBtn.addEventListener('click', () => {
            if (aiModal) aiModal.style.display = 'none';
        });
    }

    // === 5. 초기 구동 ===
    showScreen('service-screen', false);
});

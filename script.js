document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements - Screens
    const screens = document.querySelectorAll('.screen');
    const serviceScreen = document.getElementById('service-screen');
    const ktxScreen = document.getElementById('ktx-screen');
    const ktxListScreen = document.getElementById('ktx-list-screen');
    const seatScreen = document.getElementById('seat-screen');
    const successScreen = document.getElementById('success-screen');

    // DOM Elements - Buttons
    const homeBtn = document.querySelector('.home-btn');
    const searchKtxBtn = document.getElementById('search-ktx');
    const confirmSeatBtn = document.getElementById('confirm-seat');
    const finishBtn = document.getElementById('finish-btn');
    const currentTimeEl = document.getElementById('current-time');

    // State Management
    let bookingData = {
        train: '',
        seat: '',
        date: '2025년 12월 29일'
    };

    // Update Time
    function updateTime() {
        const now = new Date();
        currentTimeEl.textContent = now.toLocaleTimeString('ko-KR', { hour12: false });
    }
    setInterval(updateTime, 1000);
    updateTime();

    // Screen Navigation
    function showScreen(screenId) {
        screens.forEach(screen => {
            if (screen.id === screenId) {
                screen.classList.add('visible');
            } else {
                screen.classList.remove('visible');
            }
        });
    }

    // --- Navigation ---
    homeBtn.addEventListener('click', () => showScreen('service-screen'));
    finishBtn.addEventListener('click', () => showScreen('service-screen'));

    // --- Service Selection ---
    // (Moved to the end of the file to include Food Court logic)

    // --- KTX Search Screen ---
    searchKtxBtn.addEventListener('click', () => {
        searchKtxBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 열차 조회 중...';
        searchKtxBtn.disabled = true;

        setTimeout(() => {
            showScreen('ktx-list-screen');
            searchKtxBtn.innerHTML = '열차 조회하기';
            searchKtxBtn.disabled = false;
        }, 1200);
    });

    document.querySelector('.back-btn').addEventListener('click', () => showScreen('service-screen'));

    // --- KTX List Screen ---
    document.querySelectorAll('.select-train-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const trainItem = e.target.closest('.train-item');
            bookingData.train = trainItem.dataset.train;
            initSeatGrid();
            showScreen('seat-screen');
        });
    });

    document.querySelector('.back-btn-list').addEventListener('click', () => showScreen('ktx-screen'));

    // --- Seat Selection Screen ---
    function initSeatGrid() {
        const grid = document.getElementById('ktx-seat-grid');
        grid.innerHTML = '';
        bookingData.seat = '';
        confirmSeatBtn.disabled = true;
        document.getElementById('selected-seat-num').textContent = '없음';

        const rows = ['A', 'B', 'C', 'D'];
        for (let i = 1; i <= 8; i++) {
            rows.forEach(row => {
                const seatId = `${i}${row}`;
                const seat = document.createElement('div');
                seat.className = 'seat';
                seat.textContent = seatId;

                // Randomly occupy some seats
                if (Math.random() < 0.3) {
                    seat.classList.add('occupied');
                } else {
                    seat.addEventListener('click', () => selectSeat(seat, seatId));
                }
                grid.appendChild(seat);
            });
        }
    }

    function selectSeat(element, seatId) {
        document.querySelectorAll('.seat.selected').forEach(s => s.classList.remove('selected'));
        element.classList.add('selected');
        bookingData.seat = seatId;
        document.getElementById('selected-seat-num').textContent = seatId;
        confirmSeatBtn.disabled = false;
    }

    // --- Payment Screen Logic ---
    let pendingOrder = null;
    let selectedPaymentMethod = '신용카드';

    function showPaymentScreen(order) {
        pendingOrder = order;
        document.getElementById('pay-summary-title').textContent = order.title;
        document.getElementById('pay-summary-amount').textContent = order.amount;

        // Reset method selection
        selectedPaymentMethod = '신용카드';
        document.querySelectorAll('.method-card').forEach(m => {
            m.classList.toggle('active', m.dataset.method === '신용카드');
        });

        showScreen('payment-screen');
    }

    document.querySelectorAll('.method-card').forEach(card => {
        card.addEventListener('click', () => {
            document.querySelectorAll('.method-card').forEach(m => m.classList.remove('active'));
            card.classList.add('active');
            selectedPaymentMethod = card.dataset.method;
        });
    });

    document.getElementById('final-pay-btn').addEventListener('click', () => {
        // Populate success screen from pending order
        document.getElementById('res-label-1').textContent = pendingOrder.labels[0];
        document.getElementById('res-label-2').textContent = pendingOrder.labels[1];
        document.getElementById('res-label-3').textContent = pendingOrder.labels[2];

        document.getElementById('res-train').textContent = pendingOrder.values[0];
        document.getElementById('res-seat').textContent = pendingOrder.values[1];
        document.getElementById('res-date').textContent = pendingOrder.values[2];
        document.getElementById('res-payment').textContent = selectedPaymentMethod;

        showScreen('success-screen');
    });

    document.querySelector('.back-btn-payment').addEventListener('click', () => {
        // Return to previous screen based on where we came from
        if (pendingOrder.type === 'ktx') showScreen('seat-screen');
        else if (pendingOrder.type === 'food') showScreen('food-screen');
        else if (pendingOrder.type === 'sports') showScreen('sports-screen');
    });

    // --- KTX Screen Updates ---
    confirmSeatBtn.addEventListener('click', () => {
        showPaymentScreen({
            type: 'ktx',
            title: `${bookingData.train} (서울->부산)`,
            amount: '59,800원',
            labels: ['열차', '좌석', '일시'],
            values: [
                bookingData.train,
                `서울 -> 부산 (${bookingData.seat})`,
                `${bookingData.date} 08:00`
            ]
        });
    });

    document.querySelector('.back-btn-seat').addEventListener('click', () => showScreen('ktx-list-screen'));

    // --- Success Screen ---
    finishBtn.addEventListener('click', () => {
        showScreen('welcome-screen');
    });

    // Global Home Button
    homeBtn.addEventListener('click', () => showScreen('welcome-screen'));

    // --- Sports Screen ---
    const sportsData = [
        { id: 1, home: '서울 FC', away: '울산 현대', time: '2025.12.30 14:00', league: 'K리그1', icon: '⚽' },
        { id: 2, name: 'SK 나이츠', vs: 'LG 세이커스', time: '2025.12.30 19:00', league: 'KBL', icon: '🏀' },
        { id: 3, home: 'SSG 랜더스', away: 'LG 트윈스', time: '2025.12.31 18:30', league: 'KBO', icon: '⚾' }
    ];

    let selectedMatch = null;
    let selectedZone = null;

    function renderMatchList() {
        const container = document.getElementById('match-list-container');
        container.innerHTML = '';
        document.getElementById('zone-selection-container').style.display = 'none';

        sportsData.forEach(match => {
            const card = document.createElement('div');
            card.className = 'match-card';
            card.innerHTML = `
                <div class="match-teams">
                    <div class="team-box"><span class="team-icon">${match.icon}</span><span>${match.home || match.name}</span></div>
                    <div class="vs">VS</div>
                    <div class="team-box"><span class="team-icon">${match.icon}</span><span>${match.away || match.vs}</span></div>
                </div>
                <div class="match-info">
                    <div class="match-title">[${match.league}]</div>
                    <div class="match-time">${match.time}</div>
                </div>
            `;
            card.onclick = () => selectMatch(match, card);
            container.appendChild(card);
        });
    }

    function selectMatch(match, element) {
        document.querySelectorAll('.match-card').forEach(c => c.style.borderColor = '');
        element.style.borderColor = 'var(--primary-light)';
        selectedMatch = match;
        selectedZone = null;
        document.getElementById('confirm-sports-btn').disabled = true;
        document.querySelectorAll('.zone-item').forEach(z => z.classList.remove('selected'));
        document.getElementById('zone-selection-container').style.display = 'block';
    }

    document.querySelectorAll('.zone-item').forEach(item => {
        item.addEventListener('click', () => {
            document.querySelectorAll('.zone-item').forEach(z => z.classList.remove('selected'));
            item.classList.add('selected');
            selectedZone = {
                name: item.dataset.zone,
                price: item.dataset.price
            };
            document.getElementById('confirm-sports-btn').disabled = false;
        });
    });

    // --- Sports Screen Updates ---
    document.getElementById('confirm-sports-btn').addEventListener('click', () => {
        showPaymentScreen({
            type: 'sports',
            title: `${selectedMatch.home || selectedMatch.name} VS ${selectedMatch.away || selectedMatch.vs}`,
            amount: `${parseInt(selectedZone.price).toLocaleString()}원`,
            labels: ['경기', '좌석 등급', '경기 일시'],
            values: [
                `${selectedMatch.home || selectedMatch.name} VS ${selectedMatch.away || selectedMatch.vs}`,
                selectedZone.name,
                selectedMatch.time
            ]
        });
    });

    document.querySelector('.back-btn-sports').addEventListener('click', () => showScreen('service-screen'));

    // --- Food Court Screen ---
    const foodMenuData = [
        { id: 1, name: '전주 비빔밥', price: 9500, cat: 'korean', icon: '🍚', img: 'bibimbap.png' },
        { id: 2, name: '치즈 돈가스', price: 11000, cat: 'western', icon: '🧀', img: 'donkatsu.png' },
        { id: 3, name: '해물 파전', price: 15000, cat: 'korean', icon: '🦑', img: '' },
        { id: 4, name: '뚝배기 불고기', price: 11000, cat: 'korean', icon: '🍲', img: '' },
        { id: 5, name: '돈까스 정식', price: 10000, cat: 'western', icon: '🍱', img: '' },
        { id: 6, name: '초밥 세트', price: 15000, cat: 'western', icon: '🍣', img: '' },
        { id: 7, name: '아메리카노', price: 4500, cat: 'drink', icon: '☕', img: '' },
        { id: 8, name: '생과일 주스', price: 6000, cat: 'drink', icon: '🍹', img: '' },
        { id: 9, name: '콜라/사이다', price: 2500, cat: 'drink', icon: '🥤', img: '' }
    ];

    let cart = [];

    function renderFoodMenu(category = 'all') {
        const grid = document.getElementById('food-menu-grid');
        grid.innerHTML = '';

        const filtered = category === 'all'
            ? foodMenuData
            : foodMenuData.filter(item => item.cat === category);

        filtered.forEach(item => {
            const card = document.createElement('div');
            card.className = 'menu-card';
            card.innerHTML = `
                <div class="menu-img">
                    ${item.img ? `<img src="${item.img}" alt="${item.name}" style="width:100%; height:100%; object-fit:cover; border-radius:10px;">` : item.icon}
                </div>
                <div class="menu-name">${item.name}</div>
                <div class="menu-price">${item.price.toLocaleString()}원</div>
                <button class="select-train-btn" style="margin-top:auto" onclick="addToCart(${item.id})">담기</button>
            `;
            grid.appendChild(card);
        });
    }

    // Category switching
    document.querySelectorAll('.category-item').forEach(item => {
        item.addEventListener('click', () => {
            document.querySelector('.category-item.active').classList.remove('active');
            item.classList.add('active');
            renderFoodMenu(item.dataset.cat);
        });
    });

    window.addToCart = (id) => {
        const item = foodMenuData.find(f => f.id === id);
        const cartItem = cart.find(c => c.id === id);

        if (cartItem) {
            cartItem.count++;
        } else {
            cart.push({ ...item, count: 1 });
        }
        updateCartUI();
    };

    function updateCartUI() {
        const cartList = document.getElementById('cart-items-list');
        const countEl = document.getElementById('cart-count');
        const totalEl = document.getElementById('cart-total');
        const orderBtn = document.getElementById('order-food-btn');

        cartList.innerHTML = '';
        let total = 0;
        let count = 0;

        cart.forEach((item, index) => {
            total += item.price * item.count;
            count += item.count;

            const div = document.createElement('div');
            div.className = 'cart-item';
            div.innerHTML = `
                <div class="cart-item-info">
                    <strong>${item.name}</strong>
                    <span>${item.count}개 / ${(item.price * item.count).toLocaleString()}원</span>
                </div>
                <div class="remove-item" onclick="removeFromCart(${index})"><i class="fas fa-times-circle"></i></div>
            `;
            cartList.appendChild(div);
        });

        countEl.textContent = `${count}개`;
        totalEl.textContent = `${total.toLocaleString()}원`;
        orderBtn.disabled = cart.length === 0;
    }

    window.removeFromCart = (index) => {
        cart.splice(index, 1);
        updateCartUI();
    };

    // --- Food Court Updates ---
    document.getElementById('order-food-btn').addEventListener('click', () => {
        const total = cart.reduce((sum, item) => sum + (item.price * item.count), 0);
        showPaymentScreen({
            type: 'food',
            title: cart.length > 1 ? `${cart[0].name} 외 ${cart.length - 1}건` : `${cart[0].name}`,
            amount: `${total.toLocaleString()}원`,
            labels: ['주문 구분', '주문 메뉴', '결제 금액'],
            values: [
                '푸드 코트 주문',
                cart.length > 1 ? `${cart[0].name} 외 ${cart.length - 1}건` : `${cart[0].name}`,
                `${total.toLocaleString()}원`
            ]
        });
        cart = [];
        updateCartUI();
    });

    document.querySelector('.back-btn-food').addEventListener('click', () => showScreen('service-screen'));

    // --- AI Digital Guide Logic ---
    const aiInput = document.getElementById('ai-input');
    const aiSendBtn = document.getElementById('ai-send-btn');
    const chatMessages = document.getElementById('chat-messages');
    const guideDisplay = document.getElementById('guide-display');

    // High-Reliability DB (Simulation of top 20 apps)
    const reliableDB = {
        '카카오톡': {
            icon: '💬',
            image: 'kakao.png',
            steps: [
                { title: '1. 앱 실행', desc: '휴대폰 화면에서 노란색 카카오톡 아이콘을 누릅니다.' },
                { title: '2. 친구 선택', desc: '하단 첫 번째 탭(사람 모양)에서 송금할 친구를 선택합니다.' },
                { title: '3. 송금하기', desc: '채팅방 내 [+] 버튼을 누르고 [송금] 메뉴를 선택합니다.' }
            ],
            verified: true
        },
        '네이버': {
            icon: 'N',
            image: 'naver.png',
            steps: [
                { title: '1. 검색창 클릭', desc: '메인 화면 중앙의 검색창을 터치합니다.' },
                { title: '2. 음성 검색', desc: '마이크 아이콘을 누르면 말로 검색할 수 있습니다.' }
            ],
            verified: true
        },
        '배달의민족': {
            icon: '🛵',
            image: 'baemin.png',
            steps: [
                { title: '1. 카테고리 선택', desc: '원하는 음식 종류(치킨, 피자 등)를 선택합니다.' },
                { title: '2. 메뉴 담기', desc: '메뉴를 고르고 [장바구니 담기]를 누릅니다.' }
            ],
            verified: true
        },
        '쿠팡': {
            icon: '📦',
            steps: [
                { title: '1. 상품 검색', desc: '상단 검색창에 상품명을 입력합니다.' },
                { title: '2. 구매하기', desc: '[바로구매] 버튼을 누르고 결제를 진행합니다.' }
            ],
            verified: true
        },
        '유튜브': {
            icon: '📺',
            steps: [
                { title: '1. 영상 검색', desc: '상단 돋보기 아이콘을 눌러 제목을 입력합니다.' },
                { title: '2. 재생', desc: '원하는 영상의 미리보기 이미지를 터치합니다.' }
            ],
            verified: true
        }
    };

    function addMessage(text, role) {
        if (!text) return;
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${role === 'ai' ? 'ai-msg' : 'user-msg'}`;
        msgDiv.innerHTML = `<div class="msg-content">${text}</div>`;
        chatMessages.appendChild(msgDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        console.info(`[AI] Message added: ${role} - ${text.substring(0, 20)}...`);
    }

    async function handleAIQuery() {
        const query = aiInput.value.trim();
        console.info(`[AI] Query received: ${query}`);
        if (!query) return;

        addMessage(query, 'user');
        aiInput.value = '';

        // Check Reliable DB first
        let matchedApp = null;
        for (let appName in reliableDB) {
            if (query.includes(appName)) {
                matchedApp = appName;
                break;
            }
        }

        if (matchedApp) {
            // Found in DB
            showGuideFromDB(matchedApp);
        } else if (query.match(/오늘|어제|내일|날짜|시간|시각|며칠|몇시|몇 시|요일|언제|지금/)) {
            // Date/Time Query
            showDateTimeInfo(query);
        } else {
            // Check if it's a news query
            const isNewsQuery = query.includes('뉴스') || query.includes('소식') || query.includes('헤드라인');
            // Not in DB -> Simulate Web Search Pipeline (Python/Gemma/Naver News logic)
            simulateWebSearch(query, isNewsQuery);
        }
    }

    function showGuideFromDB(appName) {
        const data = reliableDB[appName];
        guideDisplay.innerHTML = `
            <div class="verified-badge"><i class="fas fa-check-circle"></i> 고신뢰 DB 검증됨</div>
            <h3>${data.icon} ${appName} 가이드</h3>
            <div class="guide-steps">
                ${data.steps.map((step, idx) => `
                    <div class="step-card">
                        <div class="step-header">${step.title}</div>
                        <p>${step.desc}</p>
                        <div class="step-img-mock">
                             ${data.image ? `<img src="${data.image}" alt="${appName} UI" style="width:100%; height:180px; object-fit:cover; border-radius:15px;">` : `
                             <i class="fas fa-image" style="font-size: 2rem; opacity: 0.2"></i>
                             <span style="font-size: 0.8rem; margin-left: 10px; color: #64748b">[${appName} 이미지 데이터]</span>
                             `}
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
        addMessage(`${appName}에 대한 검증된 가이드를 찾았습니다. 오른쪽 화면을 확인해주세요.`, 'ai');
    }

    function showDateTimeInfo(query) {
        let targetDate = new Date();
        let relativeLabel = '오늘';

        if (query.includes('내일')) {
            targetDate.setDate(targetDate.getDate() + 1);
            relativeLabel = '내일';
        } else if (query.includes('어제')) {
            targetDate.setDate(targetDate.getDate() - 1);
            relativeLabel = '어제';
        }

        const dateStr = targetDate.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });
        const timeStr = new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

        guideDisplay.innerHTML = `
            <div class="verified-badge" style="background: #4f46e5">시스템 시각 정보</div>
            <div class="result-box">
                <h3>실시간 일시 정보</h3>
                <div class="step-card" style="text-align: center; padding: 30px 20px;">
                    <div style="font-size: 0.8rem; color: var(--primary-light); margin-bottom: 5px;">${relativeLabel} 기준</div>
                    <div style="font-size: 1.2rem; margin-bottom: 10px;">${dateStr}</div>
                    ${relativeLabel === '오늘' ? `<div style="font-size: 3rem; font-weight: 800; letter-spacing: -1px; margin-bottom: 5px;">${timeStr}</div>` : ''}
                    <div style="font-size: 0.9rem; opacity: 0.6;">스마트 키오스크 시스템 표준시 기준</div>
                </div>
                <div class="search-source">
                    <span>데이터 분석: 로컬 시스템 클락 (Gemma 2B 인지)</span>
                </div>
            </div>
        `;

        let responseMsg = '';
        if (relativeLabel !== '오늘') {
            responseMsg = `${relativeLabel}은 ${dateStr}입니다.`;
        } else if (query.includes('요일')) {
            responseMsg = `오늘은 ${targetDate.toLocaleDateString('ko-KR', { weekday: 'long' })}입니다.`;
        } else if (query.includes('시간') || query.includes('시각') || query.includes('몇시') || query.includes('몇 시')) {
            responseMsg = `현재 시각은 ${timeStr}입니다.`;
        } else {
            responseMsg = `오늘은 ${dateStr}입니다.`;
        }

        addMessage(responseMsg, 'ai');
    }

    function simulateWebSearch(query, isNews = false) {
        console.info(`[AI] Starting search simulation for: ${query} (News Mode: ${isNews})`);

        const statusText = isNews
            ? "네이버 뉴스 실시간 수집 및 요약 중..."
            : "웹 검색 결과 분석 중...";
        const modelText = isNews
            ? "daekeun-ml/naver-news-summarization-ko 모델 분석 중"
            : "실시간 웹 서치 및 Gemma 2B 모델 분석 중";

        guideDisplay.innerHTML = `
            <div class="search-searching">
                <div class="spinner-container">
                    <i class="fas fa-spinner fa-spin"></i>
                    <div class="search-status">${statusText}</div>
                </div>
                <p><strong>${modelText}</strong></p>
                <div class="progress-bar-container">
                    <div class="progress-bar-fill"></div>
                </div>
                <p style="font-size: 0.8rem; color: var(--text-dim); margin-top: 10px;">
                    ${isNews ? "최신 뉴스 데이터셋 기반 고성능 요약 엔진 가동 중" : "신뢰할 수 없는 정보와 광고를 걸러내고 있습니다."}
                </p>
            </div>
        `;

        const aiInitialMsg = isNews
            ? `최신 뉴스를 탐색하고 있습니다. 핵심만 정리해 드릴게요...`
            : `실시간 검색을 통해 최신 정보를 탐색하고 있습니다. 잠시만 기다려주세요...`;

        addMessage(aiInitialMsg, 'ai');

        setTimeout(() => {
            let answer = '';
            let badgeText = isNews ? '뉴스 요약' : '실시간 정보 분석';
            let titleText = isNews ? `'${query}' 관련 주요 뉴스` : `'${query}' 분석 결과`;

            if (isNews) {
                answer = `[요약 뉴스] '${query}' 핵심 쟁점: 1) 데이터 기반 디지털 전환 가속화, 2) 사용자 편의성 중심의 AI 인터페이스 확대. 주요 플랫폼들이 관련 서비스를 대폭 강화하고 있습니다.`;
            } else {
                answer = `
                    <div class="reliable-analysis">
                        <ul style="list-style: none; padding: 0;">
                            <li style="margin-bottom: 10px;"><i class="fas fa-check-circle" style="color: #4ade80; margin-right: 8px;"></i> <strong>특징:</strong> 웹 표준 준수 및 최신 보안 업데이트 완료.</li>
                            <li style="margin-bottom: 10px;"><i class="fas fa-magic" style="color: #60a5fa; margin-right: 8px;"></i> <strong>팁:</strong> '${query}' 검색 시 즐겨찾기를 사용하면 접근 속도가 30% 향상됩니다.</li>
                            <li style="margin-bottom: 10px;"><i class="fas fa-exclamation-triangle" style="color: #fbbf24; margin-right: 8px;"></i> <strong>주의:</strong> 공식 인증 마크가 있는 페이지를 통해 안전하게 이용하세요.</li>
                        </ul>
                    </div>
                `;
            }

            guideDisplay.innerHTML = `
                <div class="verified-badge" style="background: ${isNews ? '#03c75a' : 'var(--secondary)'}">
                    <i class="fas ${isNews ? 'fa-newspaper' : 'fa-search'}"></i> ${badgeText}
                </div>
                <div class="result-box">
                    <h3>${titleText}</h3>
                    <div class="step-card">
                        <div class="step-content">${answer}</div>
                    </div>
                    <div class="search-source" style="font-size: 0.75rem; border-top: 1px solid rgba(255,255,255,0.05); padding-top: 10px;">
                        <span>출처: ${isNews ? '네이버 뉴스 실시간' : '공식 문서 및 웹 데이터'}</span>
                    </div>
                </div>
            `;
            const finalMsg = `"${query}"에 대한 분석이 완료되었습니다.`;
            addMessage(finalMsg, 'ai');
        }, 3000);
    }

    aiSendBtn.addEventListener('click', handleAIQuery);
    aiInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleAIQuery();
    });

    document.querySelector('.back-btn-ai').addEventListener('click', () => showScreen('service-screen'));

    // --- Service Selection ---
    document.querySelectorAll('.service-card').forEach(card => {
        card.addEventListener('click', () => {
            const service = card.dataset.service;
            if (service === 'ktx') {
                showScreen('ktx-screen');
            } else if (service === 'food') {
                renderFoodMenu();
                showScreen('food-screen');
            } else if (service === 'sports') {
                renderMatchList();
                showScreen('sports-screen');
            } else if (service === 'ai-guide') {
                showScreen('ai-guide-screen');
            }
        });
    });

    // Feedback effect for all buttons
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('button, .service-card, .bottom-nav-btn, .seat');
        if (btn && !btn.classList.contains('occupied')) {
            btn.style.transform = 'scale(0.96)';
            setTimeout(() => btn.style.transform = '', 100);
        }
    });
});

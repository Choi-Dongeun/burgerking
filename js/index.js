// =========================================================
// 0. 아직 안 만든 링크(href="#")는 눌러도 이동하지 않게
//    (# 링크는 기본적으로 페이지 맨 위로 튀어 올라감)
// =========================================================
document.querySelectorAll('a[href="#"]').forEach(a => {
  a.addEventListener('click', e => e.preventDefault());
});

// =========================================================
// 0-1. 앱 다운로드 팝업 (헤더 QR 버튼 누르면 아래로 열림)
// =========================================================
const qrBtn = document.querySelector('.qr-btn');
const appPop = document.querySelector('#appPop');
const popClose = appPop.querySelector('.pop-close');

function setPop(open) {
  appPop.hidden = !open;
  qrBtn.setAttribute('aria-expanded', open);
}

// QR 버튼: 누를 때마다 열기/닫기
qrBtn.addEventListener('click', () => setPop(appPop.hidden));
popClose.addEventListener('click', () => setPop(false));

// 팝업과 버튼 바깥을 누르면 닫힘
document.addEventListener('click', e => {
  if (!appPop.hidden && !appPop.contains(e.target) && !qrBtn.contains(e.target)) {
    setPop(false);
  }
});

// ESC 키로도 닫힘
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') setPop(false);
});

// =========================================================
// 공통: 마우스/손가락 드래그 감지 함수
//   el      : 드래그를 받을 요소
//   onMove  : 끄는 중에 호출 (움직인 거리 dx)
//   onEnd   : 손을 뗐을 때 호출 (최종 dx)
// =========================================================
function addDrag(el, { onStart, onMove, onEnd }) {
  let startX = 0;
  let dx = 0;
  let down = false;

  // 링크(a)와 이미지는 기본적으로 '끌어서 옮기기'가 돼서 드래그를 가로챔 → 막기
  el.addEventListener('dragstart', e => e.preventDefault());

  el.addEventListener('pointerdown', e => {
    down = true;
    startX = e.clientX;
    dx = 0;
    el.setPointerCapture(e.pointerId);   // 요소 밖으로 나가도 계속 추적
    if (onStart) onStart();
  });

  el.addEventListener('pointermove', e => {
    if (!down) return;
    dx = e.clientX - startX;
    if (onMove) onMove(dx);
  });

  const finish = () => {
    if (!down) return;
    down = false;
    onEnd(dx);
  };
  el.addEventListener('pointerup', finish);
  el.addEventListener('pointercancel', finish);

  // 드래그한 뒤엔 링크 클릭이 같이 일어나지 않게 막기
  el.addEventListener('click', e => {
    if (Math.abs(dx) > 5) e.preventDefault();
  }, true);
}

// =========================================================
// 1. 메인 배너 슬라이드
// =========================================================
const banner = document.querySelector('.banner');
const slides = banner.querySelector('.slides');
const dots = banner.querySelectorAll('.dot');
const pauseBtn = banner.querySelector('.btn-pause');
const pauseImg = pauseBtn.querySelector('img');

const total = dots.length;
let current = 0;
let timer = null;
let playing = true;

function goTo(n) {
  current = (n + total) % total;
  slides.style.transform = `translateX(-${current * 100}%)`;
  dots.forEach((d, i) => d.classList.toggle('on', i === current));
}

function startAuto() {
  clearInterval(timer);
  if (playing) timer = setInterval(() => goTo(current + 1), 4000);
}

dots.forEach((dot, i) => {
  dot.addEventListener('click', () => { goTo(i); startAuto(); });
});

pauseBtn.addEventListener('click', () => {
  playing = !playing;
  pauseImg.src = playing ? './images/btn_swiper_pause.png' : './images/btn_swiper_play.png';
  pauseBtn.setAttribute('aria-label', playing ? '자동 넘김 멈춤' : '자동 넘김 재생');
  startAuto();
});

// 배너 드래그
addDrag(slides, {
  onStart() {
    clearInterval(timer);                 // 끄는 동안 자동 넘김 멈춤
    slides.classList.add('dragging');
  },
  onMove(dx) {
    // 현재 위치(-current*100%)에서 끈 만큼(px) 더 이동
    slides.style.transform = `translateX(calc(-${current * 100}% + ${dx}px))`;
  },
  onEnd(dx) {
    slides.classList.remove('dragging');
    const limit = banner.offsetWidth * 0.15;   // 배너 폭의 15% 넘게 끌면 넘김
    if (dx < -limit) goTo(current + 1);        // 왼쪽으로 끌면 다음
    else if (dx > limit) goTo(current - 1);    // 오른쪽으로 끌면 이전
    else goTo(current);                        // 조금만 끌었으면 제자리
    startAuto();
  }
});

startAuto();

// =========================================================
// 2. 와퍼 카드 작은 슬라이드 (사진은 옆으로 밀리고, 문구도 같이 바뀜)
// =========================================================
const whopper = document.querySelector('.whopper');
const wTrack = whopper.querySelector('.w-track');
const wDots = whopper.querySelectorAll('.w-dot');
const wTxts = whopper.querySelectorAll('.w-txt');
const wCount = wDots.length;
let wNow = 0;
let wTimer = null;

function wGo(n) {
  wNow = (n + wCount) % wCount;
  wTrack.style.transform = `translateX(-${wNow * 100}%)`;
  [wDots, wTxts].forEach(list => {
    list.forEach((el, i) => el.classList.toggle('on', i === wNow));
  });
}

function wStart() {
  clearInterval(wTimer);
  wTimer = setInterval(() => wGo(wNow + 1), 3000);
}

wDots.forEach((dot, i) => {
  dot.addEventListener('click', () => { wGo(i); wStart(); });
});

// 카드 어디를 잡고 끌어도 사진이 따라 움직이고, 놓으면 넘어감
addDrag(whopper, {
  onStart() {
    clearInterval(wTimer);
    wTrack.classList.add('dragging');
  },
  onMove(dx) {
    wTrack.style.transform = `translateX(calc(-${wNow * 100}% + ${dx}px))`;
  },
  onEnd(dx) {
    wTrack.classList.remove('dragging');
    const limit = whopper.offsetWidth * 0.15;  // 카드 폭의 15% 넘게 끌면 넘김
    if (dx < -limit) wGo(wNow + 1);
    else if (dx > limit) wGo(wNow - 1);
    else wGo(wNow);                            // 조금만 끌면 제자리
    wStart();
  }
});

wStart();

// =========================================================
// 3. 앱 다운로드 폰 화면 바꾸기
// =========================================================
const screens = document.querySelectorAll('.phone .screen img');
let sNow = 0;

let sTimer = null;

function sStart() {
  clearInterval(sTimer);
  sTimer = setInterval(() => {
    screens[sNow].classList.remove('on');
    sNow = (sNow + 1) % screens.length;
    screens[sNow].classList.add('on');
  }, 3000);
}

sStart();

// =========================================================
// 4. 맨 위로 버튼
// =========================================================
const topBtn = document.querySelector('.btn-top');

// passive: 스크롤을 막지 않는다고 브라우저에 알려줘서 스크롤이 더 부드러움
window.addEventListener('scroll', () => {
  topBtn.classList.toggle('show', window.scrollY > 300);
}, { passive: true });

topBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// =========================================================
// 5. 다른 탭을 보고 있을 땐 슬라이드 타이머 멈추기 (쓸데없는 작업 줄이기)
// =========================================================
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    clearInterval(timer);
    clearInterval(wTimer);
    clearInterval(sTimer);
  } else {
    startAuto();   // 메인 배너 (일시정지 상태면 알아서 안 돌아감)
    wStart();
    sStart();
  }
});

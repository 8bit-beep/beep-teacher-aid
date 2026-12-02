/**
 * beep-ds Dropdown 옵션 목록(body 직계 포털 > ul) 안의 스크롤이
 * 뒤쪽 스크롤 영역(반별 조회 학생 리스트 등)으로 넘어가지 않게 막는다.
 *
 * CSS overscroll-behavior: contain(f89f627)만으로는 부족한 경우:
 * - 옵션이 적어 목록이 넘치지 않으면 ul이 스크롤 가능한 요소가 아니라서
 *   contain이 적용되지 않고 제스처가 그대로 뒤로 넘어간다
 * - iOS 16 미만 WebView/Safari는 overscroll-behavior를 지원하지 않는다
 * 그래서 목록 끝에 닿았거나 목록이 스크롤되지 않을 때 wheel/touchmove 기본 동작을 취소한다.
 */
const PORTAL_LIST_SELECTOR = 'body > div[style*="z-index: 100000"] > ul';

const findList = (target: EventTarget | null) =>
  target instanceof Element ? target.closest<HTMLElement>(PORTAL_LIST_SELECTOR) : null;

const wouldOverscroll = (list: HTMLElement, deltaY: number) => {
  const maxScrollTop = list.scrollHeight - list.clientHeight;

  if (maxScrollTop <= 0) {
    return true;
  }

  return (deltaY < 0 && list.scrollTop <= 0) || (deltaY > 0 && list.scrollTop >= maxScrollTop - 1);
};

export const installDropdownScrollContainment = () => {
  let lastTouchY: number | null = null;

  const onWheel = (e: WheelEvent) => {
    const list = findList(e.target);

    if (list && e.cancelable && wouldOverscroll(list, e.deltaY)) {
      e.preventDefault();
    }
  };

  const onTouchStart = (e: TouchEvent) => {
    lastTouchY = findList(e.target) ? (e.touches[0]?.clientY ?? null) : null;
  };

  const onTouchMove = (e: TouchEvent) => {
    const list = findList(e.target);
    const touchY = e.touches[0]?.clientY;

    if (!list || lastTouchY === null || touchY === undefined) {
      return;
    }

    // 손가락이 위로 움직이면(deltaY > 0) 목록은 아래로 스크롤된다.
    const deltaY = lastTouchY - touchY;
    lastTouchY = touchY;

    if (e.cancelable && wouldOverscroll(list, deltaY)) {
      e.preventDefault();
    }
  };

  const options: AddEventListenerOptions = { passive: false, capture: true };

  document.addEventListener("wheel", onWheel, options);
  document.addEventListener("touchstart", onTouchStart, { passive: true, capture: true });
  document.addEventListener("touchmove", onTouchMove, options);

  return () => {
    document.removeEventListener("wheel", onWheel, options);
    document.removeEventListener("touchstart", onTouchStart, { capture: true });
    document.removeEventListener("touchmove", onTouchMove, options);
  };
};

import { modal } from "@beep-ds/ui";
import { useEffect, useRef } from "react";

/**
 * beep-ds 모달 헤더의 X 버튼은 맨 위 모달 하나만 닫는다(modal.close).
 * 이 훅의 ref를 모달 콘텐츠 최상위 요소에 달면, 같은 모달 헤더의 X 버튼이
 * 쌓인 모달 전체를 닫도록(modal.closeAll) 바꾼다.
 * DS의 모달 구조는 [헤더(제목, X), 콘텐츠]이므로 콘텐츠의 부모에서 헤더 X(svg)를 찾는다.
 */
export const useCloseAllOnHeaderClose = <T extends HTMLElement>() => {
  const ref = useRef<T>(null);

  useEffect(() => {
    const closeButton = ref.current?.parentElement?.firstElementChild?.querySelector("svg");

    if (!closeButton) {
      return;
    }

    const handleClick = (e: Event) => {
      // React(root)의 기본 onClose 핸들러까지 이벤트가 전달되지 않게 막는다.
      e.stopPropagation();
      modal.closeAll();
    };

    closeButton.addEventListener("click", handleClick);

    return () => closeButton.removeEventListener("click", handleClick);
  }, []);

  return ref;
};

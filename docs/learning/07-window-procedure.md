# 보조 함수 B: 창 메시지를 받는 WindowProc

WindowProc는 창에서 발생한 사건을 받아 처리하는 콜백이다. 우리가 일반 함수처럼 직접 반복 호출하는 코드는 없다.

```cpp
windowClass.lpfnWndProc = WindowProc;
```

괄호 없이 함수 주소를 등록한다. 이 창 종류로 생성된 창은 등록한 함수를 메시지 처리에 사용한다. Run의 메시지 반복문에서 PeekMessage로 메시지를 꺼내 DispatchMessageW로 전달하면 WindowProc가 호출된다. 창 생성·파괴 중 직접 전달되는 메시지도 있으므로 모든 메시지가 큐를 거친다고 생각하지는 않는다.

## 네 매개변수

- window: 어느 창의 사건인가
- message: 사건 종류를 나타내는 숫자 코드
- wParam/lParam: 사건에 따른 부가 정보

WM_KEYDOWN에서는 wParam이 키 번호다. 같은 인수 이름이라도 다른 메시지에서는 의미가 바뀐다.

## 현재 함수가 처리하는 것

```text
닫기 요청 또는 Esc
 → DestroyWindow
 → WM_DESTROY 전달
 → PostQuitMessage(0)
 → 메시지 큐에 WM_QUIT
 → Run이 확인하고 렌더링 반복 종료
```

WM_QUIT는 WindowProc가 아니라 메시지 루프가 처리한다. 창을 파괴하는 것과 프로세스가 즉시 종료되는 것은 다르다.

WM_ERASEBKGND에는 1을 반환한다. 배경은 DX11이 매 프레임 칠하므로 Windows의 추가 배경 지우기가 필요 없다고 응답하는 것이다.

직접 처리하지 않은 메시지는 다음 기본 처리에 넘긴다.

```cpp
return DefWindowProcW(window, message, wParam, lParam);
```

DefWindowProcW는 Windows가 제공하는 함수다. 우리 코드에 구현이 없고 Windows.h를 통해 선언을 사용한다. W는 유니코드 버전이다. 반환값을 그대로 Windows에 돌려준다.

참고: [창 메시지 처리 함수](https://learn.microsoft.com/en-us/windows/win32/learnwin32/writing-the-window-procedure), [창 닫기](https://learn.microsoft.com/en-us/windows/win32/learnwin32/closing-the-window).

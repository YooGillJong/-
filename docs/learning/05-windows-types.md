# Windows가 정한 자료형과 호출 형식

```cpp
LRESULT CALLBACK WindowProc(HWND window, UINT message,
                            WPARAM wParam, LPARAM lParam);
```

각 타입은 Windows 헤더에서 제공한다.

| 자료형 | 역할 |
| --- | --- |
| HWND | 창을 식별하는 불투명 핸들 |
| UINT | 32비트 부호 없는 정수. 여기서는 메시지 종류 |
| WPARAM | 포인터 크기의 부호 없는 정수. 메시지별 추가 정보 |
| LPARAM | 포인터 크기의 부호 있는 정수. 메시지별 추가 정보 |
| LRESULT | 창 메시지의 처리 결과를 반환하는 정수 타입 |

64비트 프로그램의 WPARAM/LPARAM은 64비트이고, 32비트 프로그램에서는 32비트다. W/L은 과거 Word/Long 크기 구분에서 남은 이름이다. 현재도 W가 항상 작은 값을, L이 항상 큰 값을 뜻하는 것은 아니다. PTR이 붙는 타입은 포인터 크기의 정수라는 뜻이며 반드시 포인터만 담지는 않는다.

LRESULT의 0/1은 메시지별 응답 규칙을 따른다. HRESULT의 성공·실패 판정과 섞으면 안 된다.

## CALLBACK과 WINAPI

LRESULT는 반환 타입, CALLBACK은 호출 규약 표시, WindowProc는 함수 이름이다. CALLBACK과 WINAPI는 Windows가 제공하는 매크로이며 MSVC의 `__stdcall`로 정의된다. 현재 x64 환경에서는 통합된 x64 호출 규약이 사용되며 x86의 규약 구분과 효과가 다르다.

라이브러리가 매크로 이름을 붙일 수는 있지만 컴파일러가 모르는 새 호출 규약을 이름만으로 만들 수는 없다. 함수 선언에 아무 단어나 넣을 수 있는 문법이 아니다. inline이나 noexcept 같은 표준 지정도 있지만 호출 규약과 역할이 다르다.

CALLBACK을 붙이는 것만으로 자동 호출되지는 않는다. 창 종류에 함수 주소를 등록해야 한다.

참고: [Windows 자료형](https://learn.microsoft.com/en-us/windows/win32/winprog/windows-data-types), [W/L 이름의 유래](https://devblogs.microsoft.com/oldnewthing/20031125-00/?p=41713).

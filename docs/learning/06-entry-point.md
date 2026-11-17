# 함수만 정의된 파일은 어떻게 프로그램이 될까?

C++ 파일의 함수들이 위에서부터 자동 실행되는 것은 아니다. 빌드가 함수 코드와 런타임 시작 코드를 EXE로 연결하고, 실행은 정해진 시작점에서 호출 흐름을 따라간다.

```text
EXE 실행
 → Windows가 EXE와 필요한 DLL을 연결
 → CRT 시작 코드가 런타임·전역 객체 등을 초기화
 → 우리가 작성한 wWinMain 호출
 → 창 생성, Run 호출
 → 메시지 처리와 렌더링 반복
 → 반환 후 종료 처리
```

`wWinMain`은 Windows DLL이 구현해 주는 함수가 아니라 우리가 정의하는 시작 함수다. 기본 MSVC GUI 구성에서는 wWinMainCRTStartup 계열 시작 코드가 호출한다. 일반 콘솔 프로그램은 main/wmain, Windows GUI 프로그램은 WinMain/wWinMain을 사용한다.

```cpp
int WINAPI wWinMain(HINSTANCE instance, HINSTANCE, PWSTR, int showCommand)
```

int는 종료 결과 타입, WINAPI는 호출 규약 표시다. 현재 코드는 정상 종료 0, 오류 종료 1을 반환한다. instance는 프로그램 인스턴스 핸들이고 showCommand는 초기 창 표시 방식이다. 이름을 생략한 매개변수는 이 함수 본문에서 사용하지 않는 인수다.

CMake의 `add_executable(HelloTriangle WIN32 ...)`는 Windows GUI 실행 파일 설정이다. 이 WIN32가 32비트 빌드를 뜻하지는 않는다. 현재 프리셋은 x64다.

기본 시작 코드는 전역 범위의 정해진 이름·형식으로 된 wWinMain을 찾아 연결한다. 따라서 현재 파일의 익명 namespace 안에 숨기지 않는다. Run은 파일 내부용 함수라 익명 namespace에 둘 수 있고, 같은 파일의 wWinMain에서도 호출할 수 있다.

참고: [Windows 시작 함수](https://learn.microsoft.com/en-us/windows/win32/learnwin32/winmain--the-application-entry-point), [런타임 진입점](https://learn.microsoft.com/en-us/cpp/build/reference/entry-entry-point-symbol).

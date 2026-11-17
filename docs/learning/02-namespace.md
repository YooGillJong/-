# namespace는 이름을 구분하는 범위다

`Microsoft::WRL::ComPtr`는 Microsoft 안의 WRL 안에 있는 ComPtr를 뜻한다. `::`는 범위 지정 연산자다. 라이브러리 이름이 자동으로 네임스페이스가 되는 것은 아니며, 작성자가 그렇게 선언한다.

```cpp
namespace Microsoft {
    namespace WRL {
        // ComPtr 선언
    }
}
using Microsoft::WRL::ComPtr;
```

마지막 using 선언은 긴 이름 중 ComPtr를 짧게 사용하도록 한다.

## 익명 네임스페이스

```cpp
namespace {
    void Helper() {}
}
void Outside() {
    Helper();
}
```

이름 없는 namespace 안의 함수들은 해당 번역 단위 내부용으로 취급된다. 입문 단계에서는 현재 cpp와 포함한 헤더를 한 번에 컴파일하는 단위라고 이해하면 된다. 같은 파일의 바깥 함수에서도 이름을 찾아 호출할 수 있다.

현재 Main.cpp의 Check, WindowProc, ShaderPath, CompileShader, CreateRenderTarget, Run이 이 안에 있다. 들여쓰기가 없어도 `{`와 `}`가 범위를 결정한다. `} // namespace`가 닫는 위치다.

## 이름 충돌이 전부 사라지는 것은 아니다

서로 다른 cpp의 익명 namespace에 있는 같은 이름의 함수들은 별개다. 하지만 헤더가 전역 Check(int)를 선언하고 현재 파일의 익명 namespace에도 Check(int)가 있다면, 전역 위치의 `Check(10)` 호출은 모호해질 수 있다. 반면 익명 namespace 안의 Run에서는 가까운 범위의 Check를 먼저 찾는다.

이름을 명확히 지정하려면 `namespace Lesson`처럼 이름을 붙이고 `Lesson::Check()`로 호출한다. 익명 namespace는 모든 동명 함수를 무조건 차단하는 장치가 아니다.

`wWinMain`은 기본 런타임 시작 코드에서 찾아 연결해야 하므로 익명 namespace 밖의 전역 범위에 둔다.

참고: [익명 네임스페이스 규칙](https://eel.is/c%2B%2Bdraft/namespace.unnamed).

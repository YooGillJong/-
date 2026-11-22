// Generated from committed docs/learning by tools/sync-study-site.mjs.
export const repositorySnapshot = {
  "version": 1,
  "title": "RenderLab · DX11 단계별 실습 기록",
  "sessionDate": "2026-11-23",
  "repositoryUrl": "https://github.com/YooGillJong/-",
  "branch": "main",
  "commit": "b3102ac8f18b13c8e5a94a4b69415ec3d99d375a",
  "syncedAt": "2026-11-22T17:27:28.000Z",
  "siteSourceBranch": "site-notes",
  "notes": [
    {
      "id": "git-session-overview",
      "title": "00 · 이번 세션의 학습 지도",
      "category": "그래픽스 기초",
      "status": "학습 중",
      "tags": [
        "세션 정리",
        "학습 순서",
        "Hello Triangle"
      ],
      "body": "# 첫 삼각형부터 다시 배우는 RenderLab\n\n이 기록은 2026년 11월 23일까지 이어진 현재 세션의 질문과 코드 설명을 주제별로 정리한 것이다. 완성된 기능 목록과 학습한 범위를 구분한다. 글을 읽었다는 사실을 이해 완료로 표시하지 않으며, 모든 세션 노트의 시작 상태는 **학습 중**이다.\n\n## 현재 위치\n\nDX11 엔진 데모에는 큐브·구·조명·카메라가 이미 구현되어 있다. 하지만 한꺼번에 읽기에는 범위가 커서 **Samples/01_HelloTriangle**을 별도로 만들었다. 보조 함수 A~E, 렌더링 3~9단계, 종료 시 Debug Layer 확인까지 질문을 이어갔다. **Samples/02_MovingTriangle**은 키보드 이동과 상수 버퍼 전달, **Samples/03_TransformTriangle**은 행렬을 통한 이동·회전·확대를 구현했다. 이제 각 실습을 순서대로 차근차근 읽는다.\n\n## 이번에 익힌 큰 흐름\n\n```text\nCPU의 정점 배열\n  → Vertex Buffer 생성\n  → HLSL을 바이트코드로 컴파일\n  → DX11 셰이더 객체 생성\n  → Input Layout으로 정점 바이트의 의미 설명\n  → 버퍼·셰이더·출력 대상 연결\n  → Draw로 그리기 요청\n  → Back Buffer에 픽셀 기록\n  → Present로 화면 표시 요청\n```\n\n## 읽는 순서\n\n1. 정점·삼각형·Mesh와 초기값\n2. namespace, 스마트 포인터, 예외와 참조\n3. Windows 자료형, 시작점과 창 메시지\n4. 경로·문자열, 셰이더 컴파일러, 람다\n5. Back Buffer와 RTV\n6. 실제 렌더링 3~9단계와 종료 확인\n7. 엔진 구조와 실행·검증\n8. 실습 02: 키 입력 → CPU 이동량 → 상수 버퍼 → Vertex Shader\n9. 실습 03: Local 좌표 → S × R × T → 화면 비율 보정 → Clip 좌표\n\n## 가장 중요한 구분\n\n| 구분 | 서로 다른 역할 |\n| --- | --- |\n| 데이터와 코드 | Vertex Buffer는 정점 데이터, 셰이더는 처리 방법 |\n| 생성과 사용 | Device는 객체 생성, Context는 연결과 그리기 요청 |\n| 컴파일과 객체 생성 | HLSL → 바이트코드 → DX11 셰이더 객체 |\n| 함수 정의와 호출 | 함수가 파일 위에 있다고 먼저 실행되지 않음 |\n| 참조와 복사 | 같은 객체를 다른 이름으로 사용 / 별도 객체에 값을 복제 |\n| 실행과 표시 | Draw는 그리기 요청, Present는 표시 요청 |\n\n## Git과 사이트\n\n학습 노트의 원본은 엔진 저장소의 **docs/learning/** Markdown 파일이다. 사이트는 마지막으로 반영한 커밋의 읽기용 학습 노트를 보여주며, 원본 Markdown과 관련 코드로 이동할 수 있다. 사이트에서 개인 메모로 복사하면 기존 데이터베이스에 편집 가능한 별도 노트를 저장할 수 있다.\n\nGit에 push만 하면 자동 배포되는 구성은 아니다. 동기화 스크립트가 커밋된 노트를 사이트 소스로 옮기고, Sites 배포 과정으로 게시한다. 사이트 소스는 같은 GitHub 저장소의 **site-notes** 브랜치에도 보관한다. 기존 개인 노트와 사이트의 비공개 범위는 유지한다.\n",
      "updatedAt": "2026-11-22T17:27:28.000Z",
      "source": "repository",
      "order": 0,
      "documentPath": "docs/learning/00-session-overview.md",
      "codePaths": [
        "Samples/01_HelloTriangle/README.md",
        "Samples/01_HelloTriangle/Main.cpp"
      ]
    },
    {
      "id": "git-vertex-triangle-mesh",
      "title": "01 · Vertex, Triangle, Mesh와 초기값",
      "category": "그래픽스 기초",
      "status": "학습 중",
      "tags": [
        "Vertex",
        "Mesh",
        "인덱스"
      ],
      "body": "# 정점은 위치 하나만을 뜻하지 않는다\n\n## Vertex, Triangle, Mesh\n\nVertex는 표면의 한 지점에 필요한 속성을 담은 데이터다. 현재 엔진의 Vertex에는 위치·법선·색상이 있고, 첫 실습에는 위치·색상만 있다.\n\n```cpp\nstruct Vertex {\n    float x, y, z;\n    float r, g, b;\n};\n```\n\nTriangle은 정점 세 개를 연결해 만든 삼각형이다. Mesh는 여러 정점과 그 연결 정보를 묶은 형상 데이터다.\n\n```cpp\nstruct MeshData {\n    std::vector<Vertex> vertices;\n    std::vector<std::uint32_t> indices;\n};\n```\n\n`return {정점 목록, 인덱스 목록};`은 반환값 두 개가 아니다. MeshData 하나의 두 멤버를 선언 순서대로 초기화하는 것이다. `{0, 1, 2}`는 정점 배열의 0·1·2번을 연결하라는 뜻이다.\n\n## 왜 삼각형인가?\n\n일직선 위에 있지 않은 세 점은 평면을 만들며, 내부 판정과 속성 보간을 하기 쉽다. 사각형 한 면은 삼각형 두 개, 큐브는 여섯 면의 삼각형 열두 개로 표현한다. 구는 많은 작은 삼각형으로 곡면을 근사한다. 정점의 연결 순서는 앞·뒷면 판정에도 영향을 준다.\n\n도형 생성 방법은 달라도, 최종 메시가 삼각형 목록이면 같은 렌더링 경로를 사용할 수 있다. 점·선·다른 표면 표현도 가능하므로 모든 그래픽이 반드시 삼각형이어야 한다는 뜻은 아니다.\n\n## 값은 고정인가?\n\n정점 구조체 자체는 위치·색상을 고정시키지 않는다. 현재 `TriangleVertices`는 constexpr 배열로 초기값을 작성하고, IMMUTABLE 버퍼에 한 번 복사한다. 실습에서는 숫자를 수정한 뒤 다시 빌드·실행한다. 기존 엔진의 오브젝트 이동은 정점 배열을 매번 바꾸는 대신 Transform 행렬을 적용한다.\n\n위 꼭짓점의 y를 0.65에서 0.25로 바꾸면 한 꼭짓점만 내려간다. RGB를 `(1,0,0)`에서 `(1,1,0)`으로 바꾸면 빨강에서 노랑이 된다. 현재 직접 수정한 실습 값은 노랑으로 유지되어 있다.\n\nUV, tangent, 뼈 인덱스·가중치 같은 속성을 추가할 수도 있다. 이때 C++ Vertex, Input Layout, HLSL 입력을 함께 맞춰야 한다.\n\n## 확인 질문\n\n- 정점 하나의 데이터와 삼각형 하나의 연결 정보는 어떻게 다른가?\n- 같은 위치라도 큐브의 면마다 법선을 다르게 두려면 정점을 왜 나누는가?\n- 정점 데이터 수정과 Transform 적용은 어떤 차이가 있는가?\n",
      "updatedAt": "2026-11-22T17:27:28.000Z",
      "source": "repository",
      "order": 1,
      "documentPath": "docs/learning/01-vertex-triangle-mesh.md",
      "codePaths": [
        "src/core/Types.h",
        "src/core/Mesh.cpp",
        "Samples/01_HelloTriangle/Triangle.h"
      ]
    },
    {
      "id": "git-namespace",
      "title": "02 · namespace와 익명 네임스페이스",
      "category": "C++",
      "status": "학습 중",
      "tags": [
        "namespace",
        "이름 검색",
        "C++ 기초"
      ],
      "body": "# namespace는 이름을 구분하는 범위다\n\n`Microsoft::WRL::ComPtr`는 Microsoft 안의 WRL 안에 있는 ComPtr를 뜻한다. `::`는 범위 지정 연산자다. 라이브러리 이름이 자동으로 네임스페이스가 되는 것은 아니며, 작성자가 그렇게 선언한다.\n\n```cpp\nnamespace Microsoft {\n    namespace WRL {\n        // ComPtr 선언\n    }\n}\nusing Microsoft::WRL::ComPtr;\n```\n\n마지막 using 선언은 긴 이름 중 ComPtr를 짧게 사용하도록 한다.\n\n## 익명 네임스페이스\n\n```cpp\nnamespace {\n    void Helper() {}\n}\nvoid Outside() {\n    Helper();\n}\n```\n\n이름 없는 namespace 안의 함수들은 해당 번역 단위 내부용으로 취급된다. 입문 단계에서는 현재 cpp와 포함한 헤더를 한 번에 컴파일하는 단위라고 이해하면 된다. 같은 파일의 바깥 함수에서도 이름을 찾아 호출할 수 있다.\n\n현재 Main.cpp의 Check, WindowProc, ShaderPath, CompileShader, CreateRenderTarget, Run이 이 안에 있다. 들여쓰기가 없어도 `{`와 `}`가 범위를 결정한다. `} // namespace`가 닫는 위치다.\n\n## 이름 충돌이 전부 사라지는 것은 아니다\n\n서로 다른 cpp의 익명 namespace에 있는 같은 이름의 함수들은 별개다. 하지만 헤더가 전역 Check(int)를 선언하고 현재 파일의 익명 namespace에도 Check(int)가 있다면, 전역 위치의 `Check(10)` 호출은 모호해질 수 있다. 반면 익명 namespace 안의 Run에서는 가까운 범위의 Check를 먼저 찾는다.\n\n이름을 명확히 지정하려면 `namespace Lesson`처럼 이름을 붙이고 `Lesson::Check()`로 호출한다. 익명 namespace는 모든 동명 함수를 무조건 차단하는 장치가 아니다.\n\n`wWinMain`은 기본 런타임 시작 코드에서 찾아 연결해야 하므로 익명 namespace 밖의 전역 범위에 둔다.\n\n참고: [익명 네임스페이스 규칙](https://eel.is/c%2B%2Bdraft/namespace.unnamed).\n",
      "updatedAt": "2026-11-22T17:27:28.000Z",
      "source": "repository",
      "order": 2,
      "documentPath": "docs/learning/02-namespace.md",
      "codePaths": [
        "Samples/01_HelloTriangle/Main.cpp"
      ]
    },
    {
      "id": "git-smart-pointer-wrl",
      "title": "03 · 스마트 포인터, WRL, ComPtr",
      "category": "C++",
      "status": "학습 중",
      "tags": [
        "RAII",
        "ComPtr",
        "참조 카운트"
      ],
      "body": "# 스마트 포인터는 소유와 수명 관리를 돕는다\n\n일반 포인터는 주소를 보관한다. 동적으로 확보한 메모리를 누가 언제 해제할지까지 자동으로 결정하지는 않는다. 스마트 포인터는 객체처럼 포인터를 감싸 소유권과 수명 정리를 관리한다.\n\n| 타입 | 관리 방식 |\n| --- | --- |\n| std::unique_ptr | 소유자 하나가 관리 |\n| std::shared_ptr | 공유 소유 참조 수로 관리 |\n| Microsoft::WRL::ComPtr | COM의 AddRef/Release로 참조 관리 |\n\nWRL은 **Windows Runtime C++ Template Library**다. 현재는 `<wrl/client.h>`가 제공하는 ComPtr만 사용한다.\n\n```cpp\nComPtr<ID3D11Buffer> vertexBuffer;\n```\n\n이 선언은 버퍼 자체를 생성하지 않는다. 생성한 COM 객체를 받을 관리 변수를 준비한다. 범위를 벗어나면 자신이 가진 참조를 Release한다. 다른 참조가 남아 있으면 객체는 계속 살아 있다. 이것은 주기적으로 사용 불가능한 객체를 탐색하는 일반적인 추적형 가비지 컬렉터와 다른 방식이다.\n\n## 버퍼를 유지하고 싶다면\n\n유효한 vertexBuffer가 있다고 가정한다.\n\n```cpp\nComPtr<ID3D11Buffer> keepAlive = vertexBuffer;\nvertexBuffer.Reset();\n// keepAlive가 참조하므로 버퍼는 유지된다.\nkeepAlive.Reset();\n// 다른 참조도 없다면 객체가 정리된다.\n```\n\nGPU 버퍼 데이터를 복제하는 것이 아니라 같은 객체에 대한 참조를 늘린다.\n\n## 자주 쓰는 함수\n\n- `Get()`은 실제 인터페이스 포인터를 얻는다. 참조 수를 늘리지 않는다.\n- `GetAddressOf()`는 출력 포인터를 써 넣을 공간의 주소다.\n- `ReleaseAndGetAddressOf()`는 기존 참조를 해제하고 새 결과를 받는다.\n- ComPtr에 적용한 `&`도 재정의된 연산자로 기존 참조를 해제할 수 있다. 일반 변수의 주소 연산과 구분한다.\n- `Reset()`은 자신이 가진 참조를 해제한다.\n\n렌더러가 버퍼를 오래 사용해야 한다면 렌더러의 멤버 ComPtr로 보관하는 식으로 수명을 설계한다. ComPtr 변수 자체는 CPU 측 관리 객체이며 정점 바이트 전체가 그 변수 안에 들어가는 것은 아니다.\n",
      "updatedAt": "2026-11-22T17:27:28.000Z",
      "source": "repository",
      "order": 3,
      "documentPath": "docs/learning/03-smart-pointer-wrl.md",
      "codePaths": [
        "Samples/01_HelloTriangle/Main.cpp"
      ]
    },
    {
      "id": "git-exceptions-hresult",
      "title": "04 · HRESULT, FAILED, throw와 catch",
      "category": "C++",
      "status": "학습 중",
      "tags": [
        "예외",
        "HRESULT",
        "참조"
      ],
      "body": "# 성공 여부는 API가 결정하고 Check는 결과를 검사한다\n\nHRESULT는 Windows API의 상태 코드를 표현하는 32비트 부호 있는 정수 타입이다. S_OK는 0, S_FALSE는 1이며 둘 다 실패 코드가 아니다. 음수이면 FAILED가 참이다. 모든 API가 HRESULT를 반환하는 것은 아니다.\n\n```cpp\nHRESULT result = device->CreateBuffer(&buffer, &initial, &vertexBuffer);\nCheck(result, \"Create vertex buffer\");\n```\n\nCreateBuffer가 작업을 수행하고 결과를 반환한다. Check가 버퍼를 직접 조사해 성공을 알아내는 것은 아니다. 반환값은 상태이고, 생성된 버퍼는 출력 인수 vertexBuffer로 받는다.\n\n## throw와 runtime_error\n\n```cpp\nif (FAILED(result)) {\n    throw std::runtime_error(\"버퍼 생성 실패\");\n}\n```\n\nruntime_error는 메시지를 담는 예외 클래스다. 생성 자체가 화면 출력이나 throw는 아니다. 객체를 변수나 vector에 저장할 수도 있다. throw가 정상 실행을 중단하고 맞는 catch로 전달한다.\n\n```cpp\ntry {\n    throw std::runtime_error(\"버퍼 생성 실패\");\n} catch (const std::exception& error) {\n    std::cout << error.what();\n}\n```\n\nruntime_error가 exception을 상속하므로 이 catch로 받을 수 있다. `error`는 자동 이름이 아니라 개발자가 정한 매개변수 이름이다. 이름 대신 타입을 기준으로 예외를 매칭한다. `what()`이 저장된 메시지를 반환하고, 출력 함수가 그것을 실제 표시한다.\n\n## 참조의 &\n\n```cpp\nint number = 10;\nint& alias = number;\nalias = 20; // number도 20\n```\n\n선언의 `&`는 기존 객체를 참조하는 다른 이름을 만든다. `const std::exception&`는 예외를 복사하지 않고 수정 불가능한 참조로 받는다. `&number`처럼 값 앞에 쓰는 주소 연산과 위치·의미가 다르다.\n\n## 재귀에서 던지면?\n\n재귀 호출도 타입이 맞는 catch까지 호출들을 빠져나간다. 이때 지역 객체의 소멸자가 실행되는 과정을 스택 풀기라고 한다. 바깥에만 catch가 있다면 중간 호출들의 남은 코드는 실행되지 않는다. 재귀가 깊으면 정리 비용도 커질 수 있다.\n\nthrow가 함수명이나 전체 호출 경로를 메시지에 자동 기록하지는 않는다. 현재는 작업 이름과 HRESULT를 메시지에 넣는다. 연속된 throw 두 개는 첫 예외로 이미 빠져나갔으므로 둘 다 쌓이지 않는다. 여러 오류를 모으려면 복구 가능한 작업 단위로 catch하고 별도 목록에 기록해야 한다.\n",
      "updatedAt": "2026-11-22T17:27:28.000Z",
      "source": "repository",
      "order": 4,
      "documentPath": "docs/learning/04-exceptions-hresult.md",
      "codePaths": [
        "Samples/01_HelloTriangle/Main.cpp"
      ]
    },
    {
      "id": "git-windows-types",
      "title": "05 · Windows 자료형과 CALLBACK",
      "category": "C++",
      "status": "학습 중",
      "tags": [
        "Win32",
        "매크로",
        "호출 규약"
      ],
      "body": "# Windows가 정한 자료형과 호출 형식\n\n```cpp\nLRESULT CALLBACK WindowProc(HWND window, UINT message,\n                            WPARAM wParam, LPARAM lParam);\n```\n\n각 타입은 Windows 헤더에서 제공한다.\n\n| 자료형 | 역할 |\n| --- | --- |\n| HWND | 창을 식별하는 불투명 핸들 |\n| UINT | 32비트 부호 없는 정수. 여기서는 메시지 종류 |\n| WPARAM | 포인터 크기의 부호 없는 정수. 메시지별 추가 정보 |\n| LPARAM | 포인터 크기의 부호 있는 정수. 메시지별 추가 정보 |\n| LRESULT | 창 메시지의 처리 결과를 반환하는 정수 타입 |\n\n64비트 프로그램의 WPARAM/LPARAM은 64비트이고, 32비트 프로그램에서는 32비트다. W/L은 과거 Word/Long 크기 구분에서 남은 이름이다. 현재도 W가 항상 작은 값을, L이 항상 큰 값을 뜻하는 것은 아니다. PTR이 붙는 타입은 포인터 크기의 정수라는 뜻이며 반드시 포인터만 담지는 않는다.\n\nLRESULT의 0/1은 메시지별 응답 규칙을 따른다. HRESULT의 성공·실패 판정과 섞으면 안 된다.\n\n## CALLBACK과 WINAPI\n\nLRESULT는 반환 타입, CALLBACK은 호출 규약 표시, WindowProc는 함수 이름이다. CALLBACK과 WINAPI는 Windows가 제공하는 매크로이며 MSVC의 `__stdcall`로 정의된다. 현재 x64 환경에서는 통합된 x64 호출 규약이 사용되며 x86의 규약 구분과 효과가 다르다.\n\n라이브러리가 매크로 이름을 붙일 수는 있지만 컴파일러가 모르는 새 호출 규약을 이름만으로 만들 수는 없다. 함수 선언에 아무 단어나 넣을 수 있는 문법이 아니다. inline이나 noexcept 같은 표준 지정도 있지만 호출 규약과 역할이 다르다.\n\nCALLBACK을 붙이는 것만으로 자동 호출되지는 않는다. 창 종류에 함수 주소를 등록해야 한다.\n\n참고: [Windows 자료형](https://learn.microsoft.com/en-us/windows/win32/winprog/windows-data-types), [W/L 이름의 유래](https://devblogs.microsoft.com/oldnewthing/20031125-00/?p=41713).\n",
      "updatedAt": "2026-11-22T17:27:28.000Z",
      "source": "repository",
      "order": 5,
      "documentPath": "docs/learning/05-windows-types.md",
      "codePaths": [
        "Samples/01_HelloTriangle/Main.cpp"
      ]
    },
    {
      "id": "git-entry-point",
      "title": "06 · EXE는 어떻게 wWinMain을 실행할까",
      "category": "C++",
      "status": "학습 중",
      "tags": [
        "wWinMain",
        "CRT",
        "시작점"
      ],
      "body": "# 함수만 정의된 파일은 어떻게 프로그램이 될까?\n\nC++ 파일의 함수들이 위에서부터 자동 실행되는 것은 아니다. 빌드가 함수 코드와 런타임 시작 코드를 EXE로 연결하고, 실행은 정해진 시작점에서 호출 흐름을 따라간다.\n\n```text\nEXE 실행\n → Windows가 EXE와 필요한 DLL을 연결\n → CRT 시작 코드가 런타임·전역 객체 등을 초기화\n → 우리가 작성한 wWinMain 호출\n → 창 생성, Run 호출\n → 메시지 처리와 렌더링 반복\n → 반환 후 종료 처리\n```\n\n`wWinMain`은 Windows DLL이 구현해 주는 함수가 아니라 우리가 정의하는 시작 함수다. 기본 MSVC GUI 구성에서는 wWinMainCRTStartup 계열 시작 코드가 호출한다. 일반 콘솔 프로그램은 main/wmain, Windows GUI 프로그램은 WinMain/wWinMain을 사용한다.\n\n```cpp\nint WINAPI wWinMain(HINSTANCE instance, HINSTANCE, PWSTR, int showCommand)\n```\n\nint는 종료 결과 타입, WINAPI는 호출 규약 표시다. 현재 코드는 정상 종료 0, 오류 종료 1을 반환한다. instance는 프로그램 인스턴스 핸들이고 showCommand는 초기 창 표시 방식이다. 이름을 생략한 매개변수는 이 함수 본문에서 사용하지 않는 인수다.\n\nCMake의 `add_executable(HelloTriangle WIN32 ...)`는 Windows GUI 실행 파일 설정이다. 이 WIN32가 32비트 빌드를 뜻하지는 않는다. 현재 프리셋은 x64다.\n\n기본 시작 코드는 전역 범위의 정해진 이름·형식으로 된 wWinMain을 찾아 연결한다. 따라서 현재 파일의 익명 namespace 안에 숨기지 않는다. Run은 파일 내부용 함수라 익명 namespace에 둘 수 있고, 같은 파일의 wWinMain에서도 호출할 수 있다.\n\n참고: [Windows 시작 함수](https://learn.microsoft.com/en-us/windows/win32/learnwin32/winmain--the-application-entry-point), [런타임 진입점](https://learn.microsoft.com/en-us/cpp/build/reference/entry-entry-point-symbol).\n",
      "updatedAt": "2026-11-22T17:27:28.000Z",
      "source": "repository",
      "order": 6,
      "documentPath": "docs/learning/06-entry-point.md",
      "codePaths": [
        "CMakeLists.txt",
        "Samples/01_HelloTriangle/Main.cpp"
      ]
    },
    {
      "id": "git-window-procedure",
      "title": "07 · 보조 함수 B: WindowProc와 메시지",
      "category": "DirectX 11",
      "status": "학습 중",
      "tags": [
        "콜백",
        "Win32",
        "메시지 루프"
      ],
      "body": "# 보조 함수 B: 창 메시지를 받는 WindowProc\n\nWindowProc는 창에서 발생한 사건을 받아 처리하는 콜백이다. 우리가 일반 함수처럼 직접 반복 호출하는 코드는 없다.\n\n```cpp\nwindowClass.lpfnWndProc = WindowProc;\n```\n\n괄호 없이 함수 주소를 등록한다. 이 창 종류로 생성된 창은 등록한 함수를 메시지 처리에 사용한다. Run의 메시지 반복문에서 PeekMessage로 메시지를 꺼내 DispatchMessageW로 전달하면 WindowProc가 호출된다. 창 생성·파괴 중 직접 전달되는 메시지도 있으므로 모든 메시지가 큐를 거친다고 생각하지는 않는다.\n\n## 네 매개변수\n\n- window: 어느 창의 사건인가\n- message: 사건 종류를 나타내는 숫자 코드\n- wParam/lParam: 사건에 따른 부가 정보\n\nWM_KEYDOWN에서는 wParam이 키 번호다. 같은 인수 이름이라도 다른 메시지에서는 의미가 바뀐다.\n\n## 현재 함수가 처리하는 것\n\n```text\n닫기 요청 또는 Esc\n → DestroyWindow\n → WM_DESTROY 전달\n → PostQuitMessage(0)\n → 메시지 큐에 WM_QUIT\n → Run이 확인하고 렌더링 반복 종료\n```\n\nWM_QUIT는 WindowProc가 아니라 메시지 루프가 처리한다. 창을 파괴하는 것과 프로세스가 즉시 종료되는 것은 다르다.\n\nWM_ERASEBKGND에는 1을 반환한다. 배경은 DX11이 매 프레임 칠하므로 Windows의 추가 배경 지우기가 필요 없다고 응답하는 것이다.\n\n직접 처리하지 않은 메시지는 다음 기본 처리에 넘긴다.\n\n```cpp\nreturn DefWindowProcW(window, message, wParam, lParam);\n```\n\nDefWindowProcW는 Windows가 제공하는 함수다. 우리 코드에 구현이 없고 Windows.h를 통해 선언을 사용한다. W는 유니코드 버전이다. 반환값을 그대로 Windows에 돌려준다.\n\n참고: [창 메시지 처리 함수](https://learn.microsoft.com/en-us/windows/win32/learnwin32/writing-the-window-procedure), [창 닫기](https://learn.microsoft.com/en-us/windows/win32/learnwin32/closing-the-window).\n",
      "updatedAt": "2026-11-22T17:27:28.000Z",
      "source": "repository",
      "order": 7,
      "documentPath": "docs/learning/07-window-procedure.md",
      "codePaths": [
        "Samples/01_HelloTriangle/Main.cpp"
      ]
    },
    {
      "id": "git-shader-path",
      "title": "08 · 보조 함수 C: 셰이더 경로와 wchar_t",
      "category": "C++",
      "status": "학습 중",
      "tags": [
        "경로",
        "wstring",
        "wchar_t"
      ],
      "body": "# 보조 함수 C: 파일 검색이 아니라 경로 조합\n\nShaderPath는 실행 중인 EXE 경로를 얻고, 파일 이름을 빼고, lesson01/Triangle.hlsl을 붙인다. 컴퓨터 전체에서 파일을 검색하는 함수는 아니다. 파일 존재 여부를 확인하거나 열지도 않는다.\n\n```text\n.../build/Debug/HelloTriangle.exe\n → .../build/Debug/\n → .../build/Debug/lesson01/Triangle.hlsl\n```\n\n## 코드 순서\n\n```cpp\nstd::wstring path(32768, L'\\0');\n```\n\nWindows가 경로를 써 넣을 wchar_t 문자열 공간을 먼저 만든다. 32768은 바이트 수가 아니라 문자 칸 수다. `L'\\0'`는 글자 '0'이 아닌 널 문자다.\n\n```cpp\nconst DWORD length = GetModuleFileNameW(\n    nullptr, path.data(), static_cast<DWORD>(path.size()));\n```\n\nnullptr은 현재 EXE, data는 기록할 공간, size는 그 공간의 크기다. 이 API의 반환값은 HRESULT가 아니라 기록한 문자 수다. 0이면 실패, 공간 크기 이상이면 잘림을 의심해 예외를 던진다. resize(length)는 실제 경로 길이만 남긴다.\n\n```cpp\nreturn std::filesystem::path(path).parent_path()\n    / L\"lesson01\" / L\"Triangle.hlsl\";\n```\n\npath는 경로 객체, parent_path는 상위 폴더, `/`는 경로 연결 연산이다. CMake가 실제 HLSL도 그 위치로 복사한다.\n\n## wchar_t와 wstring\n\nwchar_t는 문자열 전체가 아닌 문자 데이터를 담는 타입이다. 현재 Windows/MSVC에서는 한 칸이 2바이트이며, Windows W 버전 API는 UTF-16 기반 문자열을 사용한다. 일부 문자는 두 칸이 필요하므로 모든 문자가 항상 한 칸인 것은 아니다. `L'가'`는 문자, `L\"안녕하세요\"`는 문자열 리터럴이다. std::wstring은 wchar_t 여러 개를 관리한다.\n\n## 이렇게 복잡해야 하나?\n\n첫 실습에서는 상대 경로만 반환할 수도 있다. 하지만 상대 경로는 EXE 위치가 아닌 **현재 작업 폴더** 기준이다. 현재 build.ps1은 루트에서 실행하므로 단순히 `lesson01/Triangle.hlsl`로 바꾸면 실행 폴더도 맞춰야 한다. 현재 코드는 실행 위치에 독립적으로 찾기 위한 부수적인 처리다.\n\n참고: [GetModuleFileNameW](https://learn.microsoft.com/en-us/windows/win32/api/libloaderapi/nf-libloaderapi-getmodulefilenamew).\n",
      "updatedAt": "2026-11-22T17:27:28.000Z",
      "source": "repository",
      "order": 8,
      "documentPath": "docs/learning/08-shader-path.md",
      "codePaths": [
        "Samples/01_HelloTriangle/Main.cpp",
        "CMakeLists.txt"
      ]
    },
    {
      "id": "git-shader-compiler-dll",
      "title": "09 · 보조 함수 D: HLSL 컴파일과 DLL",
      "category": "셰이더",
      "status": "학습 중",
      "tags": [
        "HLSL",
        "바이트코드",
        "DLL"
      ],
      "body": "# 보조 함수 D: HLSL을 컴파일하는 주체\n\n현재 파일은 GLSL이 아니라 HLSL이다. HLSL은 DirectX에서 사용하는 셰이더 언어이고, GLSL도 존재하는 별개의 셰이더 언어로 주로 OpenGL과 함께 사용된다. 예를 들어 HLSL의 float4에 해당하는 GLSL 표기는 vec4다.\n\n## 두 컴파일 경로\n\n```text\nMain.cpp → MSVC C++ 컴파일러 → HelloTriangle.exe\nTriangle.hlsl → Microsoft HLSL 컴파일러 → 셰이더 바이트코드\n```\n\nCompileShader는 D3DCompileFromFile을 호출하는 래퍼다. 엔진이 직접 HLSL 문법 해석기를 구현한 것이 아니다. Microsoft D3DCompiler 라이브러리의 컴파일 코드가 CPU에서 실행된다. GPU가 HLSL 소스 파일을 직접 읽어 컴파일하는 구조가 아니다.\n\nentry는 VSMain/PSMain 같은 시작 함수 이름이고, target은 vs_5_0/ps_5_0 같은 셰이더 종류·모델이다. 결과는 ComPtr<ID3DBlob>으로 받으며 Blob은 바이트 데이터를 담는다. 실패 시 errors Blob의 문장을 꺼내 runtime_error로 전달한다.\n\n## DLL이란?\n\nDynamic-Link Library는 미리 컴파일된 함수·데이터를 제공하는 파일이다. EXE는 프로그램을 시작하고, DLL은 프로그램이 사용할 기능을 제공한다. 현재의 일반적인 import 연결에서는 프로그램 시작 시 필요한 DLL이 연결된다. 함수를 부를 때마다 별도 컴파일러 EXE를 실행하는 것이 아니다.\n\n컴파일러 DLL 자체는 이미 컴파일되어 있다. 그것이 입력인 HLSL을 컴파일하는 것이다. 컴파일 결과가 반드시 파일이어야 하는 것도 아니다. 현재는 메모리의 Blob을 바로 사용한다.\n\n## 실행 중 컴파일과 사전 컴파일\n\n| 방법 | 흐름 |\n| --- | --- |\n| 현재 실습 | 시작할 때 HLSL 컴파일 → 객체 생성 |\n| 사전 컴파일 | 빌드 중 fxc 등으로 컴파일 → 결과 파일 배포 → 실행 중 읽고 객체 생성 |\n\n개발 중 수정·실험에는 런타임 컴파일이 편하다. 배포에서는 미리 컴파일한 결과를 사용하는 구성이 가능하다. 현재는 초기화할 때 두 셰이더를 준비하고 매 프레임 결과를 재사용한다.\n\n바이트코드는 GPU 종류별 최종 기계어와 동일한 개념은 아니다. DX11과 드라이버가 해당 장치에서 사용할 셰이더를 준비하는 과정은 다음 객체 생성 단계에 이어진다.\n\n참고: [컴파일 API](https://learn.microsoft.com/en-us/windows/win32/api/d3dcompiler/nf-d3dcompiler-d3dcompilefromfile), [오프라인 컴파일](https://learn.microsoft.com/en-us/windows/win32/direct3dtools/dx-graphics-tools-fxc-using).\n",
      "updatedAt": "2026-11-22T17:27:28.000Z",
      "source": "repository",
      "order": 9,
      "documentPath": "docs/learning/09-shader-compiler-dll.md",
      "codePaths": [
        "Samples/01_HelloTriangle/Main.cpp",
        "Samples/01_HelloTriangle/Triangle.hlsl"
      ]
    },
    {
      "id": "git-lambda",
      "title": "10 · 람다, 캡처와 메모리 비용",
      "category": "C++",
      "status": "학습 중",
      "tags": [
        "람다",
        "캡처",
        "성능"
      ],
      "body": "# 작은 작업을 그 자리에서 정의하는 람다\n\n```cpp\nauto add = [](int a, int b) {\n    return a + b;\n};\nint result = add(2, 3);\n```\n\n람다는 이름 없는 함수 객체를 만드는 표현이다. 변수 add에 담아 호출한다. 만드는 시점과 호출 시점은 다르다. `[]`는 캡처, `()`는 매개변수, `{}`는 본문이다. 컴파일러가 타입을 추론하므로 auto를 사용한다.\n\n## 현재 createDevice가 쓰는 [&]\n\n현재 람다는 Run의 지역 변수 flags, swap, levels, ComPtr 등을 참조해서 장치 생성 API를 호출한다. 검사용 구성 요소가 없어 실패했다면 flags를 0으로 바꾸고 같은 람다를 다시 호출한다. 긴 API 호출을 복사하거나 많은 매개변수를 가진 별도 함수를 만들지 않아도 된다.\n\n```cpp\nint value = 10;\nauto readValue = [&]() { return value; };\nvalue = 20;\nint result = readValue(); // 20\n```\n\n## 일반 함수와 비교한 장점\n\n- 쓰는 곳 가까이에 작업을 정의한다.\n- 지역 데이터를 명시한 캡처 방식으로 사용한다.\n- 한 장소에서 반복하는 작은 작업을 재사용한다.\n\n여러 곳에서 공유하는 큰 기능은 일반 함수로 분리하는 것이 읽기 좋다.\n\n## 메모리와 성능\n\n람다 하나마다 무조건 힙 할당이 발생하는 것은 아니다. 비용은 캡처한 데이터와 저장·호출 방법에 따라 달라진다.\n\n값 캡처 `[data]`는 data를 복사한다. 큰 vector를 복사하면 추가 메모리와 시간이 든다. 참조 캡처 `[&data]`는 내용을 통째로 복사하지 않지만 원본이 사용하는 동안 살아 있어야 한다. 단순 값 캡처의 복사는 람다를 만들 때이며, 호출할 때마다 무조건 재복사하는 것은 아니다.\n\nstd::function 같은 범용 보관 도구에 넣으면 구현·크기에 따라 힙 할당과 간접 호출 비용이 추가될 수 있다. 다양한 람다 타입으로 템플릿을 많이 인스턴스화하면 빌드 시간·코드 크기도 늘 수 있다.\n\n현재 createDevice는 지역 데이터를 참조하고, 직접 보관·호출하며, 초기화 시 한두 번 사용하는 작은 작업이다. 이 부분을 일반 함수로 바꾸기 위한 성능 최적화가 필요한 상황은 아니다.\n\n참고: [람다 예제](https://learn.microsoft.com/en-us/cpp/cpp/examples-of-lambda-expressions), [std::function 저장 최적화](https://devblogs.microsoft.com/oldnewthing/20200514-00/?p=103749).\n",
      "updatedAt": "2026-11-22T17:27:28.000Z",
      "source": "repository",
      "order": 10,
      "documentPath": "docs/learning/10-lambda.md",
      "codePaths": [
        "Samples/01_HelloTriangle/Main.cpp"
      ]
    },
    {
      "id": "git-render-target-memory",
      "title": "11 · 보조 함수 E: Back Buffer, RTV와 메모리",
      "category": "DirectX 11",
      "status": "학습 중",
      "tags": [
        "RTV",
        "Back Buffer",
        "CPU·GPU 메모리"
      ],
      "body": "# Back Buffer와 RTV는 서로 다른 역할이다\n\n버퍼는 저장 공간의 일반적인 이름이다. Vertex Buffer는 위치·색상, Index Buffer는 정점 연결 순서, Back Buffer는 렌더링 결과인 픽셀 색상을 저장한다. 현재 Back Buffer는 ID3D11Buffer가 아닌 ID3D11Texture2D 이미지 리소스로 다룬다.\n\n개념적으로 Front Buffer는 표시하는 완성 이미지, Back Buffer는 다음 이미지를 준비하는 공간이다. Back은 메모리 주소 뒤쪽이라는 뜻이 아니다. 실제 화면 표시는 SwapChain, GPU, Windows의 합성·표시 방식이 함께 처리한다.\n\n## 보조 함수 E의 두 작업\n\n```cpp\nswapChain->GetBuffer(0, IID_PPV_ARGS(&backBuffer));\ndevice->CreateRenderTargetView(backBuffer.Get(), nullptr, &target);\n```\n\nGetBuffer는 이미 SwapChain이 만든 0번 버퍼의 인터페이스를 얻는다. IID_PPV_ARGS는 원하는 인터페이스 타입과 결과 주소를 API에 맞게 전달하는 매크로다.\n\nCreateRenderTargetView는 그 이미지를 출력 대상으로 접근할 RTV를 만든다. 가운데 nullptr은 리소스에 맞는 기본 View 설정을 사용한다는 뜻이다. RTV는 이미지 복사본이 아니다.\n\n```text\nBack Buffer: 픽셀 데이터가 들어가는 이미지\nRTV: 그 이미지를 렌더링 출력 대상으로 사용할 View\n```\n\n반환한 ComPtr<ID3D11RenderTargetView>를 Run에서 보관하고 ClearRenderTargetView와 OMSetRenderTargets에 전달한다. 이 함수 자체는 삼각형을 그리지 않는다.\n\n## CPU 메모리와 GPU 메모리\n\nTriangleVertices는 CPU가 사용하는 일반 프로세스 메모리에 있는 원본 배열이다. CreateBuffer는 그 초기 데이터로 DX11 버퍼 리소스를 만든다. 외장 GPU에서는 시스템 RAM과 VRAM으로 구분해 설명할 수 있지만, 모든 GPU가 물리적으로 완전히 분리된 메모리를 쓰는 것은 아니다. 내장 GPU는 시스템 메모리를 공유할 수 있고, 실제 리소스 배치는 드라이버가 관리한다.\n\nComPtr 변수 자체는 CPU 쪽 관리 객체다. vertexBuffer 변수 안에 정점 바이트 전체가 들어 있거나 Get()이 GPU 물리 메모리 주소를 돌려준다고 생각하지 않는다.\n\n참고: [RTV 생성](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/nf-d3d11-id3d11device-createrendertargetview), [SwapChain](https://learn.microsoft.com/en-us/windows/win32/direct3d11/overviews-direct3d-11-devices-create-swap-chain).\n",
      "updatedAt": "2026-11-22T17:27:28.000Z",
      "source": "repository",
      "order": 11,
      "documentPath": "docs/learning/11-render-target-memory.md",
      "codePaths": [
        "Samples/01_HelloTriangle/Main.cpp"
      ]
    },
    {
      "id": "git-step-3",
      "title": "12 · 3단계: Device, Context, SwapChain",
      "category": "DirectX 11",
      "status": "학습 중",
      "tags": [
        "3단계",
        "초기화",
        "SwapChain"
      ],
      "body": "# 3단계: DX11의 그리기 기반 준비\n\n3단계는 Run 초반에 한 번 실행한다. 정점이나 셰이더는 아직 준비하지 않는다.\n\n| 객체 | 역할 | 이후 호출 |\n| --- | --- | --- |\n| Device | 리소스·상태 객체 생성 | CreateBuffer, CreateVertexShader |\n| Context | 사용할 객체 연결과 그리기 명령 | IASetVertexBuffers, Draw |\n| SwapChain | 표시용 이미지 관리와 표시 요청 | GetBuffer, Present |\n\nComPtr 세 개의 선언은 생성 결과를 받을 변수를 준비하는 것이다. 물리적인 그래픽카드를 새로 만드는 의미가 아니다.\n\n## 구조체 안의 구조체\n\n```cpp\nDXGI_SWAP_CHAIN_DESC swap{};\nswap.BufferDesc.Format = DXGI_FORMAT_R8G8B8A8_UNORM;\nswap.SampleDesc.Count = 1;\nswap.BufferUsage = DXGI_USAGE_RENDER_TARGET_OUTPUT;\nswap.BufferCount = 2;\nswap.OutputWindow = window;\nswap.Windowed = TRUE;\nswap.SwapEffect = DXGI_SWAP_EFFECT_FLIP_DISCARD;\n```\n\nDESC는 생성 설정이다. BufferDesc는 DXGI_MODE_DESC 타입의 멤버이며 Width, Height, RefreshRate, Format 등을 담는다. SampleDesc는 Count와 Quality를 담는다. `swap.BufferDesc.Format`은 swap 안의 BufferDesc 안의 Format이다.\n\n현재 포맷은 RGBA 각 8비트, 픽셀당 4바이트다. UNORM은 저장된 정수 범위를 0~1 정규화 값으로 해석하는 형식이다. Width/Height는 0이므로 생성 시 창 내부 크기를 사용한다. Sample Count=1, Quality=0으로 MSAA는 사용하지 않는다. BufferCount=2는 이미지 버퍼 수이며 정점 수가 아니다.\n\n기능 수준 배열은 11_0을 요청하고 flags는 Debug Layer를 요청한다. createDevice 람다가 D3D11CreateDeviceAndSwapChain을 호출해 설정을 전달하고 Device/Context/SwapChain 객체를 출력 인수로 받는다. 반환값은 HRESULT다.\n\nGraphics Tools 문제로 DXGI_ERROR_SDK_COMPONENT_MISSING을 받으면 flags=0으로 재시도한다. 모든 하드웨어 오류를 무조건 재시도하지는 않는다. --warp는 소프트웨어 드라이버를 선택한다.\n\n마지막으로 보조 함수 E를 호출해 Back Buffer의 RTV를 얻는다. 끝났을 때 생성용 장치, 명령용 Context, 이미지용 SwapChain, 출력용 RTV가 준비되어 있다. 아직 삼각형은 그려지지 않는다.\n\n참고: [생성 API](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/nf-d3d11-d3d11createdeviceandswapchain), [SwapChain 설정](https://learn.microsoft.com/en-us/windows/win32/api/dxgi/ns-dxgi-dxgi_swap_chain_desc).\n",
      "updatedAt": "2026-11-22T17:27:28.000Z",
      "source": "repository",
      "order": 12,
      "documentPath": "docs/learning/12-step-3.md",
      "codePaths": [
        "Samples/01_HelloTriangle/Main.cpp"
      ]
    },
    {
      "id": "git-step-4",
      "title": "13 · 4단계: 정점 버퍼 생성",
      "category": "DirectX 11",
      "status": "학습 중",
      "tags": [
        "4단계",
        "Vertex Buffer",
        "CreateBuffer"
      ],
      "body": "# 4단계: 정점 배열에서 Vertex Buffer로\n\n```cpp\nComPtr<ID3D11Buffer> vertexBuffer;\nD3D11_BUFFER_DESC buffer{};\nbuffer.ByteWidth = sizeof(TriangleVertices);\nbuffer.Usage = D3D11_USAGE_IMMUTABLE;\nbuffer.BindFlags = D3D11_BIND_VERTEX_BUFFER;\nD3D11_SUBRESOURCE_DATA initial{};\ninitial.pSysMem = TriangleVertices;\nCheck(device->CreateBuffer(&buffer, &initial, &vertexBuffer),\n      \"Create vertex buffer\");\n```\n\n## 설정과 데이터 주소\n\nbuffer는 어떤 리소스를 만들지, initial은 어떤 데이터로 초기화할지 설명한다. ComPtr 선언은 받을 변수를 준비할 뿐이다.\n\n현재 Vertex는 float 6개다. 이 환경에서 float 하나는 4바이트이므로 정점 하나가 24바이트, 세 개 배열 전체는 72바이트다. ByteWidth에는 정점 수 3이 아닌 전체 크기 72를 전달한다.\n\nIMMUTABLE은 생성 시 데이터를 넣고 이후 내용을 수정하지 않는 사용 방식이다. BindFlags의 VERTEX_BUFFER는 이 버퍼를 정점 입력으로 연결할 용도임을 나타낸다. 나머지 DESC 멤버는 0 초기화 상태를 사용한다.\n\ninitial.pSysMem에 배열을 대입하는 표현에서는 첫 정점의 주소가 전달된다. 여기서 데이터가 복사되지는 않는다. **주소를 기록하는 것과 실제 리소스를 생성·초기화하는 것을 구분**한다.\n\n## 실제 생성\n\nCreateBuffer는 설정 주소, 초기 데이터 설명 주소, 결과 포인터를 받을 주소를 받는다. 성공하면 vertexBuffer가 버퍼 객체를 참조하며, Check는 반환된 HRESULT를 검사한다.\n\n```text\nCPU 배열 72바이트 + 생성 설정\n              ↓ CreateBuffer\n초기 데이터가 들어 있는 DX11 정점 버퍼\n```\n\n불변 버퍼는 나중에 데이터를 넣는 방식이 아니므로 초기 데이터를 반드시 제공한다. 아직 위치·색상이 어떻게 나뉘는지 해석 규칙은 없다. Input Layout을 6단계에서 준비하고, 7단계에서 버퍼를 연결한 뒤 8단계에 그리기를 요청한다.\n\n참고: [CreateBuffer](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/nf-d3d11-id3d11device-createbuffer), [D3D11_BUFFER_DESC](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/ns-d3d11-d3d11_buffer_desc).\n",
      "updatedAt": "2026-11-22T17:27:28.000Z",
      "source": "repository",
      "order": 13,
      "documentPath": "docs/learning/13-step-4.md",
      "codePaths": [
        "Samples/01_HelloTriangle/Main.cpp",
        "Samples/01_HelloTriangle/Triangle.h"
      ]
    },
    {
      "id": "git-step-5",
      "title": "14 · 5단계: VS·PS 컴파일과 객체 생성",
      "category": "셰이더",
      "status": "학습 중",
      "tags": [
        "5단계",
        "Vertex Shader",
        "Pixel Shader"
      ],
      "body": "# 5단계: 컴파일 결과와 셰이더 객체를 구분하기\n\n4단계가 정점 데이터 준비라면 5단계는 처리 프로그램 준비다.\n\n```cpp\nconst auto vsCode = CompileShader(\"VSMain\", \"vs_5_0\");\nconst auto psCode = CompileShader(\"PSMain\", \"ps_5_0\");\n```\n\n같은 HLSL 파일에서 VSMain과 PSMain을 서로 다른 진입점으로 각각 컴파일한다. vs_5_0은 Vertex Shader Model 5.0, ps_5_0은 Pixel Shader Model 5.0이다. 두 auto 변수의 타입은 ComPtr<ID3DBlob>이며 바이트코드를 보관한다.\n\n## Vertex Shader\n\n```hlsl\nPixelInput VSMain(VertexInput input)\n{\n    PixelInput output;\n    output.position = float4(input.position, 1.0);\n    output.color = input.color;\n    return output;\n}\n```\n\n정점의 위치·색상을 전달한다. 입력 위치를 Clip 좌표로 그대로 내보내고 w=1로 둔다. 원근 나눗셈 후에도 x/y/z가 유지된다. 여기의 w는 색상 알파가 아니다.\n\n## Pixel Shader\n\n```hlsl\nfloat4 PSMain(PixelInput input) : SV_TARGET\n{\n    return float4(input.color, 1.0);\n}\n```\n\n삼각형 내부 위치에 따라 보간된 색을 받아 RGBA로 출력한다. 이번 float4의 마지막 값은 알파다. 입력 구조체의 SV_POSITION도 단계에 따라 VS 출력에서는 Clip 좌표, PS 입력에서는 화면 공간 좌표라는 차이가 있다.\n\n## DX11 객체 생성\n\n```cpp\nComPtr<ID3D11VertexShader> vertexShader;\nComPtr<ID3D11PixelShader> pixelShader;\nCheck(device->CreateVertexShader(\n    vsCode->GetBufferPointer(), vsCode->GetBufferSize(),\n    nullptr, &vertexShader), \"Create vertex shader\");\n```\n\n인수는 바이트코드 시작 주소, 바이트 수, 이번에는 생략한 클래스 연결 기능, 생성 결과를 받을 곳이다. PS도 같은 방식으로 psCode를 사용해 만든다.\n\n```text\nHLSL 소스\n → D3DCompiler가 바이트코드 생성\n → Device가 DX11 셰이더 객체 생성\n → Context에 연결\n → Draw로 사용 요청\n```\n\n5단계는 객체 준비까지만 한다. 셰이더를 컴파일하는 CPU 코드와, 이후 Draw에서 처리에 사용되는 GPU 셰이더를 혼동하지 않는다. 바이트코드는 현재 파일로 저장하지 않고 메모리에서 바로 객체 생성에 사용한다.\n\n참고: [CreateVertexShader](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/nf-d3d11-id3d11device-createvertexshader), [CreatePixelShader](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/nf-d3d11-id3d11device-createpixelshader).\n",
      "updatedAt": "2026-11-22T17:27:28.000Z",
      "source": "repository",
      "order": 14,
      "documentPath": "docs/learning/14-step-5.md",
      "codePaths": [
        "Samples/01_HelloTriangle/Main.cpp",
        "Samples/01_HelloTriangle/Triangle.hlsl"
      ]
    },
    {
      "id": "git-step-6",
      "title": "15 · 6단계: Input Layout과 래스터화 설정",
      "category": "DirectX 11",
      "status": "학습 중",
      "tags": [
        "6단계",
        "Input Layout",
        "POSITION·COLOR"
      ],
      "body": "# 6단계: 정점 바이트와 HLSL 입력의 연결\n\nVertex Buffer는 C++ 구조체 이름과 주석을 이해하지 않는다. Input Layout은 버퍼에서 바이트를 어떤 형식으로 읽어 셰이더 입력에 연결할지 설명한다.\n\n```text\n정점 하나:    x    y    z    r    g    b\n바이트 위치:  0    4    8   12   16   20\n             └─ POSITION ─┘└─ COLOR ───┘\n전체 크기: 24바이트\n```\n\n```cpp\nconst D3D11_INPUT_ELEMENT_DESC elements[]{\n    {\"POSITION\", 0, DXGI_FORMAT_R32G32B32_FLOAT,\n     0, offsetof(Vertex, x), D3D11_INPUT_PER_VERTEX_DATA, 0},\n    {\"COLOR\", 0, DXGI_FORMAT_R32G32B32_FLOAT,\n     0, offsetof(Vertex, r), D3D11_INPUT_PER_VERTEX_DATA, 0}\n};\n```\n\n## 한 줄에 적힌 값의 의미\n\n| 항목 | 현재 실습에서의 의미 |\n| --- | --- |\n| 시맨틱 이름 | POSITION 또는 COLOR |\n| 시맨틱 번호 0 | 같은 이름의 속성을 구분하는 번호 |\n| R32G32B32_FLOAT | 32비트 float 세 개로 읽음 |\n| 입력 슬롯 0 | 0번 정점 버퍼 입력에서 읽음 |\n| offsetof | 정점 내부에서 속성이 시작하는 바이트 위치 |\n| PER_VERTEX_DATA | 정점마다 읽는 데이터 |\n| 마지막 0 | 정점별 데이터이므로 인스턴스 간격은 0 |\n\n## HLSL과의 대응\n\n```hlsl\nstruct VertexInput {\n    float3 position : POSITION;\n    float3 color : COLOR;\n};\n```\n\n콜론 뒤 시맨틱이 Input Layout과 연결된다. C++ 멤버 이름 x/r과 HLSL 변수 이름 position/color가 같을 필요는 없다. R32G32B32라는 형식 이름도 색상 전용이 아니라 float 세 개의 형식이므로 위치에 사용할 수 있다.\n\noffsetof(Vertex,x)는 현재 0, offsetof(Vertex,r)는 12다. 숫자를 하드코딩하지 않고 C++ 메모리 배치에서 계산한다.\n\n## 객체 생성\n\nCreateInputLayout에 설명 배열, 원소 수 2, VS 바이트코드 주소·크기, 결과 주소를 전달한다. **2는 정점 수가 아니라 속성 설명 수**다. 컴파일된 VS에는 입력 서명이 있어 이 규칙과 대조할 수 있다.\n\n## 추가 래스터화 설정\n\n```cpp\nD3D11_RASTERIZER_DESC raster{};\nraster.FillMode = D3D11_FILL_SOLID;\nraster.CullMode = D3D11_CULL_NONE;\nraster.DepthClipEnable = TRUE;\n```\n\nSOLID는 내부 채우기, CULL_NONE은 앞·뒷면 방향에 따른 제거 생략, DepthClipEnable은 깊이 방향의 클리핑이다. 물체 간 가림을 비교하는 Depth Test와는 다르다. 이 실습에는 Depth Buffer가 없다.\n\n6단계에서는 두 종류의 상태 객체를 생성한다. 7단계에서 Context에 연결해야 그리기에 사용된다.\n\n참고: [입력 요소](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/ns-d3d11-d3d11_input_element_desc), [Input Layout 생성](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/nf-d3d11-id3d11device-createinputlayout), [래스터화 설정](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/ns-d3d11-d3d11_rasterizer_desc).\n",
      "updatedAt": "2026-11-22T17:27:28.000Z",
      "source": "repository",
      "order": 15,
      "documentPath": "docs/learning/15-step-6.md",
      "codePaths": [
        "Samples/01_HelloTriangle/Main.cpp",
        "Samples/01_HelloTriangle/Triangle.h",
        "Samples/01_HelloTriangle/Triangle.hlsl"
      ]
    },
    {
      "id": "git-architecture",
      "title": "16 · 현재 엔진 구조와 장기 목표",
      "category": "그래픽스 기초",
      "status": "학습 중",
      "tags": [
        "엔진 구조",
        "백엔드",
        "Draw List"
      ],
      "body": "# 최종 목표를 향한 첫 엔진 구조\n\n```text\nApplication / Win32 Input\n          ↓\nScene · Camera · Transform · Material\n          ↓ FrameData / Draw List\nDX11 Renderer · ResourceManager\n          ↓\nGPU 또는 Microsoft WARP\n```\n\n## 현재 구현 위치\n\n| 위치 | 역할 |\n| --- | --- |\n| src/app | 입력을 동작으로 연결하고 프레임 진행 |\n| src/platform | 창, Raw Input, 포커스, DPI, 로그 |\n| src/core | CPU 메시, Entity, Transform, Camera, Material, 장면 |\n| src/render/dx11 | 장치·타깃·리소스·렌더링·진단 HUD |\n| shaders | 엔진용 HLSL |\n| Samples/01_HelloTriangle | 별도의 최소 삼각형 실습 |\n\nScene은 Entity 목록을 갖고 각 Entity는 MeshId, Transform, Material 등을 가진다. 복잡한 ECS 대신 vector 기반으로 시작했다. Scene::buildFrame은 보이는 엔티티를 DrawItem으로 변환해 카메라·조명 정보와 함께 FrameData를 만든다.\n\nCore에는 ID3D11Buffer 같은 백엔드 객체를 넣지 않았다. MeshData는 CPU 정점·인덱스이고 DX11 ResourceManager가 이를 GPU 버퍼로 업로드한다. 같은 CubeMesh ID의 여러 오브젝트는 형상을 공유하며 변환·재질은 개별 전달한다. 현재는 인스턴싱 없이 개별 Draw Call이다.\n\nTransform은 크기→회전→이동 순서다. 행 벡터/row_major 규약으로 world * view * projection을 사용하며 비균일 스케일 법선은 inverse-transpose로 변환한다. 현재 조명은 Blinn-Phong으로 PBR이 아니다.\n\n## 제안받았던 Engine/Editor 구조와의 차이\n\n큰 방향은 같지만 분리 수준과 폴더가 다르다. 현재 입력 수집은 Window 안에 있고, 장치·SwapChain 관리는 Dx11Renderer에 있다. Math는 DirectXMath를 사용한다. ImGui, Texture/glTF, 별도 Asset Manager, 범용 Render Pass 시스템은 미구현이다. 상태창은 Direct2D/DirectWrite다.\n\n폴더 이동만으로 구조가 분리되지는 않는다. 역할과 소유권·의존 관계를 함께 나눠야 한다. 향후 CPU/DX12/Vulkan은 공통 장면 입력을 소비하되, 메모리·명령·동기화는 백엔드 특성에 맞춰 구현한다. WARP는 Microsoft DX11 소프트웨어 드라이버이며 직접 만든 CPU 래스터라이저가 아니다.\n",
      "updatedAt": "2026-11-22T17:27:28.000Z",
      "source": "repository",
      "order": 16,
      "documentPath": "docs/learning/16-architecture.md",
      "codePaths": [
        "src/core/Types.h",
        "src/core/Scene.cpp",
        "src/render/dx11/Dx11Renderer.cpp"
      ]
    },
    {
      "id": "git-practice-and-next",
      "title": "17 · 실행·검증과 다음 학습 단계",
      "category": "DirectX 11",
      "status": "학습 중",
      "tags": [
        "실습",
        "빌드",
        "다음 단계"
      ],
      "body": "# 실행하고 한 가지씩 바꾸며 확인하기\n\n프로젝트 루트의 PowerShell에서 첫 실습만 빌드·실행한다.\n\n```powershell\npowershell -ExecutionPolicy Bypass -File .\\build.ps1 -Target HelloTriangle -Run\n```\n\n실행 중인 창을 닫고 Triangle.h의 숫자 하나만 바꾼다. y를 바꾸면 한 꼭짓점이 움직이고, RGB를 바꾸면 해당 꼭짓점과 내부의 보간 색상이 달라진다. 이 실습은 Clip 좌표에 w=1을 쓰므로 x/y의 -1~1이 화면 경계에 대응하고 z는 0~1이다. 미터나 픽셀 단위가 아니다.\n\n창 비율을 바꾸면 모양도 늘어난다. 비율을 보정하는 투영 행렬은 다음 학습 내용이다. 전체를 움직이는 다음 실습은 별도 실행 파일 MovingTriangle로 구현했다. 원본 정점은 유지하고 상수 버퍼의 이동량을 세 정점에 똑같이 더한다. 자세한 설명은 노트 19와 Samples/02_MovingTriangle/README.md에서 읽는다.\n\n## 현재까지의 읽기 순서\n\n```text\nTriangle.h\n → Triangle.hlsl\n → Main.cpp 아래쪽 wWinMain\n → Run의 초기화 3~6단계\n → 호출되는 보조 함수 A~E\n```\n\n## 7~9단계 연결 복습\n\n1. Windows 메시지를 처리하고 창 크기 변화를 반영한다.\n2. 7단계: 배경을 지우고 RTV, Viewport, Vertex Buffer, Input Layout, VS/PS를 연결한다.\n3. 8단계: Draw(3,0)으로 0번부터 정점 세 개의 그리기를 요청한다.\n4. 9단계: Present(1,0)으로 화면 갱신에 맞춘 표시를 요청한다.\n\nDraw의 반환이나 Flush가 GPU의 모든 작업 완료를 뜻하지는 않는다. 현재 HUD의 프레임 시간도 GPU timestamp가 아닌 CPU 측 프레임 간격이다. 자세한 동기화는 이후에 배운다.\n\n## 검증\n\n```powershell\npowershell -ExecutionPolicy Bypass -File .\\build.ps1 -Test\n```\n\n2026년 11월 19일 검증에서는 Debug의 Core, 엔진 WARP, HelloTriangle WARP, 이동 수학, MovingTriangle WARP 테스트 다섯 개가 통과했다. Release의 이동 수학과 MovingTriangle WARP 테스트도 통과했다. MovingTriangle은 하드웨어 GPU에서 Debug Layer를 켜고 60프레임 실행을 통과했으며, GPU 결과를 읽어 이동·원점 복귀를 확인했다. 기존 하드웨어 확인 장치는 GTX 1070이다.\n\n## 이해 확인\n\n- 객체 생성·연결·Draw 호출은 각각 어떤 역할인가?\n- 72바이트, stride 24, COLOR 오프셋 12, 속성 수 2, 정점 수 3을 구분할 수 있는가?\n- VS 위치의 w와 PS 색상의 알파는 같은 것인가?\n- 같은 정점으로 매 프레임 다시 그리면 왜 움직이지 않는가?\n- Input Layout의 POSITION/COLOR는 HLSL의 어디와 연결되는가?\n\n## 학습 노트를 갱신하는 흐름\n\ndocs/learning의 Markdown을 수정하고 Git에 커밋한 뒤, tools/sync-study-site.mjs로 사이트 체크아웃에 반영한다. 동기화는 기존 데이터베이스 노트를 수정하지 않는다. 사이트 소스의 테스트·빌드·배포를 마쳐야 새 내용이 게시된다. Sites 소스는 GitHub의 site-notes 브랜치에도 기록한다. 자세한 절차는 docs/SITE-SYNC.md에 적는다.\n",
      "updatedAt": "2026-11-22T17:27:28.000Z",
      "source": "repository",
      "order": 17,
      "documentPath": "docs/learning/17-practice-and-next.md",
      "codePaths": [
        "build.ps1",
        "Samples/01_HelloTriangle/README.md",
        "tests/CoreTests.cpp"
      ]
    },
    {
      "id": "git-step-7-9-and-shutdown",
      "title": "18 · 7~9단계: 연결·Draw·Present와 종료 확인",
      "category": "DirectX 11",
      "status": "학습 중",
      "tags": [
        "7단계",
        "Draw",
        "Present",
        "Debug Layer"
      ],
      "body": "# 7~9단계: 준비한 자원을 연결하고 화면에 표시하기\n\n3~6단계에서 버퍼와 셰이더 객체를 만들었다. 객체를 만든 것만으로는 그림이 나오지 않는다. 매 프레임 사용할 자원을 Context에 연결하고 Draw로 처리를 요청해야 한다. 이 노트는 Samples/01_HelloTriangle/Main.cpp의 7~9단계와 종료 확인 블록을 설명한다.\n\n## 7단계: 이번 프레임의 파이프라인 설정\n\n| 호출 | 역할 |\n| --- | --- |\n| ClearRenderTargetView | 지정한 렌더 타깃을 배경색으로 채운다 |\n| OMSetRenderTargets | 픽셀 결과를 기록할 RTV를 연결한다 |\n| RSSetViewports | 렌더링할 픽셀 영역과 깊이 범위를 정한다 |\n| RSSetState | 삼각형 채우기·앞뒷면 처리 등의 상태를 연결한다 |\n| IASetVertexBuffers | 읽을 정점 버퍼, stride, 시작 바이트 위치를 정한다 |\n| IASetInputLayout | 정점의 바이트를 위치·색상으로 해석할 규칙을 연결한다 |\n| IASetPrimitiveTopology | 정점을 어떤 도형으로 조립할지 정한다 |\n| VSSetShader / PSSetShader | 사용할 정점·픽셀 셰이더 객체를 연결한다 |\n\n이번 Vertex는 위치 float 3개와 색 float 3개로 24바이트다. stride=24는 다음 정점으로 갈 때 건너뛸 크기다. 버퍼 시작 offset=0은 처음부터 읽으라는 뜻이다. Input Layout의 COLOR offset=12는 각 정점 내부에서 색상이 시작되는 위치이므로 의미가 다르다.\n\nTRIANGLELIST는 정점 세 개씩을 독립된 삼각형으로 조립한다. RTV, 버퍼, 셰이더는 서로 다른 자원이다. 한 자원을 연결했다고 다른 설정도 자동으로 갖춰지는 것은 아니다. 이 실습은 읽는 흐름이 명확하도록 매 프레임 필요한 상태를 연결한다.\n\n## 8단계: Draw(3, 0)\n\n```cpp\ncontext->Draw(3, 0);\n```\n\n첫 인수는 정점 개수 3, 둘째 인수는 시작 정점 번호 0이다. 픽셀 개수나 바이트 수가 아니다. 연결된 정점 버퍼를 읽고 VS → 삼각형 조립·래스터화 → PS → 출력 대상으로 이어지는 처리를 요청한다. 이 실습은 정점 세 개만 쓰므로 Index Buffer 없이 Draw를 사용한다.\n\nGPU는 정점 색을 삼각형 내부 위치에 맞게 보간하고 픽셀 셰이더에 전달한다. CPU는 화면의 각 픽셀을 직접 반복하며 색칠하지 않는다. Draw에서 CPU 실행이 돌아왔다고 GPU의 모든 처리가 완료되었다는 뜻도 아니다.\n\n## 9단계: Present(1, 0)\n\n```cpp\nCheck(swapChain->Present(1, 0), \"Present\");\n```\n\nDraw는 그리기 요청이고 Present는 그린 결과의 표시 요청이다. 첫 인수 1은 화면 갱신에 맞춘 표시 간격을 요청하고, 둘째 인수 0은 추가 옵션이 없다는 뜻이다. GPU 진행 상황과 운영체제의 화면 합성도 실제 표시 시점에 영향을 준다. Flip 방식의 Present 후 출력 대상 연결이 해제될 수 있어 다음 프레임에 RTV를 다시 연결한다.\n\n## 종료 시 확인은 무엇을 검사할까?\n\nDebug Layer는 DX11 사용 중 잘못된 자원 연결, 잘못된 인수 같은 진단 메시지를 남긴다. infoQueue 블록은 저장된 메시지를 읽어 WARNING 이상을 출력하고 ERROR 또는 CORRUPTION이 있으면 실패로 처리한다. 모든 그래픽 오류나 메모리 누수를 자동으로 증명하는 기능은 아니다.\n\nGetMessage를 메시지마다 두 번 부르는 이유는 첫 호출로 필요한 바이트 크기를 얻고, 그만큼 공간을 확보한 뒤 두 번째 호출로 실제 내용을 받기 때문이다. 뒤의 ClearState는 Context의 연결 상태를 비우고 참조를 해제한다. Flush는 남은 명령 제출을 요청하며 GPU 완료까지 기다리는 함수는 아니다. 지역 ComPtr들은 범위를 벗어날 때 각 COM 참조를 해제한다.\n\n## DX11과 내가 맡는 역할\n\nDX11 런타임과 드라이버는 자원 생성·연결, 명령 처리, GPU 접근을 위한 기반을 제공한다. 개발자는 정점 데이터, 변환·조명 계산, 셰이더, 사용할 자원과 처리 순서를 정한다. 삼각형을 출력할 때는 API 순서가 핵심처럼 보이지만, 엔진을 확장하면 무엇을 어떻게 그릴지와 성능을 어떻게 확인할지가 계속 개발자의 몫이다.\n\n## 이해 확인\n\n- 정점 버퍼를 생성한 뒤 다시 연결하는 이유는 무엇인가?\n- Draw(3,0)의 3과 stride 24는 각각 어떤 단위인가?\n- Draw, Present, Flush가 각각 무엇을 요청하는가?\n- Debug Layer에 오류가 없으면 화면 내용도 항상 올바른가?\n",
      "updatedAt": "2026-11-22T17:27:28.000Z",
      "source": "repository",
      "order": 18,
      "documentPath": "docs/learning/18-step-7-9-and-shutdown.md",
      "codePaths": [
        "Samples/01_HelloTriangle/Main.cpp"
      ]
    },
    {
      "id": "git-moving-triangle",
      "title": "19 · 실습 02: 키보드 이동과 상수 버퍼",
      "category": "DirectX 11",
      "status": "학습 중",
      "tags": [
        "실습 02",
        "키보드 입력",
        "Constant Buffer",
        "delta time"
      ],
      "body": "# 실습 02: 키보드로 삼각형 움직이기\n\n실습 01은 고정된 정점과 색상으로 매 프레임 같은 삼각형을 그린다. 실습 02는 원본 정점 버퍼를 그대로 두고 **이동량만 CPU에서 바꿔 GPU로 전달**한다. 학습 범위를 작게 유지하기 위해 행렬·카메라·조명은 아직 추가하지 않았다. 두 실습은 별도 실행 파일이다.\n\n## 실행과 조작\n\n프로젝트 루트의 PowerShell에서 실행한다.\n\n```powershell\npowershell -ExecutionPolicy Bypass -File .\\build.ps1 -Target MovingTriangle -Run\n```\n\n빌드된 프로그램은 build/Debug/MovingTriangle.exe다. WASD 또는 방향키를 누르고 있으면 움직이며 R은 원점 복귀, Esc는 종료다. 삼각형 전체가 보이도록 이동량은 x/y 각각 -0.3~+0.3으로 제한했다. 원래 꼭짓점 범위는 +/-0.65다. 창의 다른 영역을 눌렀다가 돌아올 때는 키를 다시 눌러 이동한다.\n\n## 가장 먼저 볼 흐름\n\n```text\nWindowProc: 키가 눌렸는지 기록\n  → CPU: 이동 방향 × 초당 속도 × 지난 시간\n  → UpdateSubresource: 이동량을 GPU 상수 버퍼에 복사\n  → VSSetConstantBuffers: Vertex Shader 슬롯 b0에 연결\n  → Vertex Shader: 원래 위치 + 이동량\n  → 기존과 같은 Draw / Present\n```\n\n## 1. 무엇을 저장하나: Movement.h\n\n```cpp\nstruct alignas(16) MovementConstants {\n    float moveX = 0.0f;\n    float moveY = 0.0f;\n    float paddingX = 0.0f;\n    float paddingY = 0.0f;\n};\n```\n\nmoveX/moveY는 픽셀 좌표가 아니라 원래 위치에 더할 좌표 변화량이다. 이번 셰이더는 Clip 위치의 w=1을 유지하므로 x/y의 변화가 NDC에서도 같은 크기로 적용된다. 세 정점 모두 같은 이동량을 사용해 모양은 유지된다.\n\nDX11 상수 버퍼의 크기는 16바이트 배수여야 하므로 float 네 개로 맞췄다. padding은 빈 공간을 맞추는 용도다. static_assert로 전체 16바이트인지 확인한다. HLSL의 float2 translation과 float2 padding이 CPU 구조체와 같은 바이트 배치를 사용해야 한다. 변수 이름만 같게 만든다고 자동으로 연결되는 것은 아니다.\n\n## 2. 키 입력과 시간: Main.cpp [추가 C, E]\n\nWM_KEYDOWN이면 heldKeys의 해당 항목을 true로, WM_KEYUP이면 false로 바꾼다. 매 프레임 이 상태를 읽는다. 키 반복 메시지가 몇 번 왔는지로 이동하면 운영체제의 키 반복 설정에 속도가 영향을 받기 때문이다. 포커스를 잃으면 상태를 비워, 키를 뗀 메시지를 놓쳐 계속 움직이는 현상을 막는다.\n\nUpdateMovement는 DX11 호출 없이 CPU에서 이동량만 계산한다.\n\n```text\n거리 = 초당 속도 × deltaSeconds\n```\n\n프레임마다 고정 거리를 더하면 프레임 수가 많은 컴퓨터에서 더 빨라진다. 이번에는 이전 프레임부터 지난 시간을 초로 구한다. 긴 중단 후 갑자기 이동하지 않도록 일반 실행의 시간 간격은 최대 0.05초로 제한한다. 대각선 방향 (1,1)의 길이를 1로 맞춰 대각선만 빨라지지 않게 하고, 반대 키는 서로 상쇄한다.\n\n## 3. 생성·갱신·연결은 각각 다른 일: Main.cpp [추가 D~F]\n\n| 시점 | 호출 | 목적 |\n| --- | --- | --- |\n| 초기화 한 번 | CreateBuffer | 상수 버퍼 공간을 만든다 |\n| 매 프레임 | UpdateSubresource | CPU의 현재 이동량을 그 버퍼에 복사한다 |\n| Draw 전 | VSSetConstantBuffers | 셰이더가 읽을 버퍼를 슬롯 0에 연결한다 |\n\n정점 버퍼는 IMMUTABLE로 만들지만 상수 버퍼는 DEFAULT로 만들어 갱신한다. 여기의 constant는 프로그램 실행 내내 절대 안 바뀐다는 뜻이 아니다. CPU는 Draw 사이에 값을 바꿀 수 있고, 이 Draw에서 처리하는 세 정점은 같은 상수 값을 읽는다.\n\nVSSetConstantBuffers의 슬롯 0은 HLSL register(b0)에 대응한다. IASetVertexBuffers의 슬롯 0과는 별개다. 이동량은 VS에서만 사용하므로 이번에는 PS에 연결할 필요가 없다.\n\n## 4. 실제 위치 변경: Triangle.hlsl [추가 G]\n\n```hlsl\ncbuffer MovementConstants : register(b0)\n{\n    float2 translation;\n    float2 padding;\n};\n\n// VSMain 내부\nfloat3 movedPosition = input.position;\nmovedPosition.x += translation.x;\nmovedPosition.y += translation.y;\noutput.position = float4(movedPosition, 1.0);\n```\n\nVertex Shader가 출력 위치를 바꾸므로 화면의 삼각형이 이동한다. 원본 Vertex Buffer의 위치·색상을 다시 작성하지 않는다. Pixel Shader의 색상 처리와 기존 Draw(3,0), Present 흐름은 그대로 사용한다.\n\n## 읽는 순서\n\nMovement.h의 데이터 → Triangle.hlsl의 덧셈 → UpdateMovement 계산 → Main.cpp의 [추가 C~F] 순으로 읽는다. 자세한 단계별 설명은 Samples/02_MovingTriangle/README.md에 있다. SmokeCheck.*는 테스트 전용이므로 처음에는 건너뛰어도 된다.\n\n## 무엇을 검증했나?\n\n```powershell\npowershell -ExecutionPolicy Bypass -File .\\build.ps1 -Target MovingTriangle -Test\n```\n\n- CPU 테스트: 시간 기준 이동, 대각선 속도, 반대 입력, 범위 제한, 원점 복귀.\n- WARP 테스트: 60프레임 동안 입력·상수 버퍼·셰이더를 연결한 실제 렌더링.\n- 화면 확인: 시작, 오른쪽 이동, 위 이동, 원점 복귀 프레임을 읽어 삼각형 경계 위치를 비교.\n- Debug 전체 테스트 5개, Release의 실습 테스트 2개, 실제 GPU Debug 실행을 통과.\n\n검증 모드는 일정한 시간을 사용하고 WindowProc에 키 메시지를 보내 재현한다. frame-0.bmp, frame-30.bmp, frame-45.bmp, frame-59.bmp가 build/Debug/lesson02에 저장된다. 일반 실행에서는 테스트용 화면 읽기나 파일 저장을 수행하지 않는다.\n\n## 직접 바꾸며 확인하기\n\nMovementSpeed를 작게 바꾸고 다시 빌드하면 더 천천히 움직인다. 셰이더의 x 덧셈만 뺄셈으로 바꾸면 좌우 이동이 뒤집힌다. 확인 후 되돌린다. 이 변경은 화면 이동 검증의 예상 방향과 달라지므로 테스트 실패가 정상이다.\n\n회전·확대와 변환 행렬을 추가한 실습 03은 Samples/03_TransformTriangle에 구현했고 노트 20에 정리했다. 그다음 3D 큐브·깊이 버퍼·카메라로 확장한다. 이번에는 상수 버퍼의 역할과 CPU 계산이 GPU 출력으로 이어지는 과정을 먼저 이해한다.\n",
      "updatedAt": "2026-11-22T17:27:28.000Z",
      "source": "repository",
      "order": 19,
      "documentPath": "docs/learning/19-moving-triangle.md",
      "codePaths": [
        "Samples/02_MovingTriangle/README.md",
        "Samples/02_MovingTriangle/Movement.h",
        "Samples/02_MovingTriangle/Triangle.hlsl",
        "Samples/02_MovingTriangle/Main.cpp",
        "Samples/02_MovingTriangle/SmokeCheck.cpp",
        "tests/MovementTests.cpp"
      ]
    },
    {
      "id": "git-transform-triangle",
      "title": "20 · 실습 03: 변환 행렬과 이동·회전·확대",
      "category": "DirectX 11",
      "status": "학습 중",
      "tags": [
        "실습 03",
        "행렬",
        "DirectXMath",
        "동차 좌표",
        "row_major"
      ],
      "body": "# 실습 03: 변환 행렬로 삼각형 이동·회전·확대하기\n\n이번 실습은 이전의 키보드 이동에 **회전·확대와 4×4 변환 행렬**을 추가한다. 원본 Vertex Buffer는 그대로 두고, CPU에서 계산한 행렬 하나를 상수 버퍼로 전달한다. 카메라나 조명으로 바로 넘어가지 않고 좌표 변환을 먼저 이해한다.\n\n## 실행과 조작\n\n```powershell\npowershell -ExecutionPolicy Bypass -File .\\build.ps1 -Target TransformTriangle -Run\n```\n\n실행 파일은 build/Debug/TransformTriangle.exe다. 기존 HelloTriangle과 MovingTriangle도 각각 남아 있으므로 비교할 수 있다.\n\n| 입력 | 동작 |\n| --- | --- |\n| WASD / 방향키 | 이동 |\n| Q / E | 화면에서 반시계 / 시계 방향 회전 |\n| Z / X | 축소 / 확대 |\n| R | 위치·회전·크기를 모두 초기화 |\n| Esc | 종료 |\n\nR → D로 이동 → Q로 회전 순서로 눌러 본다. 옮겨진 자리에서 회전해야 한다. 회전 중심은 원본의 Local 원점 (0,0)이며, 삼각형의 무게중심 (0,-0.65/3)과는 다르다. 이동·회전·확대를 조합하거나 창을 세로로 좁히면 일부가 화면 밖으로 나갈 수 있다. 이번에는 도형을 항상 화면 안에 가두는 기능은 넣지 않았다.\n\n## 전체 데이터 흐름\n\n```text\nWindowProc가 누른 키를 기록\n  → UpdateTransform이 위치·각도·크기를 갱신\n  → BuildTransformConstants가 S × R × T × Screen 계산\n  → XMStoreFloat4x4로 float 16개 저장\n  → UpdateSubresource로 64바이트를 GPU에 복사\n  → VSSetConstantBuffers로 b0에 연결\n  → VS의 mul(위치, 행렬)\n  → 기존 Draw / Present\n```\n\n## 1. CPU에서 편집하는 값과 GPU 전송 데이터\n\nTransform.h의 TransformState는 moveX, moveY, angleRadians, scale을 가진다. 이 값들은 사람이 이해하고 편집하기 쉽다. 각도 단위는 라디안이며 pi=180도, pi/2=90도다. 크기 1은 원래 크기, 0.5는 절반이다.\n\nGPU에는 이 네 숫자를 그대로 보내지 않고 최종 행렬을 보낸다. XMMATRIX는 DirectXMath의 계산용 타입이고 XMFLOAT4X4는 계산 결과를 float 16개로 저장하는 타입이다. TransformConstants는 64바이트이며, DX11 상수 버퍼 크기의 16바이트 배수 조건을 만족한다. 이번에는 따로 padding을 추가할 필요가 없다.\n\nDirectXMath는 Windows SDK에 들어 있는 CPU 수학 라이브러리다. CPU가 변환 행렬을 만들고, Vertex Shader가 그 행렬을 각 정점에 적용한다. TransformState를 바꾸는 것과 GPU 버퍼를 갱신하는 것은 별개이므로 UpdateSubresource 전송이 필요하다.\n\n## 2. 확대·회전·이동 행렬\n\n```cpp\nconst XMMATRIX scale = XMMatrixScaling(s, s, 1.0f);\nconst XMMATRIX rotation = XMMatrixRotationZ(angleRadians);\nconst XMMATRIX translation = XMMatrixTranslation(moveX, moveY, 0.0f);\nconst XMMATRIX world = scale * rotation * translation;\n```\n\n이번에는 Z축을 중심으로 회전해 화면의 x/y가 변한다. z=0.5는 유지한다. 카메라·원근 투영·깊이 버퍼는 아직 없으며, Clip 위치의 w도 1로 유지된다.\n\n## 3. 곱셈 순서는 왜 중요한가?\n\n이번 규약은 행 벡터를 왼쪽에 두는 p × M이다. 따라서 p × S × R × T는 확대 → 회전 → 이동 순서로 적용된다. 여러 행렬을 먼저 하나로 합쳐도 같은 결과다.\n\n점 (1,0)을 절반으로 줄이고, 90도 반시계로 돌리고, (0.2,0.1)만큼 옮기면:\n\n```text\n(1,0) → (0.5,0) → (0,0.5) → (0.2,0.6)\n```\n\n이동 후 회전하면 이동 거리까지 원점 주위로 돌아 물체가 공전하는 것처럼 보일 수 있다. 일반적으로 행렬 곱의 순서를 바꾸면 결과도 달라진다. 이번처럼 균등 확대와 Z회전만 있는 경우 두 연산은 순서를 바꿔도 같지만, 이동과 회전은 그렇지 않다.\n\n## 4. 왜 위치를 (x,y,z,1)로 만들까?\n\n행 벡터 규약의 이동 행렬은 다음과 같다.\n\n```text\n1   0   0   0\n0   1   0   0\n0   0   1   0\ntx  ty  tz  1\n```\n\n(x,y,z,1)을 곱하면 (x+tx,y+ty,z+tz,1)이 된다. 마지막 1 덕분에 이동을 덧셈이 아닌 행렬 곱 안에서 함께 표현할 수 있다. 이런 표현을 동차 좌표라고 부른다. 방향을 나타내는 (x,y,z,0)에는 이동이 적용되지 않는다. w는 색상의 알파와는 다른 값이다.\n\n## 5. 창 비율 보정\n\n960×720 창에서 NDC의 x 한 단위와 y 한 단위는 픽셀 길이가 다르다. x를 aspect=가로/세로로 나누는 Screen 행렬을 마지막에 곱해 회전하는 모양이 찌그러지지 않게 한다.\n\n```cpp\nconst XMMATRIX screen = XMMatrixScaling(1.0f / aspectRatio, 1.0f, 1.0f);\nXMStoreFloat4x4(&constants.localToClip, world * screen);\n```\n\nLocal → 확대·회전·이동 → World → Screen 보정 → Clip 순서다. 이동량에도 보정이 적용되므로 이제 CPU의 moveX가 그대로 NDC 이동량을 뜻하지는 않는다. 미터나 픽셀 단위도 아니다. 실제 카메라의 View/Projection 행렬은 이후 학습 내용이다.\n\n## 6. CPU와 HLSL의 규약 맞추기\n\n```hlsl\ncbuffer TransformConstants : register(b0)\n{\n    row_major float4x4 localToClip;\n};\n\n// VSMain 내부\noutput.position = mul(float4(input.position, 1.0), localToClip);\n```\n\nDirectXMath의 행렬을 전치하지 않고 저장하고, HLSL에 row_major를 명시한다. row_major는 행 단위 메모리 저장·해석 방식이고, mul(위치,행렬)은 위치를 행 벡터로 취급하는 계산 규칙이다. 둘은 같은 개념이 아니므로 별도로 맞춰야 한다. 다른 예제의 XMMatrixTranspose만 추가하면 규약이 섞일 수 있다. Microsoft의 [DirectXMath 규약](https://learn.microsoft.com/en-us/windows/win32/dxmath/pg-xnamath-getting-started), [mul 설명](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dx-graphics-hlsl-mul), [row_major 선언](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dx-graphics-hlsl-variable-syntax)도 참고한다.\n\n## 주석을 따라 읽기\n\n- Triangle.h: 이전과 같은 정점을 이번에는 Local 좌표로 사용.\n- Transform.h [행렬 A]: CPU 편집용 상태와 64바이트 전송 구조체.\n- Transform.h [행렬 B]: 시간 기준 이동·회전·크기 변경.\n- Transform.h [행렬 C]: S × R × T × Screen 계산과 저장.\n- Main.cpp [행렬 D~E]: 버퍼 생성, 키 입력, 계산, 전송.\n- Triangle.hlsl [행렬 F]: 행렬 읽기와 정점별 적용.\n\nSmokeCheck.*는 자동 검증 전용이므로 처음에는 건너뛴다. 자세한 실습 안내는 Samples/03_TransformTriangle/README.md에 있다.\n\n## 검증 결과와 직접 해볼 실험\n\n2026년 11월 23일 Debug 전체 테스트 7개, Release의 실습 테스트 2개, 하드웨어 GPU의 Debug Layer 120프레임 실행이 통과했다. CPU 테스트는 알려진 점의 변환 결과와 w=0/1 차이, 메모리 배치, 프레임 수와 무관한 제어·범위·리셋을 확인한다. WARP/GPU 화면 검증은 이동·45도 회전·축소·창 크기 변경·리셋 후의 외곽과 내부 색상 위치를 독립적인 수식으로 비교한다.\n\n```powershell\npowershell -ExecutionPolicy Bypass -File .\\build.ps1 -Target TransformTriangle -Test\n```\n\n검증 이미지는 build/Debug/lesson03의 frame-0, 30, 60, 90, 105, 119.bmp다. 일반 실행에서는 이미지 읽기나 저장을 하지 않는다.\n\n직접 world의 순서를 scale × translation × rotation으로 바꿔 이동 후 회전을 비교한다. 또는 screen 대신 XMMatrixIdentity()를 써서 창 비율의 영향을 본다. 한 번에 하나만 바꾸고 확인 후 되돌린다. 자동 검증은 원래 동작을 예상하므로 실험 중 테스트가 실패할 수 있다.\n\n다음 학습은 3D 큐브와 깊이 버퍼다. 이번에는 행렬이 왜 필요한지, 정점에 어디서 적용되는지부터 이해한다.\n",
      "updatedAt": "2026-11-22T17:27:28.000Z",
      "source": "repository",
      "order": 20,
      "documentPath": "docs/learning/20-transform-triangle.md",
      "codePaths": [
        "Samples/03_TransformTriangle/README.md",
        "Samples/03_TransformTriangle/Transform.h",
        "Samples/03_TransformTriangle/Triangle.hlsl",
        "Samples/03_TransformTriangle/Main.cpp",
        "Samples/03_TransformTriangle/SmokeCheck.cpp",
        "tests/TransformTests.cpp"
      ]
    }
  ]
};

// Generated from committed docs/learning by tools/sync-study-site.mjs.
export const repositorySnapshot = {
  "version": 1,
  "title": "RenderLab · DX11 단계별 실습 기록",
  "sessionDate": "2026-12-01",
  "repositoryUrl": "https://github.com/YooGillJong/-",
  "branch": "main",
  "commit": "c32555f4005b398a7d56f9ac768d80a00f2d7b74",
  "syncedAt": "2026-11-30T23:56:44.000Z",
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
      "body": "# 첫 삼각형부터 다시 배우는 RenderLab\n\n이 기록은 2026년 12월 1일까지의 질문·코드 설명과 사용자가 첨부한 보충 학습 자료를 주제별로 정리한 것이다. 완성된 기능 목록과 학습한 범위를 구분한다. 글을 읽었다는 사실을 이해 완료로 표시하지 않으며, 모든 세션 노트의 시작 상태는 **학습 중**이다.\n\n## 현재 위치\n\nDX11 실습 01~15를 실행 가능한 코드와 설명으로 준비했다. 01~05는 삼각형·이동·행렬·카메라·텍스처, 06~15는 조명·자유 카메라·파일 로딩·Scene·자원 캐시·Render Target·그림자·후처리·컬링/인스턴싱·CPU/GPU 측정이다. 각 실습을 순서대로 읽고 직접 옵션을 바꾸며 이해한다. 구현 완료와 학습 이해 완료는 구분한다. 전체 실행·검증·지원 범위는 노트 36에 정리했다.\n\n## 이번에 익힌 큰 흐름\n\n```text\nCPU의 정점 배열\n  → Vertex Buffer 생성\n  → HLSL을 바이트코드로 컴파일\n  → DX11 셰이더 객체 생성\n  → Input Layout으로 정점 바이트의 의미 설명\n  → 버퍼·셰이더·출력 대상 연결\n  → Draw로 그리기 요청\n  → Back Buffer에 픽셀 기록\n  → Present로 화면 표시 요청\n```\n\n## 읽는 순서\n\n1. 정점·삼각형·Mesh와 초기값\n2. namespace, 스마트 포인터, 예외와 참조\n3. Windows 자료형, 시작점과 창 메시지\n4. 경로·문자열, 셰이더 컴파일러, 람다\n5. Back Buffer와 RTV\n6. 실제 렌더링 3~9단계와 종료 확인\n7. 엔진 구조와 실행·검증\n8. 실습 02: 키 입력 → CPU 이동량 → 상수 버퍼 → Vertex Shader\n9. 실습 03: Local 좌표 → S × R × T → 화면 비율 보정 → Clip 좌표\n10. 보충 노트 21: 정점이 픽셀 후보가 되는 래스터화와 색상 보간\n11. 참조 노트 22: DX11 함수 이름·변수·인자·반환값 사전\n12. 실습 04: Index Buffer → World × View × Projection → 깊이 검사와 그리기 순서 실험\n13. 실습 05: UV → Texture2D → SRV·Sampler → PS의 Sample\n14. 노트 25: 다른 채팅에 Markdown 원문을 전달하는 방법\n15. 실습 06~15: 노트 26~35를 번호 순서대로 학습\n16. 노트 36: 전체 과정 실행·검증·구현 한계와 후속 과정\n17. 보충 노트 37~38: Edge Function → 무게중심 좌표 → 원근 보정 → 텍스처 UV\n\n노트 37~38은 2026년 12월 1일 첨부한 추가 학습 내용을 정리했다. 관련 수학을 다시 공부할 때는 노트 21 → 37 → 38 → 24 순서로 읽는다. 노트 번호는 추가 순서이며 실습 진행 번호와는 다르다.\n\n## 가장 중요한 구분\n\n| 구분 | 서로 다른 역할 |\n| --- | --- |\n| 데이터와 코드 | Vertex Buffer는 정점 데이터, 셰이더는 처리 방법 |\n| 생성과 사용 | Device는 객체 생성, Context는 연결과 그리기 요청 |\n| 컴파일과 객체 생성 | HLSL → 바이트코드 → DX11 셰이더 객체 |\n| 함수 정의와 호출 | 함수가 파일 위에 있다고 먼저 실행되지 않음 |\n| 참조와 복사 | 같은 객체를 다른 이름으로 사용 / 별도 객체에 값을 복제 |\n| 실행과 표시 | Draw는 그리기 요청, Present는 표시 요청 |\n\n## Git과 사이트\n\n학습 노트의 원본은 엔진 저장소의 **docs/learning/** Markdown 파일이다. 사이트는 마지막으로 반영한 커밋의 읽기용 학습 노트를 보여주며, 원본 Markdown과 관련 코드로 이동할 수 있다. 사이트에서 개인 메모로 복사하면 기존 데이터베이스에 편집 가능한 별도 노트를 저장할 수 있다.\n\nGit에 push만 하면 자동 배포되는 구성은 아니다. 동기화 스크립트가 커밋된 노트를 사이트 소스로 옮기고, Sites 배포 과정으로 게시한다. 사이트 소스는 같은 GitHub 저장소의 **site-notes** 브랜치에도 보관한다. 기존 개인 노트와 사이트의 비공개 범위는 유지한다.\n",
      "updatedAt": "2026-11-30T23:56:44.000Z",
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
      "updatedAt": "2026-11-30T23:56:44.000Z",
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
      "updatedAt": "2026-11-30T23:56:44.000Z",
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
      "updatedAt": "2026-11-30T23:56:44.000Z",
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
      "updatedAt": "2026-11-30T23:56:44.000Z",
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
      "updatedAt": "2026-11-30T23:56:44.000Z",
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
      "updatedAt": "2026-11-30T23:56:44.000Z",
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
      "updatedAt": "2026-11-30T23:56:44.000Z",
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
      "updatedAt": "2026-11-30T23:56:44.000Z",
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
      "updatedAt": "2026-11-30T23:56:44.000Z",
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
      "updatedAt": "2026-11-30T23:56:44.000Z",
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
      "updatedAt": "2026-11-30T23:56:44.000Z",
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
      "updatedAt": "2026-11-30T23:56:44.000Z",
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
      "updatedAt": "2026-11-30T23:56:44.000Z",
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
      "updatedAt": "2026-11-30T23:56:44.000Z",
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
      "body": "# 6단계: 정점 바이트와 HLSL 입력의 연결\n\nVertex Buffer는 C++ 구조체 이름과 주석을 이해하지 않는다. Input Layout은 버퍼에서 바이트를 어떤 형식으로 읽어 셰이더 입력에 연결할지 설명한다.\n\n```text\n정점 하나:    x    y    z    r    g    b\n바이트 위치:  0    4    8   12   16   20\n             └─ POSITION ─┘└─ COLOR ───┘\n전체 크기: 24바이트\n```\n\n```cpp\nconst D3D11_INPUT_ELEMENT_DESC elements[]{\n    {\"POSITION\", 0, DXGI_FORMAT_R32G32B32_FLOAT,\n     0, offsetof(Vertex, x), D3D11_INPUT_PER_VERTEX_DATA, 0},\n    {\"COLOR\", 0, DXGI_FORMAT_R32G32B32_FLOAT,\n     0, offsetof(Vertex, r), D3D11_INPUT_PER_VERTEX_DATA, 0}\n};\n```\n\n## 한 줄에 적힌 값의 의미\n\n| 항목 | 현재 실습에서의 의미 |\n| --- | --- |\n| 시맨틱 이름 | POSITION 또는 COLOR |\n| 시맨틱 번호 0 | 같은 이름의 속성을 구분하는 번호 |\n| R32G32B32_FLOAT | 32비트 float 세 개로 읽음 |\n| 입력 슬롯 0 | 0번 정점 버퍼 입력에서 읽음 |\n| offsetof | 정점 내부에서 속성이 시작하는 바이트 위치 |\n| PER_VERTEX_DATA | 정점마다 읽는 데이터 |\n| 마지막 0 | 정점별 데이터이므로 인스턴스 간격은 0 |\n\n## HLSL과의 대응\n\n```hlsl\nstruct VertexInput {\n    float3 position : POSITION;\n    float3 color : COLOR;\n};\n```\n\n콜론 뒤 시맨틱이 Input Layout과 연결된다. C++ 멤버 이름 x/r과 HLSL 변수 이름 position/color가 같을 필요는 없다. R32G32B32라는 형식 이름도 색상 전용이 아니라 float 세 개의 형식이므로 위치에 사용할 수 있다.\n\noffsetof(Vertex,x)는 현재 0, offsetof(Vertex,r)는 12다. 숫자를 하드코딩하지 않고 C++ 메모리 배치에서 계산한다.\n\n## 객체 생성\n\nCreateInputLayout에 설명 배열, 원소 수 2, VS 바이트코드 주소·크기, 결과 주소를 전달한다. **2는 정점 수가 아니라 속성 설명 수**다. 컴파일된 VS에는 입력 서명이 있어 이 규칙과 대조할 수 있다.\n\n## 추가 래스터화 설정\n\n```cpp\nD3D11_RASTERIZER_DESC raster{};\nraster.FillMode = D3D11_FILL_SOLID;\nraster.CullMode = D3D11_CULL_NONE;\nraster.DepthClipEnable = TRUE;\n```\n\nSOLID는 내부 채우기, CULL_NONE은 앞·뒷면 방향에 따른 제거 생략, DepthClipEnable은 깊이 방향의 클리핑이다. 물체 간 가림을 비교하는 Depth Test와는 다르다. 이 실습에는 Depth Buffer가 없다.\n\n6단계에서는 두 종류의 상태 객체를 생성한다. 7단계에서 Context에 연결해야 그리기에 사용된다.\n\n래스터화 자체의 의미와 색상 보간은 보충 노트 21, 각 함수 인자와 이름 풀이는 참조 노트 22에서 이어서 읽는다.\n\n참고: [입력 요소](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/ns-d3d11-d3d11_input_element_desc), [Input Layout 생성](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/nf-d3d11-id3d11device-createinputlayout), [래스터화 설정](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/ns-d3d11-d3d11_rasterizer_desc).\n",
      "updatedAt": "2026-11-30T23:56:44.000Z",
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
      "updatedAt": "2026-11-30T23:56:44.000Z",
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
      "updatedAt": "2026-11-30T23:56:44.000Z",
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
      "updatedAt": "2026-11-30T23:56:44.000Z",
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
      "updatedAt": "2026-11-30T23:56:44.000Z",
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
      "body": "# 실습 03: 변환 행렬로 삼각형 이동·회전·확대하기\n\n이번 실습은 이전의 키보드 이동에 **회전·확대와 4×4 변환 행렬**을 추가한다. 원본 Vertex Buffer는 그대로 두고, CPU에서 계산한 행렬 하나를 상수 버퍼로 전달한다. 카메라나 조명으로 바로 넘어가지 않고 좌표 변환을 먼저 이해한다.\n\n## 실행과 조작\n\n```powershell\npowershell -ExecutionPolicy Bypass -File .\\build.ps1 -Target TransformTriangle -Run\n```\n\n실행 파일은 build/Debug/TransformTriangle.exe다. 기존 HelloTriangle과 MovingTriangle도 각각 남아 있으므로 비교할 수 있다.\n\n| 입력 | 동작 |\n| --- | --- |\n| WASD / 방향키 | 이동 |\n| Q / E | 화면에서 반시계 / 시계 방향 회전 |\n| Z / X | 축소 / 확대 |\n| R | 위치·회전·크기를 모두 초기화 |\n| Esc | 종료 |\n\nR → D로 이동 → Q로 회전 순서로 눌러 본다. 옮겨진 자리에서 회전해야 한다. 회전 중심은 원본의 Local 원점 (0,0)이며, 삼각형의 무게중심 (0,-0.65/3)과는 다르다. 이동·회전·확대를 조합하거나 창을 세로로 좁히면 일부가 화면 밖으로 나갈 수 있다. 이번에는 도형을 항상 화면 안에 가두는 기능은 넣지 않았다.\n\n## 전체 데이터 흐름\n\n```text\nWindowProc가 누른 키를 기록\n  → UpdateTransform이 위치·각도·크기를 갱신\n  → BuildTransformConstants가 S × R × T × Screen 계산\n  → XMStoreFloat4x4로 float 16개 저장\n  → UpdateSubresource로 64바이트를 GPU에 복사\n  → VSSetConstantBuffers로 b0에 연결\n  → VS의 mul(위치, 행렬)\n  → 기존 Draw / Present\n```\n\n## 1. CPU에서 편집하는 값과 GPU 전송 데이터\n\nTransform.h의 TransformState는 moveX, moveY, angleRadians, scale을 가진다. 이 값들은 사람이 이해하고 편집하기 쉽다. 각도 단위는 라디안이며 pi=180도, pi/2=90도다. 크기 1은 원래 크기, 0.5는 절반이다.\n\nGPU에는 이 네 숫자를 그대로 보내지 않고 최종 행렬을 보낸다. XMMATRIX는 DirectXMath의 계산용 타입이고 XMFLOAT4X4는 계산 결과를 float 16개로 저장하는 타입이다. TransformConstants는 64바이트이며, DX11 상수 버퍼 크기의 16바이트 배수 조건을 만족한다. 이번에는 따로 padding을 추가할 필요가 없다.\n\nDirectXMath는 Windows SDK에 들어 있는 CPU 수학 라이브러리다. CPU가 변환 행렬을 만들고, Vertex Shader가 그 행렬을 각 정점에 적용한다. TransformState를 바꾸는 것과 GPU 버퍼를 갱신하는 것은 별개이므로 UpdateSubresource 전송이 필요하다.\n\n## 2. 확대·회전·이동 행렬\n\n```cpp\nconst XMMATRIX scale = XMMatrixScaling(s, s, 1.0f);\nconst XMMATRIX rotation = XMMatrixRotationZ(angleRadians);\nconst XMMATRIX translation = XMMatrixTranslation(moveX, moveY, 0.0f);\nconst XMMATRIX world = scale * rotation * translation;\n```\n\n이번에는 Z축을 중심으로 회전해 화면의 x/y가 변한다. z=0.5는 유지한다. 카메라·원근 투영·깊이 버퍼는 아직 없으며, Clip 위치의 w도 1로 유지된다.\n\n## 3. 곱셈 순서는 왜 중요한가?\n\n이번 규약은 행 벡터를 왼쪽에 두는 p × M이다. 따라서 p × S × R × T는 확대 → 회전 → 이동 순서로 적용된다. 여러 행렬을 먼저 하나로 합쳐도 같은 결과다.\n\n점 (1,0)을 절반으로 줄이고, 90도 반시계로 돌리고, (0.2,0.1)만큼 옮기면:\n\n```text\n(1,0) → (0.5,0) → (0,0.5) → (0.2,0.6)\n```\n\n이동 후 회전하면 이동 거리까지 원점 주위로 돌아 물체가 공전하는 것처럼 보일 수 있다. 일반적으로 행렬 곱의 순서를 바꾸면 결과도 달라진다. 이번처럼 균등 확대와 Z회전만 있는 경우 두 연산은 순서를 바꿔도 같지만, 이동과 회전은 그렇지 않다.\n\n## 4. 왜 위치를 (x,y,z,1)로 만들까?\n\n행 벡터 규약의 이동 행렬은 다음과 같다.\n\n```text\n1   0   0   0\n0   1   0   0\n0   0   1   0\ntx  ty  tz  1\n```\n\n(x,y,z,1)을 곱하면 (x+tx,y+ty,z+tz,1)이 된다. 마지막 1 덕분에 이동을 덧셈이 아닌 행렬 곱 안에서 함께 표현할 수 있다. 이런 표현을 동차 좌표라고 부른다. 방향을 나타내는 (x,y,z,0)에는 이동이 적용되지 않는다. w는 색상의 알파와는 다른 값이다.\n\n## 5. 창 비율 보정\n\n960×720 창에서 NDC의 x 한 단위와 y 한 단위는 픽셀 길이가 다르다. x를 aspect=가로/세로로 나누는 Screen 행렬을 마지막에 곱해 회전하는 모양이 찌그러지지 않게 한다.\n\n```cpp\nconst XMMATRIX screen = XMMatrixScaling(1.0f / aspectRatio, 1.0f, 1.0f);\nXMStoreFloat4x4(&constants.localToClip, world * screen);\n```\n\nLocal → 확대·회전·이동 → World → Screen 보정 → Clip 순서다. 이동량에도 보정이 적용되므로 이제 CPU의 moveX가 그대로 NDC 이동량을 뜻하지는 않는다. 미터나 픽셀 단위도 아니다. 실제 카메라의 View/Projection 행렬은 이후 학습 내용이다.\n\n## 6. CPU와 HLSL의 규약 맞추기\n\n```hlsl\ncbuffer TransformConstants : register(b0)\n{\n    row_major float4x4 localToClip;\n};\n\n// VSMain 내부\noutput.position = mul(float4(input.position, 1.0), localToClip);\n```\n\nDirectXMath의 행렬을 전치하지 않고 저장하고, HLSL에 row_major를 명시한다. row_major는 행 단위 메모리 저장·해석 방식이고, mul(위치,행렬)은 위치를 행 벡터로 취급하는 계산 규칙이다. 둘은 같은 개념이 아니므로 별도로 맞춰야 한다. 다른 예제의 XMMatrixTranspose만 추가하면 규약이 섞일 수 있다. Microsoft의 [DirectXMath 규약](https://learn.microsoft.com/en-us/windows/win32/dxmath/pg-xnamath-getting-started), [mul 설명](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dx-graphics-hlsl-mul), [row_major 선언](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dx-graphics-hlsl-variable-syntax)도 참고한다.\n\n## 주석을 따라 읽기\n\n- Triangle.h: 이전과 같은 정점을 이번에는 Local 좌표로 사용.\n- Transform.h [행렬 A]: CPU 편집용 상태와 64바이트 전송 구조체.\n- Transform.h [행렬 B]: 시간 기준 이동·회전·크기 변경.\n- Transform.h [행렬 C]: S × R × T × Screen 계산과 저장.\n- Main.cpp [행렬 D~E]: 버퍼 생성, 키 입력, 계산, 전송.\n- Triangle.hlsl [행렬 F]: 행렬 읽기와 정점별 적용.\n\nSmokeCheck.*는 자동 검증 전용이므로 처음에는 건너뛴다. 자세한 실습 안내는 Samples/03_TransformTriangle/README.md에 있다.\n\n## 검증 결과와 직접 해볼 실험\n\n2026년 11월 23일 Debug 전체 테스트 7개, Release의 실습 테스트 2개, 하드웨어 GPU의 Debug Layer 120프레임 실행이 통과했다. CPU 테스트는 알려진 점의 변환 결과와 w=0/1 차이, 메모리 배치, 프레임 수와 무관한 제어·범위·리셋을 확인한다. WARP/GPU 화면 검증은 이동·45도 회전·축소·창 크기 변경·리셋 후의 외곽과 내부 색상 위치를 독립적인 수식으로 비교한다.\n\n```powershell\npowershell -ExecutionPolicy Bypass -File .\\build.ps1 -Target TransformTriangle -Test\n```\n\n검증 이미지는 build/Debug/lesson03의 frame-0, 30, 60, 90, 105, 119.bmp다. 일반 실행에서는 이미지 읽기나 저장을 하지 않는다.\n\n직접 world의 순서를 scale × translation × rotation으로 바꿔 이동 후 회전을 비교한다. 또는 screen 대신 XMMatrixIdentity()를 써서 창 비율의 영향을 본다. 한 번에 하나만 바꾸고 확인 후 되돌린다. 자동 검증은 원래 동작을 예상하므로 실험 중 테스트가 실패할 수 있다.\n\n다음 학습은 Samples/04_CubeCamera와 노트 23에 구현·정리했다. 3D 큐브, Orbit 카메라, 원근 투영, 깊이 버퍼와 그리기 순서를 비교한다. 이번에는 행렬이 왜 필요한지, 정점에 어디서 적용되는지부터 이해한다.\n",
      "updatedAt": "2026-11-30T23:56:44.000Z",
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
    },
    {
      "id": "git-rasterization",
      "title": "21 · 래스터화: 삼각형에서 픽셀 후보까지",
      "category": "그래픽스 기초",
      "status": "학습 중",
      "tags": [
        "래스터화",
        "보간",
        "픽셀 후보",
        "Rasterizer State"
      ],
      "body": "# 래스터화: 정점 세 개가 화면의 픽셀 후보가 되는 과정\n\n이 노트는 2026년 11월 26일 사용자가 첨부한 다른 대화의 학습 내용을 현재 HelloTriangle 코드와 대조해 정리했다. 삼각형 내부의 픽셀을 CPU 배열에 일일이 저장하지 않아도 화면이 채워지는 이유를 설명한다.\n\n## 정점 데이터에 들어 있는 것과 없는 것\n\nSamples/01_HelloTriangle/Triangle.h에는 위치와 색상을 가진 정점 세 개만 있다. 정점 하나는 float 6개, 24바이트이며 배열 전체는 72바이트다. 삼각형 내부의 모든 픽셀 좌표·색상은 이 배열에 없다.\n\n현재 코드의 꼭짓점 색은 위가 노랑, 오른쪽 아래가 초록, 왼쪽 아래가 파랑이다. 첨부 자료의 빨강·초록·파랑 삼각형은 개념 설명용 예시다. 현재 코드에서는 노란 꼭짓점의 색을 기준으로 보간된다.\n\n## 래스터화는 무엇을 결정할까?\n\n래스터화(Rasterization)는 삼각형 같은 도형이 화면의 어느 샘플 위치를 덮는지 판정하고, 후속 셰이딩에 필요한 속성을 준비하는 과정이다. 도형으로 표현한 정보를 픽셀 격자에 대응시킨다고 이해한다.\n\n현재 실습은 SampleDesc.Count=1이므로 MSAA를 쓰지 않는다. 삼각형 내부에 들어오는 픽셀 중심을 기준으로 채울 위치를 판정하며, 공유 경계에는 top-left 같은 규칙을 사용한다. 픽셀의 사각형과 삼각형이 조금이라도 겹친다고 반드시 그 픽셀이 채워지는 것은 아니다. 세부 기준은 [Microsoft 래스터화 규칙](https://learn.microsoft.com/en-us/windows/win32/direct3d11/d3d10-graphics-programming-guide-rasterizer-stage-rules)에 정리되어 있다.\n\n## 지금 실습의 파이프라인\n\n```text\nVertex Buffer: 위치·색상 세 정점\n  → Input Assembler: 입력 읽기와 TRIANGLELIST 연결 규칙\n  → Vertex Shader: 정점별 Clip 위치 출력\n  → 삼각형 처리: 클리핑, 원근 나눗셈, Viewport 변환\n  → 커버리지 판정과 속성 보간\n  → Pixel Shader: 후보 위치의 색상 출력\n  → Output Merger: 해당 출력 대상에 기록\n  → Back Buffer → Present\n```\n\n이는 선택적인 테셀레이션·Geometry Shader 등을 생략한 현재 실습용 흐름이다. Microsoft 문서에서는 클리핑·원근 나눗셈·Viewport 변환도 넓은 의미의 래스터라이저 단계로 다룬다. 원근 나눗셈은 Clip 위치의 x/y/z를 **w**로 나누는 것이며 z로 나누는 것이 아니다. 실습 01~03은 w=1을 유지하므로 원근 효과가 없다. [래스터라이저 단계](https://learn.microsoft.com/en-us/windows/win32/direct3d11/d3d10-graphics-programming-guide-rasterizer-stage) 참고.\n\n## Vertex Shader, Rasterizer, Pixel Shader의 차이\n\n| 구분 | 입력 | 하는 일 | 결과 |\n| --- | --- | --- | --- |\n| Vertex Shader | 정점 위치·색상 | 정점별 계산 | Clip 위치와 후속 전달 속성 |\n| Rasterizer | 변환된 도형과 속성 | 화면을 덮는 위치 판정·보간 | PS에서 처리할 위치·속성 |\n| Pixel Shader | 보간된 색상 등 | 셰이딩 계산 | 렌더 타깃에 전달할 색상 등 |\n| Output Merger | 셰이더 결과와 출력 상태 | 깊이·스텐실·블렌딩 등의 출력 처리 | 최종 기록되는 샘플 |\n\n지금은 깊이 버퍼와 사용자 블렌딩 설정이 없어 Output Merger 설명의 모든 기능을 사용하는 것은 아니다. 깊이 검사는 GPU에서 일찍 수행되기도 하므로 이 표를 물리 하드웨어의 고정된 실행 순서라고 외울 필요는 없다.\n\n## 보간은 어떻게 색을 채울까?\n\n삼각형 내부의 한 위치를 A/B/C 정점의 가중치로 나타낼 수 있다. 이를 무게중심 좌표(Barycentric Coordinates)라고 부른다. 세 가중치의 합은 1이다.\n\n```text\ncolor = a × colorA + b × colorB + c × colorC\na + b + c = 1\n```\n\n실습처럼 모든 정점의 w가 같으면 색상은 화면 삼각형에서 이 가중치로 선형 보간된다. 예를 들어 세 가중치가 1/3일 때 현재 꼭짓점 색을 대입하면:\n\n```text\n노랑 (1,1,0) × 1/3\n초록 (0,1,0) × 1/3\n파랑 (0,0,1) × 1/3\n결과 = (1/3, 2/3, 1/3)\n```\n\nPixel Shader는 현재 이 값을 그대로 출력한다.\n\n```hlsl\nfloat4 PSMain(PixelInput input) : SV_TARGET\n{\n    return float4(input.color, 1.0);\n}\n```\n\nVS 출력의 COLOR가 PS 입력까지 보간되어 전달되는 것이며, PS가 세 정점을 찾아 평균 내는 코드가 아니다. 원근 투영으로 정점별 w가 달라지면 기본 보간에는 원근 보정이 적용된다. 위처럼 단순 화면 가중치만 사용하는 설명과 구분한다.\n\n## 픽셀 후보와 최종 픽셀은 같은가?\n\n후보가 생겼어도 깊이·스텐실 검사, PS의 discard, 출력 마스크 등으로 실제 기록이 생략될 수 있다. 따라서 래스터화 결과를 바로 완성된 화면이라고 부르면 중간 단계가 빠진다.\n\n또한 PS 호출 횟수와 최종 기록 픽셀 수는 정확히 같지 않을 수 있다. GPU는 미분 계산을 위해 2×2 묶음의 보조 실행을 사용할 수 있고, MSAA나 샘플 단위 셰이딩도 호출 방식에 영향을 준다. 처음에는 '정점 단위 계산과 화면 위치 단위 계산이 다르다'는 구분부터 잡는다.\n\n## 현재 Rasterizer State 코드 읽기\n\n```cpp\nD3D11_RASTERIZER_DESC raster{};\nraster.FillMode = D3D11_FILL_SOLID;\nraster.CullMode = D3D11_CULL_NONE;\nraster.DepthClipEnable = TRUE;\nCheck(device->CreateRasterizerState(&raster, &rasterizer), \"Create rasterizer state\");\n```\n\n| 설정 | 뜻 | 혼동하기 쉬운 점 |\n| --- | --- | --- |\n| FILL_SOLID | 삼각형 내부를 채움 | 색상 계산 알고리즘을 직접 지정하는 옵션은 아님 |\n| FILL_WIREFRAME | 삼각형의 모서리 형태로 그림 | 원본 정점을 바꾸는 기능은 아님 |\n| CULL_NONE | 앞·뒷면 방향에 따른 제거 생략 | 화면 밖 도형의 클리핑까지 끄는 것은 아님 |\n| CULL_BACK | 뒷면으로 판정된 삼각형 제거 | 앞뒷면 판정은 정점 연결 방향과 설정에 의존 |\n| DepthClipEnable | 깊이 범위를 벗어나는 부분 클리핑 | 물체끼리 가림을 비교하는 Depth Test와 별개 |\n\nraster는 설명 구조체, rasterizer는 생성된 상태 객체다. CreateRasterizerState는 생성이고 RSSetState(rasterizer.Get())는 연결이다. 현재 실습에서 {} 초기화 후 나머지 필드를 직접 설정하므로, {}를 '모든 DX11 권장 기본값을 자동 적용'하는 표현으로 이해하면 안 된다. [D3D11_RASTERIZER_DESC](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/ns-d3d11-d3d11_rasterizer_desc) 참고.\n\n## Viewport는 또 무엇일까?\n\nViewport는 변환된 위치를 렌더 타깃의 어느 픽셀 영역에 대응시킬지 정한다. 새 이미지 메모리를 만들지 않는다. 현재는 창의 Client Area 전체를 사용한다. 화면에서는 y가 아래로 증가하므로 NDC의 위쪽과 픽셀 좌표의 위쪽을 변환할 때 방향 차이가 있다.\n\n```cpp\nconst D3D11_VIEWPORT viewport{0, 0, float(width), float(height), 0, 1};\ncontext->RSSetViewports(1, &viewport);\n```\n\n## CPU로 직접 만든다면?\n\n아래는 원리를 보여주는 의사 코드이며 현재 엔진에 CPU 래스터라이저를 추가한 것은 아니다.\n\n```text\n삼각형의 화면상 Bounding Box를 구한다.\n각 픽셀의 중심 (x+0.5, y+0.5)을 살펴본다.\nEdge Function으로 삼각형 안쪽인지 확인한다.\n가중치로 색상 등 필요한 속성을 보간한다.\n필요한 깊이 검사와 셰이딩을 거쳐 이미지에 기록한다.\n```\n\nBounding Box는 검사할 사각 범위, Edge Function은 선의 어느 쪽에 있는지 판단하는 계산이다. GPU가 이 의사 코드를 그대로 직렬 실행하는 것은 아니다.\n\n## 직접 확인할 실험\n\nSamples/01_HelloTriangle/Main.cpp에서 FillMode를 WIREFRAME으로 바꾸고 HelloTriangle만 다시 빌드하면 내부 채우기와 경계를 비교할 수 있다. 확인 후 SOLID로 되돌린다. PSMain에서 input.color 대신 고정된 빨강 float4(1,0,0,1)을 반환하면, 같은 삼각형 커버리지에 최종 색상만 달라지는 것을 볼 수 있다. 수정 후 원래 코드로 되돌린다.\n\n숫자·인자별 해석은 노트 22, Input Layout은 노트 15, Draw/Present는 노트 18과 연결해서 읽는다.\n\n## 추가 학습: 가중치를 구하는 공식과 원근 보정\n\n2026년 12월 1일 전달된 추가 자료는 노트 37~38로 정리했다. [노트 37](37-barycentric-coordinates.md)은 외적·Edge Function의 부호 있는 넓이를 이용해 가중치를 구하는 이유와 C++ 계산 예시를 설명한다. [노트 38](38-perspective-correct-interpolation.md)은 화면 공간 가중치를 클립 w로 보정하는 이유, UV와 깊이의 차이, HLSL의 linear/noperspective를 설명한다. 이 노트의 개요를 이해한 뒤 두 글을 읽으면 된다.\n",
      "updatedAt": "2026-11-30T23:56:44.000Z",
      "source": "repository",
      "order": 21,
      "documentPath": "docs/learning/21-rasterization.md",
      "codePaths": [
        "Samples/01_HelloTriangle/Main.cpp",
        "Samples/01_HelloTriangle/Triangle.h",
        "Samples/01_HelloTriangle/Triangle.hlsl"
      ]
    },
    {
      "id": "git-dx11-api-reference",
      "title": "22 · DX11 함수·변수 사전: 이름과 입력·출력",
      "category": "DirectX 11",
      "status": "학습 중",
      "tags": [
        "함수 사전",
        "인자",
        "HRESULT",
        "Stride·Offset"
      ],
      "body": "# DX11 함수·변수 사전: 이름, 입력, 출력과 실제 호출\n\n2026년 11월 26일 사용자가 첨부한 다른 대화의 함수 설명을 Samples/01_HelloTriangle/Main.cpp에 맞춰 재구성했다. 함수 이름을 보고 역할을 추측하고, 코드의 숫자가 바이트·개수·슬롯 중 무엇인지 확인할 때 찾는 참조 노트다. 모든 호출을 한꺼번에 암기할 필요는 없다.\n\n## 먼저 구분할 네 가지 동작\n\n| 동작 | 예시 | 무엇이 생기거나 바뀌나? |\n| --- | --- | --- |\n| 생성 | device->CreateBuffer | 새 객체의 인터페이스 포인터 |\n| 연결 | context->IASetVertexBuffers | Context의 파이프라인 상태 |\n| 그리기 요청 | context->Draw | 현재 상태를 사용할 렌더링 작업 |\n| 표시 요청 | swapChain->Present | 그린 버퍼의 표시 요청 |\n\nC++ API 호출은 CPU에서 한다. 버퍼 지우기·Draw 등으로 요청한 렌더링은 하드웨어 경로에서 GPU가 처리한다. --warp에서는 소프트웨어 드라이버가 실행한다. C++ 호출이 반환되었다고 해당 렌더링이 모두 끝났다는 뜻은 아니다.\n\n## 이름을 읽는 작은 사전\n\n| 표기 | 풀어 읽기 | 역할 또는 관례 |\n| --- | --- | --- |\n| D3D11 | Direct3D 11 | API 버전 |\n| DXGI | DirectX Graphics Infrastructure | 어댑터·화면·SwapChain 기반 기능 |\n| I로 시작하는 객체 타입 | Interface | COM 인터페이스 이름 관례 |\n| IA | Input Assembler | 정점·인덱스 입력과 연결 규칙 |\n| VS / PS | Vertex / Pixel Shader | 정점·픽셀 셰이더 단계 |\n| RS | Rasterizer | 래스터라이저 단계 |\n| OM | Output Merger | 렌더링 결과 출력·병합 단계 |\n| DESC | Description | 만들 객체의 설명 구조체 |\n| RTV / DSV | Render Target / Depth Stencil View | 색상 출력용 / 깊이·스텐실용 View |\n| Stride | 보폭 | 다음 원소까지의 바이트 간격 |\n| Offset | 기준에서 떨어진 거리 | 기준 위치와 단위를 함께 확인 |\n| Count / Num | 개수 | 바이트 크기와 구별 |\n| p / pp 접두어 | 포인터 / 포인터의 포인터 | API 매개변수 이름에서 자주 쓰는 관례 |\n\ndevice, context, renderTarget, buffer 같은 소문자 변수명은 이 프로젝트에서 붙인 이름이다. API가 그 변수명을 요구하는 것이 아니다. 반면 D3D11_BUFFER_DESC나 IASetVertexBuffers는 API가 제공하는 타입·함수 이름이다.\n\n## 반환값과 출력 인자는 별개다\n\n```cpp\nComPtr<ID3D11Buffer> vertexBuffer;\nHRESULT result = device->CreateBuffer(&buffer, &initial, vertexBuffer.GetAddressOf());\nCheck(result, \"Create vertex buffer\");\n```\n\nresult에는 상태 코드가 들어간다. 새 객체 포인터는 세 번째 출력 인자를 통해 vertexBuffer 안에 기록된다. 함수 하나가 상태와 결과 객체를 서로 다른 경로로 전달하는 것이다.\n\n| 표현 | 뜻 |\n| --- | --- |\n| HRESULT | 성공·실패를 담는 Windows 상태 코드 타입 |\n| FAILED(result) | 실패 상태인지 검사. 0이 성공일 수도 있어 bool처럼 검사하지 않음 |\n| void | C++ 반환값이 없음. 상태 변경이나 작업 요청은 가능 |\n| UINT | Windows의 부호 없는 정수 타입 |\n| SIZE_T | 이 플랫폼의 크기·바이트 수를 담는 정수 타입 |\n| nullptr | 유효한 대상을 지정하지 않은 포인터 값. 생략 가능 여부는 API마다 다름 |\n| &일반변수 | 변수 주소. 읽기 입력인지 출력용인지는 함수 정의에 따름 |\n\nComPtr의 & 연산자는 일반 변수와 다르게 재정의되어 있다. 기존 참조를 해제한 뒤 결과를 받을 수 있다. 비어 있는 ComPtr에 받을 때는 GetAddressOf(), 기존 객체를 교체할 때는 ReleaseAndGetAddressOf()라는 명시적인 표현도 읽을 수 있어야 한다.\n\n## 3단계: Device, Context, SwapChain\n\n| 현재 변수 | 타입 | 뜻 |\n| --- | --- | --- |\n| device | ComPtr<ID3D11Device> | 버퍼·셰이더·View·상태 객체 생성 |\n| context | ComPtr<ID3D11DeviceContext> | 상태 연결과 렌더링 작업 요청 |\n| swapChain | ComPtr<IDXGISwapChain> | 표시할 버퍼와 Present 관리 |\n| swap | DXGI_SWAP_CHAIN_DESC | SwapChain 생성 설정 |\n| levels | D3D_FEATURE_LEVEL 배열 | 요청할 기능 수준 목록 |\n| flags | UINT | Debug Layer 같은 생성 옵션 |\n\nD3D11CreateDeviceAndSwapChain은 이름 그대로 두 객체를 만들고 Immediate Context도 돌려준다. [공식 인자 정의](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/nf-d3d11-d3d11createdeviceandswapchain)와 현재 값은 다음과 같다.\n\n| 순서 | 현재 인자 | 방향 | 의미 |\n| --- | --- | --- | --- |\n| 1 | nullptr | 입력 | 특정 어댑터 직접 지정 생략 |\n| 2 | HARDWARE 또는 WARP | 입력 | 실제 GPU / 소프트웨어 드라이버 |\n| 3 | nullptr | 입력 | 별도 소프트웨어 모듈 생략 |\n| 4 | flags | 입력 | 장치 생성 옵션 |\n| 5 | levels | 입력 | 이 실습은 11_0 목록 지정 |\n| 6 | 1 | 입력 | levels의 원소 개수 |\n| 7 | D3D11_SDK_VERSION | 입력 | API가 요구하는 SDK 버전 값 |\n| 8 | &swap | 입력 | SwapChain 설명의 주소 |\n| 9 | swapChain.ReleaseAndGetAddressOf() | 출력 | SwapChain 포인터를 쓸 자리 |\n| 10 | device.ReleaseAndGetAddressOf() | 출력 | Device 포인터를 쓸 자리 |\n| 11 | nullptr | 출력 생략 | 선택된 기능 수준을 따로 받지 않음 |\n| 12 | context.ReleaseAndGetAddressOf() | 출력 | Immediate Context 포인터를 쓸 자리 |\n\n반환형은 HRESULT다. levels를 nullptr로 전달하는 첨부 예시와 달리, 실제 실습은 명시적으로 11_0을 요청한다. Graphics Tools 누락 오류일 때만 Debug Layer 없이 재시도한다.\n\nswap의 핵심 필드는 BufferDesc.Format=R8G8B8A8_UNORM, SampleDesc.Count=1, BufferCount=2, OutputWindow=window, Windowed=TRUE, SwapEffect=FLIP_DISCARD다. R/G/B/A 각 8비트 픽셀 형식, MSAA 없음, 표시용 버퍼 두 개라는 뜻이다. 버퍼 수는 삼각형 수가 아니다. 자세한 구조체 설명은 노트 12다.\n\n## 보조 함수 E: Back Buffer와 RTV\n\n```cpp\nswapChain->GetBuffer(0, IID_PPV_ARGS(&backBuffer));\ndevice->CreateRenderTargetView(backBuffer.Get(), nullptr, &target);\n```\n\nGetBuffer는 HRESULT를 반환한다. 0은 가져올 버퍼 번호이고, IID_PPV_ARGS는 요청할 인터페이스 ID와 출력 포인터 주소라는 두 인자를 구성하는 매크로다. 결과는 ComPtr<ID3D11Texture2D> backBuffer에 받는다.\n\nCreateRenderTargetView도 HRESULT를 반환한다. 입력은 원본 이미지 리소스와 View 설명이며 nullptr는 이 리소스에 맞는 기본 설명을 뜻한다. 마지막 인자로 새 RTV 포인터를 받는다. 실습의 지역 변수 target이 반환되어 Run의 renderTarget이 된다. Back Buffer는 이미지이고 RTV는 그 이미지를 출력 용도로 접근하는 View다. View를 만들 때 이미지를 하나 더 복사하지 않는다.\n\n## 4단계: 정점 데이터와 CreateBuffer\n\n| 현재 이름 | 타입 | 값 또는 용도 |\n| --- | --- | --- |\n| Vertex | C++ struct | x/y/z와 r/g/b, 총 24바이트 |\n| TriangleVertices | Vertex 배열 | CPU의 정점 세 개, 총 72바이트 |\n| buffer | D3D11_BUFFER_DESC | GPU 접근용 버퍼 설명 |\n| initial | D3D11_SUBRESOURCE_DATA | 최초 복사할 데이터 설명 |\n| vertexBuffer | ComPtr<ID3D11Buffer> | 생성한 버퍼를 참조 |\n\n```cpp\nbuffer.ByteWidth = sizeof(TriangleVertices); // 전체 72바이트.\nbuffer.Usage = D3D11_USAGE_IMMUTABLE;         // 생성 후 내용 변경 없음.\nbuffer.BindFlags = D3D11_BIND_VERTEX_BUFFER;\ninitial.pSysMem = TriangleVertices;          // CPU 배열의 시작 주소.\nCheck(device->CreateBuffer(&buffer, &initial, &vertexBuffer), \"Create vertex buffer\");\n```\n\nCreateBuffer의 입력은 설명 주소와 초기 데이터 주소이고, 세 번째는 출력용 버퍼 포인터 주소다. 반환값은 HRESULT다. pSysMem은 초기 데이터의 시스템 메모리 주소라고 읽는다. 일반 정점 버퍼의 StructureByteStride는 {} 초기화 값 0이며, IA에서 사용할 정점 stride와 다른 필드다.\n\n첨부 자료의 DEFAULT도 유효한 별도 사용 방식이지만 현재 원본 정점 버퍼는 IMMUTABLE이다. 실습 02·03의 자주 바꾸는 상수 버퍼는 DEFAULT로 만들고 UpdateSubresource로 갱신한다. CPU 배열과 GPU 접근용 리소스는 같은 C++ 변수가 아니다. 자세한 설명은 노트 13이다.\n\n## 보조 함수 D / 5단계: 셰이더 준비\n\n현재 프로젝트는 메모리 문자열을 받는 D3DCompile 대신 **파일 경로를 받는 D3DCompileFromFile**을 사용한다. 두 함수의 인자 목록을 그대로 섞으면 안 된다. [파일 컴파일 함수 정의](https://learn.microsoft.com/en-us/windows/win32/api/d3dcompiler/nf-d3dcompiler-d3dcompilefromfile)를 기준으로 읽는다.\n\n| 현재 인자 | 방향 | 뜻 |\n| --- | --- | --- |\n| ShaderPath().c_str() | 입력 | HLSL 파일의 wchar_t 경로 |\n| nullptr | 입력 | 별도 매크로 정의 없음 |\n| nullptr | 입력 | 별도 include 처리기 없음. 현재 파일은 include를 사용하지 않음 |\n| entry | 입력 | VSMain 또는 PSMain 진입 함수 이름 |\n| target | 입력 | vs_5_0 또는 ps_5_0 컴파일 대상 |\n| D3DCOMPILE_ENABLE_STRICTNESS | 입력 | 엄격한 문법 검사 옵션 |\n| 0 | 입력 | 두 번째 옵션 묶음 미사용 |\n| &code | 출력 | 컴파일된 바이트코드의 ID3DBlob |\n| &errors | 출력 | 컴파일 진단 문자열의 ID3DBlob |\n\n반환형은 HRESULT다. 컴파일은 CPU에서 수행한다. Blob은 이 코드에서 바이트 데이터 묶음으로 생각하면 된다. CompileShader는 우리가 만든 보조 함수이고, 위 API 호출과 오류 처리를 감싸 ComPtr<ID3DBlob>을 반환한다.\n\nvsCode/psCode는 바이트코드, vertexShader/pixelShader는 그 바이트코드로 만든 DX11 셰이더 객체다. CreateVertexShader / CreatePixelShader의 인자 순서는 바이트코드 주소, 바이트 크기, 클래스 연결 정보(nullptr), 결과 포인터 주소다. 반환형은 HRESULT다. GetBufferPointer()와 GetBufferSize()는 Blob의 메모리 주소와 크기를 꺼낸다. 객체를 만들었다고 셰이더가 즉시 실행되지는 않는다.\n\nVSMain, PSMain, VertexInput, PixelInput은 개발자가 붙인 이름이다. 진입 함수 이름을 바꾸면 컴파일 호출도 맞춰야 한다. POSITION/COLOR는 이 코드의 시맨틱 연결 약속이며 Input Layout과 HLSL을 함께 바꾸면 이름을 바꿀 수 있다. SV_POSITION과 SV_TARGET은 시스템 시맨틱이므로 일반 변수명처럼 임의로 바꾸지 않는다. SV_POSITION은 VS 출력에서는 Clip 위치, PS 입력에서는 화면 위치라는 단계 차이도 있다.\n\n## 6단계: Input Layout과 Rasterizer State 생성\n\n```cpp\ndevice->CreateInputLayout(elements, 2,\n    vsCode->GetBufferPointer(), vsCode->GetBufferSize(), &inputLayout);\ndevice->CreateRasterizerState(&raster, &rasterizer);\n```\n\n두 함수는 HRESULT를 반환한다. 첫 함수는 속성 설명 배열, 설명 수 2, VS 바이트코드 주소와 바이트 크기를 입력받고 Input Layout 객체를 출력한다. **2는 POSITION/COLOR 두 속성의 개수**다. 정점 세 개와 구별한다. VS 바이트코드는 입력 서명과의 대응을 확인하는 데 사용한다.\n\nelements의 각 항목은 시맨틱 이름·번호, 읽을 형식, 버퍼 슬롯, 속성 시작 바이트, 정점별/인스턴스별 구분, 인스턴스 간격 순서다. POSITION은 R32G32B32_FLOAT를 offset 0에서, COLOR는 같은 형식을 offset 12에서 읽는다. 이 형식 이름의 R/G/B는 위치 데이터에도 사용할 수 있다.\n\n두 번째 함수는 raster 설명을 입력받아 rasterizer 상태 객체를 출력한다. raster는 구조체이고 rasterizer는 COM 상태 객체다. FillMode/CullMode/DepthClipEnable의 역할은 노트 21을 참고한다.\n\n## 7단계: 매 프레임 연결하는 함수들\n\n아래는 모두 현재 코드에서 사용하는 인자 순서다. 반환형은 void이며 생성 결과 객체를 돌려주지 않는다. Clear는 버퍼 초기화 요청이고, Set은 연결 상태 설정이다.\n\n| 함수 | 인자 순서 | 결과 |\n| --- | --- | --- |\n| ClearRenderTargetView | renderTarget.Get(), background | RTV가 가리키는 이미지를 RGBA로 채울 요청 |\n| OMSetRenderTargets | 1, renderTarget.GetAddressOf(), nullptr | RTV 하나 연결, DSV 없음 |\n| RSSetViewports | 1, &viewport | Viewport 하나의 값 설정 |\n| RSSetState | rasterizer.Get() | 만든 래스터화 상태 연결 |\n| IASetVertexBuffers | 0, 1, vertexBuffer.GetAddressOf(), &stride, &offset | 슬롯 0에 버퍼 하나 연결 |\n| IASetInputLayout | inputLayout.Get() | 정점 속성 해석 규칙 연결 |\n| IASetPrimitiveTopology | TRIANGLELIST | 정점 세 개씩 독립 삼각형으로 취급 |\n| VSSetShader | vertexShader.Get(), nullptr, 0 | VS 연결, 클래스 인스턴스 목록 없음 |\n| PSSetShader | pixelShader.Get(), nullptr, 0 | PS 연결, 클래스 인스턴스 목록 없음 |\n\n배열을 받는 API에 GetAddressOf()를 쓰는 것은, 여기서는 **이미 가진 객체 포인터 하나를 배열처럼 입력으로 제공**하는 것이다. 같은 GetAddressOf() 표현이라도 함수의 const 포인터 입력 정의에 따라 읽기 용도로 사용된다. '주소를 넘기면 항상 출력 인자'라고 해석하지 않는다. [IASetVertexBuffers의 입력 정의](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/nf-d3d11-id3d11devicecontext-iasetvertexbuffers)를 참고한다.\n\n## Stride와 두 종류의 Offset\n\n```text\n속성을 읽을 버퍼 내 바이트 위치\n  = 버퍼 시작 offset\n  + 정점 번호 × stride\n  + Input Layout 속성 offset\n\n두 번째 정점의 COLOR\n  = 0 + 1 × 24 + 12 = 36바이트\n```\n\nIASetVertexBuffers의 다섯 인자는 시작 슬롯, 버퍼 수, 버퍼 포인터 배열, stride 배열, offset 배열이다. 지금은 각각 하나씩만 전달한다. stride=sizeof(Vertex)=24바이트, 버퍼 시작 offset=0바이트다. Input Layout의 COLOR offset=12는 각 정점 안의 색상 시작 위치다.\n\nviewport는 D3D11_VIEWPORT 값이며 순서는 TopLeftX=0, TopLeftY=0, Width=창 가로, Height=창 세로, MinDepth=0, MaxDepth=1이다. 앞 네 값은 화면 영역, 뒤 두 값은 깊이 매핑 범위다. 실제 색상 이미지 메모리는 RTV가 가리키는 리소스에 있다.\n\n## 8~9단계: Draw와 Present\n\n```cpp\ncontext->Draw(3, 0);\nCheck(swapChain->Present(1, 0), \"Present\");\n```\n\nDraw의 반환형은 void다. 인자는 처리할 정점 수 3, 시작 정점 번호 0이다. 바이트 단위가 아니다. Present는 HRESULT를 반환하며 표시 동기화 간격 1, 추가 옵션 0을 전달한다. 간격 1이 반드시 60 FPS를 뜻하지는 않는다. 주사율과 시스템 상태에 영향을 받는다. 두 요청 모두 CPU에서 호출하고, CPU 반환 시점과 실제 GPU 완료·표시 시점은 구별한다.\n\n인덱스 렌더링은 이후 내용이다. HelloTriangle에는 Index Buffer가 없고 DrawIndexed도 호출하지 않는다. Index Buffer가 [0,1,2,0,2,3]이라면 DrawIndexed(6,0,0)은 인덱스 6개, 시작 인덱스 0, 정점 번호에 더할 기준값 0으로 두 삼각형을 요청한다. 이때 IASetIndexBuffer로 버퍼·정수 형식·시작 바이트를 별도로 연결해야 한다.\n\n## 창 크기가 바뀌면 쓰는 함수\n\nOMSetRenderTargets(0,nullptr,nullptr)로 출력을 분리하고 renderTarget.Reset()으로 기존 RTV 참조를 놓는다. ResizeBuffers(0,width,height,DXGI_FORMAT_UNKNOWN,0)는 기존 버퍼 수·형식은 유지하면서 크기를 바꾸며 HRESULT를 반환한다. 이후 새 Back Buffer로 RTV를 다시 만든다. 이전 View가 새 버퍼를 자동으로 가리킨다고 생각하면 안 된다.\n\n## 종료 확인과 ComPtr\n\n| 호출 | 입력·출력과 결과 |\n| --- | --- |\n| device.As(&infoQueue) | 같은 객체의 다른 COM 인터페이스 조회. HRESULT와 결과 포인터 |\n| GetNumStoredMessagesAllowedByRetrievalFilter() | 조회 가능한 메시지 수 UINT64 반환 |\n| infoQueue->GetMessage(i,nullptr,&size) | i번 메시지에 필요한 바이트 크기 조회. HRESULT |\n| infoQueue->GetMessage(i,message,&size) | 확보한 공간과 크기를 넘겨 내용 수신. size는 입출력 |\n| context->ClearState() | void. 연결 상태를 초기화하고 참조를 분리 |\n| context->Flush() | void. 남은 명령 제출 요청. GPU 완료 대기는 아님 |\n\nGetMessage의 size는 두 번째 호출에서는 제공한 메모리 크기를 알려주는 입력이기도 하다. 이 함수는 Win32의 메시지 루프용 GetMessageW와 다른 메서드다. 현재 실습은 경고를 출력하고 ERROR/CORRUPTION이면 실패 처리한다. Debug Layer는 모든 시각적 오류나 누수를 자동 증명하지 않는다.\n\n| ComPtr 표현 | 목적 |\n| --- | --- |\n| Get() | 가지고 있는 객체 포인터를 입력으로 전달 |\n| GetAddressOf() | 내부 포인터 저장 위치의 주소. 기존 참조를 먼저 해제하지 않음 |\n| ReleaseAndGetAddressOf() | 기존 참조를 해제한 뒤 새 결과를 받을 주소 |\n| Reset() | 가진 COM 참조 해제 |\n| As() | QueryInterface로 다른 COM 인터페이스 조회 |\n\n범위를 벗어난 ComPtr은 자신이 가진 참조를 해제한다. 다른 ComPtr이나 Context 등이 참조를 유지하면 그 객체가 즉시 소멸하지 않을 수 있다. 가비지 컬렉터와 구분한다.\n\n## 실습 02·03에서 추가된 호출\n\nUpdateSubresource(buffer,0,nullptr,&data,0,0)는 CPU의 data를 지정한 전체 버퍼에 복사하는 갱신 요청이며 void다. VSSetConstantBuffers(0,1,buffer주소)는 VS의 상수 버퍼 슬롯 0에 하나를 연결하며 void다. HLSL register(b0)에 대응하고 IA의 정점 버퍼 슬롯 0과 별개다. 실습 02는 이동량 16바이트, 실습 03은 행렬 64바이트를 전달한다.\n\n## 스스로 분류해 보기\n\n1. CreateInputLayout은 생성·연결·실행 중 무엇인가?\n2. VSSetShader를 부르면 그 순간 모든 정점 계산이 끝나는가?\n3. IASetVertexBuffers의 offset=0과 Draw의 시작 정점=0은 단위가 같은가?\n4. CreateBuffer의 HRESULT와 vertexBuffer는 각각 어디로 나오는가?\n5. ClearState가 화면을 배경색으로 지우는가?\n\n답: 1 생성, 2 아니며 Draw의 작업에서 사용, 3 바이트와 정점 번호로 다름, 4 반환값과 출력 인자, 5 아니며 ClearRenderTargetView와 역할이 다름.\n\n## 자료를 현재 코드와 맞출 때 보완한 부분\n\n첨부 자료의 예시 변수 vertices/rtv/vsBlob/rasterState는 현재 코드에서 TriangleVertices/renderTarget/vsCode/rasterizer에 대응한다. DEFAULT 정점 버퍼와 메모리 기반 D3DCompile 예시는 현재의 IMMUTABLE·D3DCompileFromFile과 구분했다. 실제 초기 창 목표는 960×720이며 Viewport는 매 프레임 Client Area 크기를 따른다. 현재 사용하지 않는 DrawIndexed는 별도 확장 개념으로 표시했다. 자료에 남아 있던 인터랙티브 예제 자리표시자는 위 이해 확인 문제로 바꿨다.\n\n주제별 자세한 설명은 노트 12~15, 18~21과 현재 코드 링크를 함께 본다. 이름 풀이를 확인한 뒤 **무엇을 입력받고 무엇을 바꾸는 함수인지** 말할 수 있으면 다음 코드를 읽기가 쉬워진다.\n\n## 2026년 11월 30일 첨부 자료 보완: 실습별 숫자와 새 API\n\n다시 첨부된 함수 사전의 공통 내용은 이 노트에 통합했다. 예시 이름·초기화 방식은 앞서 설명한 HelloTriangle 기준으로 읽으며, 실습 04·05에서 달라지는 값을 혼동하지 않는다.\n\n| 항목 | 실습 01 | 실습 04 | 실습 05 |\n| --- | --- | --- | --- |\n| 정점 하나의 데이터 | 위치·색상 | 위치·면 색상 | 위치·면 색상·UV |\n| Vertex stride | 24바이트 | 24바이트 | 32바이트 |\n| Input Layout 속성 수 | 2 | 2 | 3 |\n| 정점/인덱스 수 | 3 / 없음 | 24 / 36 | 24 / 36 |\n| 그리기 | Draw(3,0) | DrawIndexed(36,0,0) | DrawIndexed(36,0,0) |\n| 출력 연결 | RTV | RTV + DSV | RTV + DSV |\n| 셰이더 추가 입력 | 정점 속성 | VS 행렬·색상 b0 | VS b0, PS 옵션 b1·SRV t0·Sampler s0 |\n\n실습 02의 이동 버퍼는 16바이트, 03의 행렬 버퍼는 64바이트, 04·05의 물체 버퍼는 80바이트다. 05에는 별도로 PS 텍스처 옵션 16바이트를 추가했다. 상수 버퍼 크기는 한 가지 고정 크기가 아니라 각 셰이더의 메모리 배치에 맞춘다.\n\n| API | 입력 | 출력 또는 변경 | 반환형 |\n| --- | --- | --- | --- |\n| CreateTexture2D | 이미지 크기·형식·용도와 초기 픽셀 | Texture2D 포인터를 출력 인자로 받음 | HRESULT |\n| CreateDepthStencilView | 깊이 텍스처와 View 설명 | DSV 포인터 | HRESULT |\n| CreateDepthStencilState | 깊이·스텐실 비교 규칙 | 상태 객체 포인터 | HRESULT |\n| ClearDepthStencilView | DSV, Clear 플래그, 깊이, 스텐실 값 | 깊이 버퍼 초기화 요청 | void |\n| OMSetDepthStencilState | 상태 객체, 스텐실 참조값 | 깊이 비교 규칙 연결 | void |\n| CreateShaderResourceView | 읽을 리소스와 View 설명 | SRV 포인터 | HRESULT |\n| CreateSamplerState | 필터·주소·LOD 규칙 | Sampler State 포인터 | HRESULT |\n| PSSetShaderResources | 시작 슬롯, 개수, SRV 포인터 배열 | PS의 t 슬롯 연결 | void |\n| PSSetSamplers | 시작 슬롯, 개수, Sampler 포인터 배열 | PS의 s 슬롯 연결 | void |\n| PSSetConstantBuffers | 시작 슬롯, 개수, Buffer 포인터 배열 | PS의 b 슬롯 연결 | void |\n\nCreateTexture2D는 색상·깊이 텍스처에 공통으로 쓰는 생성 함수다. BindFlags와 View 사용 목적이 다르다. SRV는 Shader Resource View, 즉 셰이더 읽기용 View다. Sampler는 UV에서 색을 읽는 규칙이며 픽셀 데이터 자체를 보관하는 리소스는 아니다.\n\n실습 05의 SysMemPitch=256은 CPU 이미지에서 다음 행까지의 바이트 간격이다. Vertex stride=32, UV 속성 offset=24, 정점 버퍼 시작 offset=0과 다른 기준이다. 64×64 RGBA 배열의 전체 16,384바이트와도 구별한다. 외부 이미지나 GPU 읽기에서는 padding이 있을 수 있으므로 행 간격을 별도로 확인한다.\n\n첨부 자료 끝의 다른 채팅에서 노트를 읽는 방법은 노트 25에 따로 정리했다. 기존 노트 22를 중복 생성하지 않고, 이 보완과 새 실습 코드 경로를 함께 관리한다.\n\n## 실습 06~15에서 이어지는 API\n\n정점 데이터는 POSITION 12바이트·NORMAL 12바이트·UV 8바이트로 총 32바이트다. 예전 COLOR를 법선으로 교체했으므로 의미와 Input Layout을 함께 확인한다. Frame b0는 160바이트, Object b1은 144바이트, Post b2는 16바이트다. 인스턴싱의 stream 1 역시 World·법선 행렬·색상 144바이트이며, 상수 버퍼와는 다른 정점 입력 경로다.\n\n| 호출 | 새로 이해할 역할 |\n| --- | --- |\n| RegisterRawInputDevices / GetRawInputData | 상대 마우스 입력을 CPU 카메라 방향으로 연결 |\n| XMMatrixLookToLH | 카메라 위치·방향·Up으로 View 계산 |\n| XMMatrixInverse / XMMatrixTranspose | 비균등 확대의 법선 변환 |\n| CreateTexture2D + RTV/SRV | 장면 결과를 이미지로 기록한 뒤 읽기 |\n| SampleCmpLevelZero | 빛의 깊이와 비교해 그림자 판정 |\n| Map(WRITE_DISCARD) / Unmap | 동적 인스턴스 데이터를 GPU 입력에 복사 |\n| DrawIndexedInstanced | 한 메시의 여러 물체를 인스턴스 수만큼 그리기 |\n| CreateQuery / Begin / End / GetData | GPU timestamp를 비동기로 수집 |\n\n세부 입력·출력과 한계는 각 노트 26~35의 '코드와 DX11 연결'을 읽는다. 타임스탬프 End는 그 시점의 GPU 작업 완료를 CPU에서 기다린다는 의미가 아니다. GetData가 S_OK이고 disjoint가 아닌 결과만 시간으로 해석한다.\n",
      "updatedAt": "2026-11-30T23:56:44.000Z",
      "source": "repository",
      "order": 22,
      "documentPath": "docs/learning/22-dx11-api-reference.md",
      "codePaths": [
        "Samples/01_HelloTriangle/Main.cpp",
        "Samples/01_HelloTriangle/Triangle.h",
        "Samples/01_HelloTriangle/Triangle.hlsl",
        "Samples/02_MovingTriangle/Main.cpp",
        "Samples/03_TransformTriangle/Main.cpp",
        "Samples/04_CubeCamera/Main.cpp",
        "Samples/05_TexturedCube/TextureResources.cpp"
      ]
    },
    {
      "id": "git-cube-camera",
      "title": "23 · 실습 04: 3D 큐브·카메라·깊이 버퍼",
      "category": "DirectX 11",
      "status": "학습 중",
      "tags": [
        "실습 04",
        "카메라",
        "원근 투영",
        "Depth Buffer",
        "DrawIndexed"
      ],
      "body": "# 실습 04: 3D 큐브·카메라·원근 투영·깊이 버퍼\n\n실습 03의 행렬을 실제 3D 장면으로 확장합니다. 겹치는 주황색·파란색 큐브를 그리며 **카메라가 보는 좌표**, **멀수록 작게 보이는 투영**, **가까운 표면을 남기는 깊이 검사**를 확인합니다. 기존 엔진에 의존하지 않는 별도 실행 파일입니다.\n\n## 실행\n\n```powershell\npowershell -ExecutionPolicy Bypass -File .\\build.ps1 -Target CubeCamera -Run\n```\n\n실행 파일은 `build/Debug/CubeCamera.exe`입니다. Visual Studio에서는 `CubeCamera.exe`를 시작 항목으로 선택합니다. 처음에는 자동 회전이 꺼져 있어 차근차근 비교할 수 있습니다.\n\n| 키 | 동작 |\n| --- | --- |\n| A / D | 카메라가 목표점 주위를 좌우로 공전 |\n| W / S | 카메라의 위·아래 각도 변경 |\n| E / Q | 카메라를 목표점에 가까이 / 멀리 |\n| 좌우 방향키 | 주황 큐브의 Y축 회전 |\n| 상하 방향키 | 주황 큐브의 X축 회전 |\n| Space | 주황 큐브 자동 회전 켜기·끄기 |\n| Tab | 깊이 검사 켜기·끄기 |\n| O | 주황→파랑 / 파랑→주황 그리기 순서 변경 |\n| R | 카메라·큐브·실험 옵션 초기화 |\n| Esc | 종료 |\n\n제목 표시줄에 Depth ON/OFF와 그리기 순서를 표시합니다. 카메라는 **Orbit 방식**입니다. 목표점 (0,0,0.6)을 바라보며 회전하고 거리를 바꾸며, 마우스 자유 시점 카메라는 아직 추가하지 않았습니다.\n\n## 먼저 해 볼 실험\n\n1. R로 초기화합니다. 앞의 주황 큐브가 뒤의 파란 큐브 일부를 가립니다.\n2. O로 그리기 순서를 바꿉니다. 깊이가 켜져 있으면 같은 모습이어야 합니다.\n3. Tab으로 깊이를 끕니다. 큐브의 뒷면이나 뒤 물체가 덮어 그려질 수 있습니다.\n4. O를 눌러 순서가 화면에 영향을 주는 것을 봅니다. 다시 Tab으로 깊이를 켭니다.\n5. R로 초기화하고 A/D, W/S로 카메라 위치를 바꿉니다.\n6. E/Q로 가까이·멀리 이동합니다. 원본 정점 크기는 같은데 화면 크기가 달라집니다.\n7. 방향키로 큐브를 회전합니다. 카메라 회전과 물체 회전이 다른 조작임을 확인합니다.\n\n이번 장면은 불투명 물체이며 서로 다른 표면 깊이를 비교합니다. 같은 깊이로 겹치는 표면이나 투명 블렌딩까지 항상 순서와 무관하다는 뜻은 아닙니다.\n\n## 이전 실습과 달라진 점\n\n| 실습 03 | 실습 04 |\n| --- | --- |\n| 삼각형, 정점 세 개 | 큐브, 정점 24개·인덱스 36개 |\n| World와 간단한 Screen 보정 | World × View × Projection |\n| w=1 유지 | 투영 후 w가 달라지고 GPU가 원근 나눗셈 |\n| Draw(3,0) | DrawIndexed(36,0,0)를 물체마다 호출 |\n| 색상용 RTV | 색상 RTV + 깊이 DSV |\n| 상수 버퍼 64바이트 | 행렬 64 + 물체 색상 16 = 80바이트 |\n\n## A. 큐브를 왜 삼각형 12개로 만들까?\n\n한 면은 사각형이며 삼각형 두 개로 나눕니다. 6면 × 2삼각형 = 12삼각형, 12 × 3 = 인덱스 36개입니다. `Cube.h`를 먼저 읽으세요.\n\n```text\n한 면의 정점 번호: 0, 1, 2, 3\n첫 삼각형:       0, 1, 2\n둘째 삼각형:     0, 2, 3\n```\n\n위치만 보면 정육면체 꼭짓점은 8개입니다. 이번 Vertex에는 색상도 있으므로, 같은 위치라도 면마다 밝기가 다르면 다른 정점 데이터입니다. 면당 4개씩 24개를 준비해 면 경계를 구분합니다. 면의 밝기는 미리 정한 색상이며 실제 광원·법선 계산은 아닙니다.\n\nIndex Buffer는 정점의 재사용 순서를 저장합니다. 데이터는 `std::uint16_t`이므로 GPU에서도 `DXGI_FORMAT_R16_UINT`로 읽습니다. 버퍼 크기는 36 × 2 = 72바이트지만 DrawIndexed의 첫 인자는 **바이트 수가 아닌 인덱스 수 36**입니다.\n\n## B. 카메라는 무엇을 바꾸나?\n\n카메라 위치와 목표점을 이용해 View 행렬을 만듭니다.\n\n```cpp\nXMMatrixLookAtLH(eye, target, up);\n```\n\n- eye: World 공간의 카메라 위치\n- target: 카메라가 바라볼 World 위치\n- up: 위쪽 방향, 현재 (0,1,0)\n\nView는 World의 점을 카메라 기준 좌표로 바꾸는 행렬입니다. 카메라 위치 자체를 곧바로 물체에 더하는 행렬이 아닙니다. 카메라가 움직여도 큐브의 World 위치는 유지되고, 카메라에서 본 상대 위치가 바뀝니다. LH 규약에서 View의 +Z는 카메라 앞쪽입니다.\n\n카메라 위치는 Camera.h의 yaw·pitch·distance로 계산합니다. pitch를 위아래 1.2라디안 안으로 제한해 바라보는 방향과 up이 평행해지는 상황을 피합니다. distance는 목표점까지 거리이며 3~12 범위로 제한합니다. 두 물체 중심을 자유롭게 추적하는 카메라는 아닙니다.\n\n## C. 원근 투영은 무엇을 바꾸나?\n\n```cpp\nXMMatrixPerspectiveFovLH(fovY, aspect, nearDistance, farDistance);\n```\n\n| 인자 | 현재 값 | 의미 |\n| --- | --- | --- |\n| fovY | pi/4, 45도 | 세로 시야각 |\n| aspect | 창 가로 / 세로 | 화면 비율 |\n| nearDistance | 0.1 | 가까운 클리핑 평면의 거리 |\n| farDistance | 100 | 먼 클리핑 평면의 거리 |\n\n이전 Screen 보정 역할이 Projection에 포함됩니다. VS는 Clip 좌표를 출력하며, 투영 이후 w는 일반적으로 1이 아닙니다. GPU가 클리핑 후 x/y/z를 w로 나눕니다. 같은 물체가 더 멀리 있으면 작게 보이는 원근 효과가 생깁니다. VS에서 w를 임의로 1로 덮어쓰면 이 관계가 깨집니다.\n\n```text\nLocal 정점 × World × View × Projection = Clip 위치\n              물체     카메라      원근\n```\n\nCPU의 행 벡터 규약과 HLSL의 `row_major`, `mul(위치,행렬)`은 실습 03과 같습니다. 전치하지 않고 XMFLOAT4X4로 저장합니다.\n\n## D. 깊이 버퍼는 왜 필요할까?\n\n깊이 버퍼는 각 화면 샘플에서 지금까지 통과한 표면의 깊이를 저장합니다. 색상을 저장하는 Back Buffer와 별도 리소스입니다. 이번 일반적인 투영에서는 Near가 0, Far가 1에 대응하며 가까운 표면의 값이 더 작습니다. 깊이는 보통 World의 거리 그 자체나 선형 거리 값이 아닙니다.\n\n```cpp\ndepthDesc.DepthEnable = TRUE;\ndepthDesc.DepthWriteMask = D3D11_DEPTH_WRITE_MASK_ALL;\ndepthDesc.DepthFunc = D3D11_COMPARISON_LESS;\n```\n\n새 표면의 깊이가 저장된 값보다 작으면 검사에 통과하고 색상·깊이를 기록합니다. 따라서 뒤의 물체를 나중에 그려도 앞 물체를 덮지 못합니다. 한 큐브 자체에서도 앞면이 뒷면에 덮이지 않게 해 줍니다. 이번에는 앞뒤 면 제거를 끈 CULL_NONE을 유지해 깊이 검사의 효과를 확인합니다.\n\nDepthClipEnable은 범위 밖 도형을 자르는 옵션이며 이 깊이 비교와 별개입니다.\n\n## E. 개념과 DX11 객체를 연결하기\n\n| 개념 | 생성 또는 계산 | 연결·실행 |\n| --- | --- | --- |\n| 원본 메시 | CreateBuffer: Vertex Buffer | IASetVertexBuffers |\n| 삼각형 연결 순서 | CreateBuffer: Index Buffer | IASetIndexBuffer, DrawIndexed |\n| 카메라 기준 변환 | XMMatrixLookAtLH | 상수 버퍼를 통해 VS에 적용 |\n| 원근 투영 | XMMatrixPerspectiveFovLH | 같은 상수 버퍼로 VS에 적용 |\n| 깊이 저장 공간 | CreateTexture2D, CreateDepthStencilView | OMSetRenderTargets의 세 번째 인자 |\n| 깊이 비교 규칙 | CreateDepthStencilState | OMSetDepthStencilState |\n\n깊이 텍스처는 `D32_FLOAT`, 샘플 수 1입니다. DSV는 그 텍스처를 깊이 출력 대상으로 접근하는 View입니다. 깊이 저장 공간과 비교 규칙은 서로 다른 객체입니다. D32_FLOAT에는 스텐실 성분이 없으며 이번에는 스텐실을 사용하지 않습니다.\n\n## F. 한 프레임에서 달라진 처리\n\n```text\n키 입력 → 카메라·큐브 상태 갱신\n색상 버퍼 지우기\n깊이 버퍼를 1로 지우기\nRTV와 DSV 연결, 깊이 규칙 연결\nVB·IB·셰이더·상수 버퍼 연결\n물체 0의 행렬·색상 전송 → DrawIndexed\n물체 1의 행렬·색상 전송 → DrawIndexed\nPresent\n```\n\n`ClearDepthStencilView(dsv, D3D11_CLEAR_DEPTH, 1.0f, 0)`의 1은 가장 먼 초기 깊이입니다. 마지막 0은 스텐실 값 인자지만 이번 Clear 플래그에서는 스텐실을 지우지 않습니다. 이전 프레임의 깊이가 남지 않도록 매 프레임 초기화합니다.\n\n두 큐브는 동일한 VB·IB·VS·PS를 공유합니다. 각 Draw 전에 상수 버퍼의 행렬과 tint만 바꿉니다. 물체마다 메시나 셰이더를 복제할 필요가 없다는 것을 보여주는 작은 예입니다. 인스턴싱으로 한 Draw에 묶는 것은 이후 내용입니다.\n\n## G. 창 크기 변경과 입력 처리\n\n크기 변경 시 출력 연결을 해제하고 기존 RTV·DSV 참조를 놓은 뒤 색상 버퍼와 깊이 버퍼를 새 크기에 맞춥니다. Projection의 aspect도 새 창 크기로 계산합니다. 색상과 깊이 대상의 크기·샘플 수가 맞아야 합니다.\n\nWASD는 누르고 있는 상태를 매 프레임 읽습니다. Tab/O/Space는 누른 순간만 처리합니다. 이를 구분하지 않으면 한 번 누르는 동안 매 프레임 옵션이 반전됩니다. 포커스를 잃으면 키 상태를 비웁니다.\n\n## 코드 읽는 순서\n\n1. Cube.h [큐브 A]: 24정점과 36인덱스.\n2. Camera.h [큐브 B~F]: 상태, View, Projection, 최종 행렬.\n3. Cube.hlsl [큐브 G]: 행렬 적용과 색상 전달.\n4. Main.cpp [큐브 H~K]: DSV·깊이 규칙·Index Buffer·상수 버퍼 생성.\n5. Main.cpp [큐브 L~M]과 8단계: 입력, Clear, 연결, 물체별 DrawIndexed.\n\nSmokeCheck.*는 자동 검증 전용이므로 처음에는 건너뛰어도 됩니다.\n\n## 검증\n\n2026년 11월 26일 Debug 전체 테스트 9개, Release의 실습 테스트 2개, 하드웨어 GPU의 Debug Layer 120프레임 실행이 통과했습니다. 이 노트와 실습 README는 같은 구현을 설명하며, 사이트에서 관련 코드와 원본 문서로 이동할 수 있습니다.\n\n```powershell\npowershell -ExecutionPolicy Bypass -File .\\build.ps1 -Target CubeCamera -Test\n```\n\nCPU 테스트는 인덱스 범위·삼각형 방향, 카메라 위치의 View 원점 변환, Near/Far 깊이 범위, 거리에 따른 축소와 화면 비율, 시간 기준 조작·자동 회전·리셋을 확인합니다.\n\n120프레임 WARP 검증은 키 메시지로 깊이·순서·카메라를 조작하고 실제 이미지를 읽습니다. 깊이가 켜진 서로 다른 그리기 순서의 픽셀 일치, 깊이를 끄면 달라지는 겹침, 카메라 변경, 1200×600 크기 변경을 검사합니다. 일반 실행에서는 화면 읽기나 이미지 저장을 하지 않습니다.\n\n캡처는 `build/Debug/lesson04/frame-0.bmp`부터 1,2,3,4,34,64,94,105,114,119번 프레임입니다. 특히 0/1은 깊이 ON의 순서 비교, 2/3은 깊이 OFF의 순서 비교입니다.\n\n## 공식 참고\n\n- [View 행렬: XMMatrixLookAtLH](https://learn.microsoft.com/en-us/windows/win32/api/directxmath/nf-directxmath-xmmatrixlookatlh)\n- [원근 투영: XMMatrixPerspectiveFovLH](https://learn.microsoft.com/en-us/windows/win32/api/directxmath/nf-directxmath-xmmatrixperspectivefovlh)\n- [깊이·스텐실 구성](https://learn.microsoft.com/en-us/windows/win32/direct3d11/d3d10-graphics-programming-guide-depth-stencil)\n- [깊이 버퍼 초기화](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/nf-d3d11-id3d11devicecontext-cleardepthstencilview)\n\n다음에는 UV·텍스처 또는 법선·조명을 한 가지씩 추가합니다. 이번 실습에서는 조작 가능한 3D 장면과 가림 처리가 어떻게 연결되는지 먼저 설명할 수 있으면 됩니다.\n",
      "updatedAt": "2026-11-30T23:56:44.000Z",
      "source": "repository",
      "order": 23,
      "documentPath": "docs/learning/23-cube-camera.md",
      "codePaths": [
        "Samples/04_CubeCamera/README.md",
        "Samples/04_CubeCamera/Cube.h",
        "Samples/04_CubeCamera/Camera.h",
        "Samples/04_CubeCamera/Cube.hlsl",
        "Samples/04_CubeCamera/Main.cpp",
        "Samples/04_CubeCamera/SmokeCheck.cpp",
        "tests/CubeCameraTests.cpp"
      ]
    },
    {
      "id": "git-textured-cube",
      "title": "24 · 실습 05: UV·텍스처·SRV·Sampler",
      "category": "DirectX 11",
      "status": "학습 중",
      "tags": [
        "실습 05",
        "UV",
        "텍스처",
        "SRV",
        "Sampler"
      ],
      "body": "# 실습 05: 큐브에 텍스처 입히기\n\n실습 04의 카메라·원근 투영·깊이 검사를 유지하고 **UV 좌표와 텍스처 읽기**를 추가합니다. 정점 색상으로만 표현하던 표면에서, Pixel Shader가 이미지의 색상을 읽어 출력하도록 확장합니다.\n\n## 실행과 조작\n\n```powershell\npowershell -ExecutionPolicy Bypass -File .\\build.ps1 -Target TexturedCube -Run\n```\n\n실행 파일은 `build/Debug/TexturedCube.exe`입니다. 체크무늬와 모서리 표시색이 있는 큐브 두 개가 보입니다.\n\n| 키 | 동작 |\n| --- | --- |\n| T | 텍스처 표시 켜기·끄기 |\n| F | Point / Linear 필터 전환 |\n| U | UV 범위를 0~1 / 0~4로 전환 |\n| B | Wrap 반복 / Clamp 끝 고정 전환 |\n| WASD, E/Q | 이전 실습과 같은 Orbit 카메라 조작 |\n| 방향키, Space | 주황 큐브 회전 / 자동 회전 |\n| Tab, O | 깊이 검사 / 그리는 순서 변경 |\n| R / Esc | 전체 초기화 / 종료 |\n\n제목 표시줄에서 Texture, Filter, Repeat, Address, Depth의 현재 상태를 확인합니다. 시작은 텍스처 ON, Point, 반복 1, Wrap입니다.\n\n## 먼저 비교할 것\n\n1. T를 눌러 기존 정점 색상과 텍스처 적용 결과를 비교합니다.\n2. 다시 T를 켜고 E로 가까이 가서 F로 체크무늬 경계를 비교합니다.\n3. R로 초기화하고 U를 누릅니다. 각 면에 이미지가 가로·세로 네 번씩 반복됩니다.\n4. 그 상태에서 B를 누릅니다. 반복 대신 0~1 밖에서 경계 색상이 늘어납니다.\n5. 다시 B와 F를 바꿔 주소 처리와 필터링이 서로 다른 규칙임을 봅니다.\n\n## A. UV는 무엇인가?\n\n위치는 '물체의 점이 어디 있는가', UV는 '그 점에 이미지의 어느 위치를 붙일까'를 나타냅니다. 이번 이미지에서 u는 왼쪽→오른쪽, v는 위→아래 방향입니다.\n\n```text\nUV (0,0) ───────── (1,0)\n   │     이미지       │\nUV (0,1) ───────── (1,1)\n```\n\nUV는 화면 픽셀 번호가 아닙니다. 0~1을 이미지 전체에 대응시킨 정규화 좌표로 사용합니다. 1을 넘는 좌표도 사용할 수 있고, 그때 Wrap/Clamp 같은 주소 규칙이 적용됩니다.\n\nVertex에 u/v를 추가해 이제 float 8개, 32바이트입니다. POSITION은 바이트 0, COLOR는 12, TEXCOORD는 24에서 시작합니다. Input Layout의 설명 개수도 2에서 3으로 바뀝니다. 정점 수 24, 인덱스 수 36은 그대로입니다.\n\n```cpp\nstruct Vertex {\n    float x, y, z;\n    float r, g, b;\n    float u, v;\n};\n```\n\n면마다 UV를 (0,0)~(1,1)로 배치합니다. 큐브의 같은 위치라도 면마다 이미지 방향이 다를 수 있으므로 정점을 나눕니다.\n\n## B. 텍스처는 어디에서 오나?\n\n이번에는 TextureData.h에서 **64×64 RGBA 픽셀 배열**을 직접 만듭니다. 8×8 칸의 체크무늬와 네 모서리의 방향 표시색입니다. PNG/JPEG 파일 읽기는 이후에 추가할 수 있습니다. 지금은 픽셀 데이터가 GPU에 전달되는 과정에 집중합니다.\n\n텍스처의 한 원소를 texel이라고 합니다. 화면의 한 픽셀과 텍스처의 한 texel은 같은 단위가 아닙니다. 카메라 거리와 필터에 따라 화면 한 픽셀이 여러 texel의 영향을 받을 수 있습니다.\n\n각 texel은 R/G/B/A 한 바이트씩 4바이트입니다. CPU 배열은 행마다 빈 공간 없이 저장하므로:\n\n```text\n한 행의 바이트 간격 = 64 × 4 = 256\n전체 크기 = 64 × 64 × 4 = 16,384바이트\n```\n\n이 간격을 CreateTexture2D 초기 데이터의 SysMemPitch에 지정합니다. 일반적으로 행 간격에는 padding이 포함될 수 있으므로 항상 가로×픽셀크기라고 가정하면 안 됩니다. 이번에 만든 CPU 배열만 그 식을 만족합니다.\n\n## C. Texture2D, SRV, Sampler의 역할\n\n| 대상 | 역할 | 생성 |\n| --- | --- | --- |\n| Texture2D | 이미지 데이터를 저장하는 GPU 리소스 | CreateTexture2D |\n| Shader Resource View, SRV | 셰이더가 리소스를 읽는 접근 방식 | CreateShaderResourceView |\n| Sampler State | UV에서 색을 읽을 때 사용할 필터·주소 규칙 | CreateSamplerState |\n\n세 대상을 구분합니다. 텍스처 객체를 만들었다고 셰이더가 자동으로 읽지는 않습니다. SRV와 Sampler를 사용할 셰이더 단계에 연결해야 합니다.\n\n이번 텍스처는 IMMUTABLE, R8G8B8A8_UNORM, MipLevels=1, BindFlags=SHADER_RESOURCE입니다. 밉맵과 색 공간 관리를 포함하는 이미지 처리 파이프라인은 아직 추가하지 않았습니다. SRV는 원본 텍스처의 참조를 유지하므로 생성 함수의 지역 texture 변수가 사라져도 리소스가 유지됩니다.\n\n## D. 필터링과 주소 규칙\n\nPoint는 가까운 texel을 선택하고, Linear는 같은 밉 레벨에서 주변 texel을 보간합니다. 가까이서 경계를 비교하면 차이가 잘 보입니다. 이번에는 밉 레벨이 하나이므로 멀리서 보이는 앨리어싱까지 완전히 해결하지는 않습니다.\n\nWrap은 정규화 좌표 0~1 구간을 반복하고 Clamp는 바깥 좌표를 경계에 고정합니다. U를 눌러 UV에 4를 곱하면:\n\n- Wrap: 이미지 전체가 가로·세로 네 번씩, 총 4×4 타일로 반복됩니다.\n- Clamp: 이미지가 처음 나타나는 영역 바깥에서 마지막 행·열의 색상이 늘어납니다.\n\n이미지 한 장 안에는 이미 8×8 체크무늬가 있습니다. 이미지 반복 수와 체크무늬 칸 수는 서로 다릅니다. Point/Linear × Wrap/Clamp의 네 샘플러를 초기화 때 한 번씩 만들고, 선택한 것을 연결합니다.\n\n## E. CPU에서 PS에 연결하기\n\n```cpp\ncontext->PSSetShaderResources(0, 1, texture.view.GetAddressOf());\ncontext->PSSetSamplers(0, 1, samplerAddress);\ncontext->PSSetConstantBuffers(1, 1, textureOptionsBuffer.GetAddressOf());\n```\n\n각 호출은 시작 슬롯, 개수, 객체 포인터 배열을 입력받습니다. void 반환이며 Context의 연결 상태를 바꿉니다. 현재 실제 samplerAddress는 선택된 texture.samplers 항목의 GetAddressOf()입니다.\n\n| HLSL | C++ 연결 | 의미 |\n| --- | --- | --- |\n| Texture2D : register(t0) | PSSetShaderResources의 슬롯 0 | 읽을 이미지의 SRV |\n| SamplerState : register(s0) | PSSetSamplers의 슬롯 0 | 읽는 규칙 |\n| cbuffer : register(b1) | PSSetConstantBuffers의 슬롯 1 | 표시 여부와 UV 반복 수 |\n| 행렬용 cbuffer b0 | VSSetConstantBuffers의 슬롯 0 | 이전과 같은 물체 변환 |\n\nt0/s0/b0는 숫자 0이 같아도 종류가 다른 슬롯입니다. VS의 b0와 PS의 b1도 어느 셰이더 단계인지 확인합니다. 행렬·색상의 80바이트 버퍼는 그대로 유지하고, PS용 옵션 16바이트를 별도로 추가했습니다.\n\n## F. 셰이더에서 색상 읽기\n\nVS는 위치 변환과 함께 입력 UV를 출력합니다. 래스터화 단계에서 원근을 고려해 보간된 UV가 PS에 도착합니다.\n\n```hlsl\nfloat3 sampled = checkerTexture.Sample(surfaceSampler, input.uv * uvRepeat).rgb;\nreturn float4(sampled * input.color, 1.0);\n```\n\nSample이 UV와 샘플러를 이용해 색상을 읽습니다. 그 결과에 기존 면 색상과 물체 색상을 곱하므로 주황·파랑 구분과 면별 밝기가 유지됩니다. 텍스처를 끄면 input.color만 출력합니다. 법선이나 실제 광원 계산은 아직 없습니다.\n\n## 한 프레임 흐름\n\n```text\n키 입력 → 카메라·물체 상태와 텍스처 옵션 갱신\nPS 옵션 버퍼에 표시 여부·UV 반복 수 복사\nRTV/DSV, VB/IB, 셰이더 연결\nPS에 SRV(t0)·Sampler(s0)·옵션(b1) 연결\n물체별 행렬·색상(b0) 갱신 → DrawIndexed\nPresent\n```\n\n## 읽는 순서\n\n1. Cube.h [텍스처 A]: 위치·색상과 별개의 UV.\n2. TextureData.h [텍스처 B~C]: CPU 이미지 배열과 옵션.\n3. Cube.hlsl [텍스처 F~G]: UV 전달, Sample, 최종 색상.\n4. TextureResources.cpp [텍스처 D~E]: Texture2D·SRV·Sampler 생성.\n5. Main.cpp [텍스처 H~J]: 버퍼 생성, Input Layout 확장, PS 연결.\n\nCamera.h는 실습 04의 카메라·변환 코드를 유지했습니다. SmokeCheck.*는 검증 전용이므로 처음에는 건너뛰어도 됩니다.\n\n## 검증\n\n2026년 11월 30일 Debug 전체 테스트 11개, Release의 새 실습 테스트 2개, 하드웨어 GPU의 Debug Layer 130프레임 실행을 통과했습니다. 홈페이지에서 관련 코드와 원본 문서로 이동할 수 있습니다.\n\n```powershell\npowershell -ExecutionPolicy Bypass -File .\\build.ps1 -Target TexturedCube -Test\n```\n\nCPU 테스트는 UV 배치, 32바이트 정점과 16바이트 옵션, 이미지 크기·행 간격·체크무늬·모서리 색, 토글과 리셋을 확인합니다. 카메라·인덱스 검증도 유지했습니다.\n\n130프레임 WARP 검증은 실제 GPU 출력을 읽습니다. 텍스처 켜기·끄기·복귀, Point→Linear, UV 반복, Wrap→Clamp 변경 시의 이미지 차이를 검사합니다. 깊이 ON의 그리는 순서 독립성, 깊이 OFF의 겹침 차이, 카메라 조작, 1200×600 크기 변경도 확인합니다. 일반 실행에서는 화면을 읽거나 저장하지 않습니다.\n\n`build/Debug/lesson05/frame-0.bmp`가 기본 화면, 5가 텍스처 OFF, 6이 ON 복귀, 7이 Linear, 8이 반복 4, 9가 Clamp, 11이 초기화입니다. 44·74·104는 카메라 조작, 115·124·129는 크기 변경과 회전·리셋 확인입니다.\n\n## 공식 참고\n\n- [텍스처 초기 데이터와 SysMemPitch](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/ns-d3d11-d3d11_subresource_data)\n- [PSSetShaderResources](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/nf-d3d11-id3d11devicecontext-pssetshaderresources)\n- [Sampler State](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/nn-d3d11-id3d11samplerstate)\n- [HLSL Sample](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dx-graphics-hlsl-to-sample)\n\n이 실습을 마치면 '정점의 UV → 보간된 UV → 텍스처 읽기 → 최종 픽셀 색'을 자신의 말로 설명하는 것이 목표입니다. 다음에는 법선·광원을 이용해 직접 정한 면 밝기를 실제 조명 계산으로 확장할 수 있습니다.\n\n## 추가 학습: UV는 어떤 비율로 보간될까?\n\n2026년 12월 1일 추가한 [노트 37](37-barycentric-coordinates.md)에서 Edge Function으로 화면상의 가중치를 구하고, [노트 38](38-perspective-correct-interpolation.md)에서 클립 w를 반영해 원근 보정하는 공식을 유도합니다. Cube.hlsl의 output.uv=input.uv와 PS의 Sample 사이에 이 GPU 보간 처리가 있습니다. 노트 38에는 noperspective로 비교하는 수동 실험과 기본 설정으로 되돌리는 순서도 정리했습니다. 텍스처 필터의 Linear와 HLSL 보간 지정자 linear는 서로 다른 설정입니다.\n",
      "updatedAt": "2026-11-30T23:56:44.000Z",
      "source": "repository",
      "order": 24,
      "documentPath": "docs/learning/24-textured-cube.md",
      "codePaths": [
        "Samples/05_TexturedCube/README.md",
        "Samples/05_TexturedCube/Cube.h",
        "Samples/05_TexturedCube/TextureData.h",
        "Samples/05_TexturedCube/TextureResources.cpp",
        "Samples/05_TexturedCube/Cube.hlsl",
        "Samples/05_TexturedCube/Main.cpp",
        "tests/TextureTests.cpp"
      ]
    },
    {
      "id": "git-read-notes-in-other-chat",
      "title": "25 · 다른 채팅에 학습 노트 원문 전달하기",
      "category": "그래픽스 기초",
      "status": "학습 중",
      "tags": [
        "학습 방법",
        "Markdown",
        "Git 원본",
        "자료 전달"
      ],
      "body": "# 다른 채팅에 학습 노트 원문 전달하기\n\n2026년 11월 30일 첨부 자료에는 DX11 함수 사전 뒤에 '이 홈페이지의 내용을 다른 채팅에서도 읽게 하고 싶다'는 질문이 있다. 이 노트는 현재 렌더링 노트 홈페이지에 실제로 구현된 기능을 기준으로 원문을 전달하는 절차를 정리한다.\n\n## 가장 간단한 방법: Markdown 내보내기\n\n1. 로그인한 상태로 렌더링 노트 홈페이지를 연다.\n2. 설명을 듣고 싶은 노트를 선택한다.\n3. 노트 상단의 다운로드 아이콘, **Markdown 내보내기**를 누른다.\n4. 받은 .md 파일을 다른 채팅에 첨부한다.\n5. 아래처럼 설명 범위를 지정한다.\n\n```text\n첨부한 실습 노트를 기준으로 설명해줘.\n나는 DX11 초보자이고, 함수 이름·입력·출력부터 이해하고 싶어.\n우선 UV → Texture2D → SRV → Sampler → Pixel Shader 순서로 알려줘.\n```\n\n이 기능은 홈페이지에 이미 있는 개별 노트 내보내기다. 다른 채팅에서 홈페이지에 직접 접근하지 못하더라도, 전달받은 파일을 읽을 수 있는 환경이면 그 파일을 기준으로 설명할 수 있다. 사이트 공개 범위를 바꿀 필요는 없다.\n\n## Git 관리 원본을 사용하는 방법\n\n학습 노트의 원본 Markdown은 GitHub 저장소의 main 브랜치 아래 docs/learning에 있다. 홈페이지에서 Git 관리 노트의 **Markdown 원본**을 누르면 해당 노트를 반영한 정확한 커밋의 파일로 이동한다.\n\n관련 코드는 노트의 코드 링크로 확인한다. 저장소 링크는 https://github.com/YooGillJong/- 이며, 실습 05는 Samples/05_TexturedCube다. 다른 채팅에 저장소를 읽는 연결 도구와 필요한 접근 권한이 있으면 원본을 읽는 경로로 사용할 수 있다. 링크를 전달했다는 사실만으로 그 도구나 권한이 생기는 것은 아니다.\n\n## 본문을 복사해도 된다\n\n짧은 설명은 필요한 부분을 복사해 붙여 넣을 수 있다. '실습 05의 PSSetShaderResources 부분', 'TextureResources.cpp에서 이 함수가 받는 인자'처럼 맥락을 함께 적으면 코드와 연결하기 쉽다. 코드 자체를 설명받으려면 해당 .cpp/.h/.hlsl 파일이나 함수도 함께 전달한다.\n\n## 어디까지 연결되는가?\n\n- .md 첨부와 본문 복사는 전달 시점의 사본이다. 이후 홈페이지를 수정해도 사본은 자동으로 바뀌지 않는다.\n- Git 관리 원본 링크는 커밋에 고정되어 있으므로 설명 당시 코드와 대조하기 좋다.\n- 홈페이지의 개인 노트는 D1에 저장되고, Git 관리 노트와 별개다. 개인 노트를 보내려면 그 노트를 선택해 내보낸다.\n- 엔진·노트 원본은 main, 홈페이지 소스 사본은 site-notes 브랜치에 있다. 같은 내용을 가리키도록 게시 과정에서 동기화한다.\n- 이 과정은 학습 자료를 전달하는 절차다. 두 채팅 원문을 합치거나 실시간으로 동기화하는 기능은 아니다.\n\n홈페이지에 로그인한 브라우저와 다른 채팅의 웹 접근 도구는 서로 다른 접근 경로일 수 있다. 첨부 자료에 나온 공개 설정 변경·특정 모드 전환 절차는 여기서 수행하지 않았다. 현재 홈페이지의 소유자 전용 접근 범위는 유지한다.\n\n## 지금 읽을 자료\n\n노트 22는 함수·변수 이름과 입력·출력 사전, 노트 23은 큐브·카메라·깊이 버퍼, 노트 24는 UV·텍스처·SRV·Sampler 실습이다. 하나씩 내보내 설명을 이어가면 된다. 앞으로 다른 대화에서 새로 배운 내용을 이 작업에 붙여 넣거나 첨부하면 현재 코드와 비교해 노트에 반영할 수 있다.\n",
      "updatedAt": "2026-11-30T23:56:44.000Z",
      "source": "repository",
      "order": 25,
      "documentPath": "docs/learning/25-read-notes-in-other-chat.md",
      "codePaths": [
        "docs/SITE-SYNC.md",
        "tools/sync-study-site.mjs"
      ]
    },
    {
      "id": "git-lesson-06-lighting",
      "title": "26 · 실습 06: 법선과 기본 조명",
      "category": "DirectX 11",
      "status": "학습 중",
      "tags": [
        "실습 06",
        "DX11",
        "lighting"
      ],
      "body": "# 실습 06: 법선과 기본 조명\n\n표면의 방향인 법선 N과 표면에서 광원으로 향하는 단위 방향 L의 내적을 이용해 밝기를 계산합니다. dot(N,L)이 음수면 0으로 제한하고 환경광을 더합니다. 지금까지 직접 정한 면별 밝기를 셰이더의 계산으로 바꿉니다.\n\n## 실행\n\n```powershell\npowershell -ExecutionPolicy Bypass -File .\\build.ps1 -Target LightingLab -Run\n```\n\n실행 파일은 build/Debug/LightingLab.exe입니다. F1에서 전체 조작법을 확인합니다. L: 조명 켜기·끄기, N: 법선 색상 표시, T: 텍스처, Space: 물체 회전\n\n## 이번에 이해할 흐름\n\n```text\nCPU World와 inverse-transpose 계산 → 상수 버퍼 → VS 법선 변환 → PS 보간 법선 normalize → Lambert diffuse + ambient\n```\n\n## 직접 확인\n\n1. L을 꺼서 조명 전의 기본 색상을 확인합니다.\n2. L을 켜고 Space로 물체를 회전시킵니다. 같은 광원 아래에서 표면 방향에 따라 밝기가 바뀝니다.\n3. N으로 World 법선을 RGB로 표시합니다. 색은 위치가 아니라 방향을 나타냅니다.\n\n## 코드와 DX11 연결\n\nVS/PS 상수 버퍼 b0에는 카메라·광원·옵션, VS b1에는 World·법선 행렬·색상을 전달합니다. float3 NORMAL은 Vertex의 바이트 12에서 읽습니다. diffuse=saturate(dot(normalize(N), normalize(-lightDirection)))이며 lightDirection은 빛이 진행하는 방향입니다.\n\n## 읽는 순서\n\n1. Samples/06_Lighting/Scene.hlsl\n2. Samples/Progressive/Types.h\n\nMain.cpp는 단계 번호로 공통 실행부를 여는 진입점입니다. Samples/Progressive/Lesson.cpp는 Win32 입력·실행 루프·검증, Renderer.cpp는 pass 연결과 Draw를 담당합니다. 처음에는 위의 해당 기능 코드와 Renderer의 관련 분기만 읽습니다. 06~15는 같은 호스트와 HLSL을 공유하며 번호에 따라 후속 기능을 활성화합니다. 01~05는 독립된 기존 코드로 유지합니다.\n\n## 검증\n\n```powershell\npowershell -ExecutionPolicy Bypass -File .\\build.ps1 -Target LightingLab -Test\n```\n\n역전치 법선과 변환한 접선의 직교, 0 배율 거절, 실제 조명·법선 모드의 픽셀 변화를 확인합니다.\n\n스모크는 64프레임 동안 키 메시지로 기능을 전환하고 실제 화면을 읽어 비교합니다. 결과는 build/Debug/course/reports/lesson06-warp.json, 화면은 course/captures에 기록합니다. 실제 GPU 실행은 --warp 없이 --smoke-test를 사용하며 -gpu 파일로 분리합니다.\n\n## 범위와 한계\n\n방향광 한 개와 환경광입니다. PBR·반사광·감마 보정은 포함하지 않습니다. 비균등 확대에서는 법선에 World를 그대로 쓰지 않고 역행렬의 전치를 사용합니다. 0 배율은 역행렬을 만들 수 없어 오류로 거절합니다.\n\n## 이해 확인\n\n법선은 위치와 어떻게 다른가? 왜 PS에서 다시 normalize하는가?\n\n이전: 실습 05 텍스처 큐브. 다음: 실습 7 마우스와 WASD 자유 이동 카메라.\n",
      "updatedAt": "2026-11-30T23:56:44.000Z",
      "source": "repository",
      "order": 26,
      "documentPath": "docs/learning/26-lighting.md",
      "codePaths": [
        "Samples/06_Lighting/Main.cpp",
        "Samples/06_Lighting/README.md",
        "Samples/06_Lighting/Scene.hlsl",
        "Samples/Progressive/Types.h"
      ]
    },
    {
      "id": "git-lesson-07-free-camera",
      "title": "27 · 실습 07: 마우스와 WASD 자유 이동 카메라",
      "category": "DirectX 11",
      "status": "학습 중",
      "tags": [
        "실습 07",
        "DX11",
        "free-camera"
      ],
      "body": "# 실습 07: 마우스와 WASD 자유 이동 카메라\n\nOrbit 목표점을 제거하고 카메라 World 위치와 yaw/pitch로 시선을 표현합니다. View 행렬은 World를 카메라 기준으로 바꿉니다. 물체 정점을 움직여 카메라를 흉내 내는 과정과 구분합니다.\n\n## 실행\n\n```powershell\npowershell -ExecutionPolicy Bypass -File .\\build.ps1 -Target FreeCameraLab -Run\n```\n\n실행 파일은 build/Debug/FreeCameraLab.exe입니다. F1에서 전체 조작법을 확인합니다. 마우스 오른쪽 버튼+이동: 시점, WASD: 전후좌우, Q/E: World 아래/위, Shift: 빠르게, R: 초기화\n\n## 이번에 이해할 흐름\n\n```text\nWin32 Raw Input → yaw/pitch → forward/right 벡터 → 정규화한 이동 × dt → XMMatrixLookToLH → ViewProjection\n```\n\n## 직접 확인\n\n1. 오른쪽 버튼을 누르고 시선을 돌립니다. 버튼을 놓으면 커서가 복귀합니다.\n2. W로 보는 방향을 따라 이동하고 Q/E로 World 높이를 바꿉니다.\n3. W+D를 눌러도 대각선 속도가 증가하지 않는지 확인합니다. 다른 창으로 전환해 키가 붙잡히지 않는지 봅니다.\n\n## 코드와 DX11 연결\n\nRegisterRawInputDevices와 WM_INPUT에서 상대 마우스 이동량을 읽습니다. SetCapture·ClipCursor·ShowCursor는 오른쪽 버튼을 누르는 동안만 사용하며 포커스 이탈·창 닫기에서 복원합니다. XMMatrixLookToLH는 카메라 위치·보는 방향·Up을 입력받습니다.\n\n## 읽는 순서\n\n1. Samples/07_FreeCamera/FreeCamera.h\n2. Samples/Progressive/Lesson.cpp\n\nMain.cpp는 단계 번호로 공통 실행부를 여는 진입점입니다. Samples/Progressive/Lesson.cpp는 Win32 입력·실행 루프·검증, Renderer.cpp는 pass 연결과 Draw를 담당합니다. 처음에는 위의 해당 기능 코드와 Renderer의 관련 분기만 읽습니다. 06~15는 같은 호스트와 HLSL을 공유하며 번호에 따라 후속 기능을 활성화합니다. 01~05는 독립된 기존 코드로 유지합니다.\n\n## 검증\n\n```powershell\npowershell -ExecutionPolicy Bypass -File .\\build.ps1 -Target FreeCameraLab -Test\n```\n\n시간 기준 이동, yaw/pitch 한계, 실제 W 입력 전후 화면 변화와 창 크기 변경을 확인합니다. 자동 테스트는 실제 마우스 장치를 움직이지 않으므로 Raw Input·포커스 조작은 직접 확인할 항목입니다.\n\n스모크는 64프레임 동안 키 메시지로 기능을 전환하고 실제 화면을 읽어 비교합니다. 결과는 build/Debug/course/reports/lesson07-warp.json, 화면은 course/captures에 기록합니다. 실제 GPU 실행은 --warp 없이 --smoke-test를 사용하며 -gpu 파일로 분리합니다.\n\n## 범위와 한계\n\n카메라 충돌·중력은 없습니다. pitch는 ±1.5라디안으로 제한해 Up과 시선의 평행을 피합니다. W 이동은 시선의 높이 방향도 포함합니다.\n\n## 이해 확인\n\n카메라 위치가 바뀌어도 Scene의 World 위치가 유지되는 이유는 무엇인가?\n\n이전: 실습 6 법선과 기본 조명. 다음: 실습 8 OBJ 모델과 PPM 이미지 파일 읽기.\n",
      "updatedAt": "2026-11-30T23:56:44.000Z",
      "source": "repository",
      "order": 27,
      "documentPath": "docs/learning/27-free-camera.md",
      "codePaths": [
        "Samples/07_FreeCamera/Main.cpp",
        "Samples/07_FreeCamera/README.md",
        "Samples/07_FreeCamera/FreeCamera.h",
        "Samples/Progressive/Lesson.cpp"
      ]
    },
    {
      "id": "git-lesson-08-asset-loading",
      "title": "28 · 실습 08: OBJ 모델과 PPM 이미지 파일 읽기",
      "category": "DirectX 11",
      "status": "학습 중",
      "tags": [
        "실습 08",
        "DX11",
        "asset-loading"
      ],
      "body": "# 실습 08: OBJ 모델과 PPM 이미지 파일 읽기\n\n파일 바이트를 해석해 CPU의 Mesh와 Image를 만들고, 이후 GPU 버퍼·Texture2D를 생성합니다. 파일을 읽는 일과 GPU에 올리는 일을 분리합니다. 예제는 직접 작성한 피라미드 모델과 줄무늬 이미지입니다.\n\n## 실행\n\n```powershell\npowershell -ExecutionPolicy Bypass -File .\\build.ps1 -Target AssetLoadingLab -Run\n```\n\n실행 파일은 build/Debug/AssetLoadingLab.exe입니다. F1에서 전체 조작법을 확인합니다. T: 파일 텍스처 켜기·끄기, L: 조명, 07번 카메라 조작 유지\n\n## 이번에 이해할 흐름\n\n```text\nOBJ/PPM 파일 → 파서 → CPU Mesh/Image → UploadMesh/UploadImage → VB/IB/SRV → Draw\n```\n\n## 직접 확인\n\n1. 주황 큐브가 파일에서 읽은 피라미드로 바뀌는 것을 확인합니다.\n2. Assets의 원본 모델이나 색상을 바꾸고 다시 빌드하면 실행 폴더로 복사됩니다.\n3. 없는 인덱스·잘린 PPM 같은 잘못된 파일은 오류로 처리되는지 CPU 테스트를 읽습니다.\n\n## 코드와 DX11 연결\n\nOBJ의 v/vt/vn/f를 읽으며 양수·음수 인덱스를 지원합니다. 법선이 없으면 삼각형의 두 변을 외적해 만듭니다. 볼록 다각형은 fan으로 삼각형화합니다. PPM은 P3 헤더·크기·최대값·RGB를 읽어 RGBA 8비트로 바꿉니다. UV의 v는 이미지 원점에 맞춰 1-v로 변환합니다.\n\n## 읽는 순서\n\n1. Samples/08_AssetLoading/AssetLoader.h\n2. Samples/08_AssetLoading/AssetLoader.cpp\n3. Samples/08_AssetLoading/Assets/model.obj\n4. Samples/08_AssetLoading/Assets/albedo.ppm\n\nMain.cpp는 단계 번호로 공통 실행부를 여는 진입점입니다. Samples/Progressive/Lesson.cpp는 Win32 입력·실행 루프·검증, Renderer.cpp는 pass 연결과 Draw를 담당합니다. 처음에는 위의 해당 기능 코드와 Renderer의 관련 분기만 읽습니다. 06~15는 같은 호스트와 HLSL을 공유하며 번호에 따라 후속 기능을 활성화합니다. 01~05는 독립된 기존 코드로 유지합니다.\n\n## 검증\n\n```powershell\npowershell -ExecutionPolicy Bypass -File .\\build.ps1 -Target AssetLoadingLab -Test\n```\n\n실제 모델 18인덱스, 음수 인덱스, 이미지 크기와 범위, 잘못된 OBJ·PPM 거절, 로딩한 모델의 렌더링을 확인합니다.\n\n스모크는 64프레임 동안 키 메시지로 기능을 전환하고 실제 화면을 읽어 비교합니다. 결과는 build/Debug/course/reports/lesson08-warp.json, 화면은 course/captures에 기록합니다. 실제 GPU 실행은 --warp 없이 --smoke-test를 사용하며 -gpu 파일로 분리합니다.\n\n## 범위와 한계\n\n교육용 OBJ와 ASCII PPM(P3) 범위입니다. glTF·FBX·MTL·오목 다각형·스키닝·PNG/JPEG 로더는 구현하지 않았습니다. 3D 파일 전체 규격을 지원하는 범용 importer라고 해석하지 않습니다.\n\n## 이해 확인\n\nCPU 파서가 성공한 것과 GPU 리소스 생성이 성공한 것은 어떻게 다른가?\n\n이전: 실습 7 마우스와 WASD 자유 이동 카메라. 다음: 실습 9 Scene·Transform과 부모/자식 관계.\n",
      "updatedAt": "2026-11-30T23:56:44.000Z",
      "source": "repository",
      "order": 28,
      "documentPath": "docs/learning/28-asset-loading.md",
      "codePaths": [
        "Samples/08_AssetLoading/Main.cpp",
        "Samples/08_AssetLoading/README.md",
        "Samples/08_AssetLoading/AssetLoader.h",
        "Samples/08_AssetLoading/AssetLoader.cpp",
        "Samples/08_AssetLoading/Assets/model.obj",
        "Samples/08_AssetLoading/Assets/albedo.ppm"
      ]
    },
    {
      "id": "git-lesson-09-scene-graph",
      "title": "29 · 실습 09: Scene·Transform과 부모/자식 관계",
      "category": "DirectX 11",
      "status": "학습 중",
      "tags": [
        "실습 09",
        "DX11",
        "scene-graph"
      ],
      "body": "# 실습 09: Scene·Transform과 부모/자식 관계\n\nScene은 이름·메시 번호·재질 번호·Local Transform·부모 번호를 보관합니다. GPU 포인터는 Scene에 넣지 않습니다. 부모의 World 변환을 상속해 계층을 표현합니다.\n\n## 실행\n\n```powershell\npowershell -ExecutionPolicy Bypass -File .\\build.ps1 -Target SceneLab -Run\n```\n\n실행 파일은 build/Debug/SceneLab.exe입니다. F1에서 전체 조작법을 확인합니다. Tab: 물체 선택, 방향키: 선택한 물체의 Local x/y 이동, Space: 부모 모델 회전, R: 초기화\n\n## 이번에 이해할 흐름\n\n```text\nNode Local S×R×T → Local × ParentWorld → World 목록 → 렌더링 입력\n```\n\n## 직접 확인\n\n1. 피라미드 위 작은 큐브가 부모 모델의 자식인지 Scene.cpp에서 확인합니다.\n2. Tab으로 부모를 선택한 뒤 방향키로 옮겨 자식도 함께 움직이는지 봅니다.\n3. Space로 부모를 회전시키고 자식 Local 위치와 World 위치의 차이를 설명합니다.\n\n## 코드와 DX11 연결\n\nScene::worlds()는 CPU에서 계층 행렬을 계산합니다. 현재 노드보다 앞에 있는 부모만 허용해 순환을 거절합니다. 부모가 숨겨지면 자식의 visibility도 꺼집니다. Renderer가 이 결과를 상수 버퍼에 넣습니다.\n\n## 읽는 순서\n\n1. Samples/09_Scene/Scene.h\n2. Samples/09_Scene/Scene.cpp\n3. Samples/Progressive/Types.h\n\nMain.cpp는 단계 번호로 공통 실행부를 여는 진입점입니다. Samples/Progressive/Lesson.cpp는 Win32 입력·실행 루프·검증, Renderer.cpp는 pass 연결과 Draw를 담당합니다. 처음에는 위의 해당 기능 코드와 Renderer의 관련 분기만 읽습니다. 06~15는 같은 호스트와 HLSL을 공유하며 번호에 따라 후속 기능을 활성화합니다. 01~05는 독립된 기존 코드로 유지합니다.\n\n## 검증\n\n```powershell\npowershell -ExecutionPolicy Bypass -File .\\build.ps1 -Target SceneLab -Test\n```\n\n자식의 World 위치, 부모 visibility 상속, 잘못된 부모·순환 거절, 선택 노드 이동에 따른 화면 변화를 확인합니다.\n\n스모크는 64프레임 동안 키 메시지로 기능을 전환하고 실제 화면을 읽어 비교합니다. 결과는 build/Debug/course/reports/lesson09-warp.json, 화면은 course/captures에 기록합니다. 실제 GPU 실행은 --warp 없이 --smoke-test를 사용하며 -gpu 파일로 분리합니다.\n\n## 범위와 한계\n\n간단한 배열 기반 Scene입니다. ECS·편집기 UI·직렬화·안정적인 영구 Entity ID·노드 삭제/재부모화는 포함하지 않습니다. 생성 순서가 부모→자식이라는 제약을 명시합니다.\n\n## 이해 확인\n\n자식의 Local 위치를 그대로 두어도 부모가 움직이면 World 위치가 바뀌는 이유는?\n\n이전: 실습 8 OBJ 모델과 PPM 이미지 파일 읽기. 다음: 실습 10 메시·재질·GPU 자원 소유와 캐시.\n",
      "updatedAt": "2026-11-30T23:56:44.000Z",
      "source": "repository",
      "order": 29,
      "documentPath": "docs/learning/29-scene-graph.md",
      "codePaths": [
        "Samples/09_Scene/Main.cpp",
        "Samples/09_Scene/README.md",
        "Samples/09_Scene/Scene.h",
        "Samples/09_Scene/Scene.cpp",
        "Samples/Progressive/Types.h"
      ]
    },
    {
      "id": "git-lesson-10-resource-cache",
      "title": "30 · 실습 10: 메시·재질·GPU 자원 소유와 캐시",
      "category": "DirectX 11",
      "status": "학습 중",
      "tags": [
        "실습 10",
        "DX11",
        "resource-cache"
      ],
      "body": "# 실습 10: 메시·재질·GPU 자원 소유와 캐시\n\nScene의 데이터와 GPU 객체의 수명을 분리하고, 같은 key로 요청한 Mesh/Image를 한 번 업로드해 재사용합니다. Material은 색상과 텍스처 번호를 참조합니다.\n\n## 실행\n\n```powershell\npowershell -ExecutionPolicy Bypass -File .\\build.ps1 -Target ResourceLab -Run\n```\n\n실행 파일은 build/Debug/ResourceLab.exe입니다. F1에서 전체 조작법을 확인합니다. G: 같은 메시를 쓰는 물체 추가, K: GPU 자원 해제·재생성, 제목 표시줄의 Uploads/Cache hits 확인\n\n## 이번에 이해할 흐름\n\n```text\nCPU Mesh/Image + key → 캐시 조회 → 없으면 업로드 → ComPtr 공유 → Scene은 번호만 참조\n```\n\n## 직접 확인\n\n1. 기본 모델·큐브·바닥의 3개 GPU 메시 업로드를 확인합니다.\n2. G로 물체를 추가해도 mesh upload 수가 늘지 않고 그리기 입력만 늘어나는지 봅니다.\n3. K로 캐시를 비우고 재생성하면 누적 업로드 수가 증가하지만 화면은 복구되는지 확인합니다.\n\n## 코드와 DX11 연결\n\nCreateBuffer와 CreateTexture2D 결과를 unordered_map에 보관합니다. 같은 key의 재요청은 동일한 COM 객체를 반환하는지 실행 중 검증합니다. 재생성할 때 ClearState → 렌더러 참조 해제 → 캐시 해제 순서로 처리합니다.\n\n## 읽는 순서\n\n1. Samples/10_Resources/ResourceCache.h\n2. Samples/10_Resources/ResourceCache.cpp\n3. Samples/09_Scene/Scene.h\n\nMain.cpp는 단계 번호로 공통 실행부를 여는 진입점입니다. Samples/Progressive/Lesson.cpp는 Win32 입력·실행 루프·검증, Renderer.cpp는 pass 연결과 Draw를 담당합니다. 처음에는 위의 해당 기능 코드와 Renderer의 관련 분기만 읽습니다. 06~15는 같은 호스트와 HLSL을 공유하며 번호에 따라 후속 기능을 활성화합니다. 01~05는 독립된 기존 코드로 유지합니다.\n\n## 검증\n\n```powershell\npowershell -ExecutionPolicy Bypass -File .\\build.ps1 -Target ResourceLab -Test\n```\n\n같은 요청이 같은 GPU 포인터인지, 복제 시 업로드 3개 유지, K 이후 자원 재생성과 Debug Layer 오류 여부를 확인합니다.\n\n스모크는 64프레임 동안 키 메시지로 기능을 전환하고 실제 화면을 읽어 비교합니다. 결과는 build/Debug/course/reports/lesson10-warp.json, 화면은 course/captures에 기록합니다. 실제 GPU 실행은 --warp 없이 --smoke-test를 사용하며 -gpu 파일로 분리합니다.\n\n## 범위와 한계\n\n동기식 교육용 캐시입니다. 경로 정규화·백그라운드 로딩·메모리 예산·LRU 퇴출·장치 손실 복구는 없습니다. key의 의미를 바꿨다면 명시적으로 비우거나 다른 key를 사용해야 합니다.\n\n## 이해 확인\n\nComPtr 복사가 GPU 데이터를 다시 업로드하는 것인가? 캐시를 지워도 Context가 참조할 수 있는가?\n\n이전: 실습 9 Scene·Transform과 부모/자식 관계. 다음: 실습 11 오프스크린 Render Target과 화면 출력.\n",
      "updatedAt": "2026-11-30T23:56:44.000Z",
      "source": "repository",
      "order": 30,
      "documentPath": "docs/learning/30-resource-cache.md",
      "codePaths": [
        "Samples/10_Resources/Main.cpp",
        "Samples/10_Resources/README.md",
        "Samples/10_Resources/ResourceCache.h",
        "Samples/10_Resources/ResourceCache.cpp",
        "Samples/09_Scene/Scene.h"
      ]
    },
    {
      "id": "git-lesson-11-render-target",
      "title": "31 · 실습 11: 오프스크린 Render Target과 화면 출력",
      "category": "DirectX 11",
      "status": "학습 중",
      "tags": [
        "실습 11",
        "DX11",
        "render-target"
      ],
      "body": "# 실습 11: 오프스크린 Render Target과 화면 출력\n\n장면을 Back Buffer 대신 일반 텍스처에 그린 뒤, 그 텍스처를 읽어 화면에 복사합니다. 다음 단계의 그림자·후처리가 왜 여러 pass를 사용하는지 이해하는 연결 단계입니다.\n\n## 실행\n\n```powershell\npowershell -ExecutionPolicy Bypass -File .\\build.ps1 -Target RenderTargetLab -Run\n```\n\n실행 파일은 build/Debug/RenderTargetLab.exe입니다. F1에서 전체 조작법을 확인합니다. B: 직접 렌더링 / 오프스크린 복사 비교, F9: 화면 BMP 저장\n\n## 이번에 이해할 흐름\n\n```text\n장면 → offscreen RTV → 출력 연결 해제 → 동일 텍스처의 SRV → 화면 삼각형 → Back Buffer\n```\n\n## 직접 확인\n\n1. B로 경로를 바꿔도 기본 복사 모드에서 거의 같은 화면인지 확인합니다.\n2. Renderer::render의 offscreen 분기와 PostVS의 큰 삼각형을 읽습니다.\n3. 창 크기를 바꿔 offscreen·depth·Back Buffer와 Projection이 함께 갱신되는지 확인합니다.\n\n## 코드와 DX11 연결\n\nTexture2D의 BindFlags를 RENDER_TARGET|SHADER_RESOURCE로 설정하고 RTV·SRV를 만듭니다. 읽기 SRV를 분리한 뒤 RTV로 쓰고, 화면 출력 때는 RTV 연결을 바꾼 후 SRV로 읽습니다. fullscreen triangle은 SV_VertexID와 Draw(3,0)를 사용합니다.\n\n## 읽는 순서\n\n1. Samples/11_RenderTarget/RenderTarget.h\n2. Samples/13_PostProcessing/Post.hlsl\n3. Samples/Progressive/Renderer.cpp\n\nMain.cpp는 단계 번호로 공통 실행부를 여는 진입점입니다. Samples/Progressive/Lesson.cpp는 Win32 입력·실행 루프·검증, Renderer.cpp는 pass 연결과 Draw를 담당합니다. 처음에는 위의 해당 기능 코드와 Renderer의 관련 분기만 읽습니다. 06~15는 같은 호스트와 HLSL을 공유하며 번호에 따라 후속 기능을 활성화합니다. 01~05는 독립된 기존 코드로 유지합니다.\n\n## 검증\n\n```powershell\npowershell -ExecutionPolicy Bypass -File .\\build.ps1 -Target RenderTargetLab -Test\n```\n\n직접 렌더링과 오프스크린 복사의 실제 픽셀 일치(미세 반올림 허용), resize와 리소스 hazard 관련 Debug Layer 메시지를 검사합니다.\n\n스모크는 64프레임 동안 키 메시지로 기능을 전환하고 실제 화면을 읽어 비교합니다. 결과는 build/Debug/course/reports/lesson11-warp.json, 화면은 course/captures에 기록합니다. 실제 GPU 실행은 --warp 없이 --smoke-test를 사용하며 -gpu 파일로 분리합니다.\n\n## 범위와 한계\n\nR8G8B8A8_UNORM LDR, 단일 샘플·단일 밉입니다. MSAA resolve와 HDR 출력은 포함하지 않습니다. 같은 리소스를 동시에 RTV와 SRV로 사용하지 않습니다.\n\n## 이해 확인\n\nRTV와 SRV가 같은 이미지의 서로 다른 View라는 것은 어떤 의미인가?\n\n이전: 실습 10 메시·재질·GPU 자원 소유와 캐시. 다음: 실습 12 빛의 깊이로 그림자 만들기.\n",
      "updatedAt": "2026-11-30T23:56:44.000Z",
      "source": "repository",
      "order": 31,
      "documentPath": "docs/learning/31-render-target.md",
      "codePaths": [
        "Samples/11_RenderTarget/Main.cpp",
        "Samples/11_RenderTarget/README.md",
        "Samples/11_RenderTarget/RenderTarget.h",
        "Samples/13_PostProcessing/Post.hlsl",
        "Samples/Progressive/Renderer.cpp"
      ]
    },
    {
      "id": "git-lesson-12-shadow-mapping",
      "title": "32 · 실습 12: 빛의 깊이로 그림자 만들기",
      "category": "DirectX 11",
      "status": "학습 중",
      "tags": [
        "실습 12",
        "DX11",
        "shadow-mapping"
      ],
      "body": "# 실습 12: 빛의 깊이로 그림자 만들기\n\n빛의 시점에서 가장 가까운 표면 깊이를 저장합니다. 카메라에서 보이는 표면을 빛 기준으로 다시 투영하고, 저장 깊이보다 뒤라면 빛에 가려진 표면으로 판단합니다.\n\n## 실행\n\n```powershell\npowershell -ExecutionPolicy Bypass -File .\\build.ps1 -Target ShadowLab -Run\n```\n\n실행 파일은 build/Debug/ShadowLab.exe입니다. F1에서 전체 조작법을 확인합니다. H: 그림자 켜기·끄기, Space: 물체 회전, 카메라 이동으로 바닥의 그림자 확인\n\n## 이번에 이해할 흐름\n\n```text\n빛 View×직교 Projection → depth pass → shadow SRV → PS에서 lightClip 변환 → SampleCmpLevelZero\n```\n\n## 직접 확인\n\n1. H로 바닥의 그림자 차이를 비교합니다.\n2. main pass와 shadow pass가 서로 다른 카메라와 Viewport를 쓰는지 확인합니다.\n3. 카메라 밖 물체도 그림자를 만들 수 있으므로 shadow pass에 카메라 컬링 결과가 아닌 전체 caster를 넣는 이유를 설명합니다.\n\n## 코드와 DX11 연결\n\nR32_TYPELESS 리소스에 D32_FLOAT DSV와 R32_FLOAT SRV를 만듭니다. 1024×1024 그림자 맵에 깊이만 쓰고, 비교 샘플러 s1으로 읽습니다. Clip에서 UV로 바꿀 때 y 방향을 뒤집습니다. raster depth bias와 비교 bias로 self-shadow acne를 완화합니다.\n\n## 읽는 순서\n\n1. Samples/12_ShadowMapping/ShadowMap.h\n2. Samples/06_Lighting/Scene.hlsl\n3. Samples/Progressive/Renderer.cpp\n\nMain.cpp는 단계 번호로 공통 실행부를 여는 진입점입니다. Samples/Progressive/Lesson.cpp는 Win32 입력·실행 루프·검증, Renderer.cpp는 pass 연결과 Draw를 담당합니다. 처음에는 위의 해당 기능 코드와 Renderer의 관련 분기만 읽습니다. 06~15는 같은 호스트와 HLSL을 공유하며 번호에 따라 후속 기능을 활성화합니다. 01~05는 독립된 기존 코드로 유지합니다.\n\n## 검증\n\n```powershell\npowershell -ExecutionPolicy Bypass -File .\\build.ps1 -Target ShadowLab -Test\n```\n\nH 전후의 실제 바닥 픽셀 차이, DSV/SRV 전환과 bias pass의 Debug Layer 오류 여부를 확인합니다.\n\n스모크는 64프레임 동안 키 메시지로 기능을 전환하고 실제 화면을 읽어 비교합니다. 결과는 build/Debug/course/reports/lesson12-warp.json, 화면은 course/captures에 기록합니다. 실제 GPU 실행은 --warp 없이 --smoke-test를 사용하며 -gpu 파일로 분리합니다.\n\n## 범위와 한계\n\n방향광 한 개, 고정된 직교 범위 28×28의 단일 shadow map입니다. CSM·접촉 그림자·투명 그림자는 없습니다. 범위 밖은 밝게 처리하며 bias 값과 해상도에 따라 계단 현상·peter-panning이 남을 수 있습니다.\n\n## 이해 확인\n\n카메라 깊이 버퍼와 빛의 그림자 깊이 버퍼는 같은 정보를 담는가?\n\n이전: 실습 11 오프스크린 Render Target과 화면 출력. 다음: 실습 13 화면 이미지 후처리.\n",
      "updatedAt": "2026-11-30T23:56:44.000Z",
      "source": "repository",
      "order": 32,
      "documentPath": "docs/learning/32-shadow-mapping.md",
      "codePaths": [
        "Samples/12_ShadowMapping/Main.cpp",
        "Samples/12_ShadowMapping/README.md",
        "Samples/12_ShadowMapping/ShadowMap.h",
        "Samples/06_Lighting/Scene.hlsl",
        "Samples/Progressive/Renderer.cpp"
      ]
    },
    {
      "id": "git-lesson-13-post-processing",
      "title": "33 · 실습 13: 화면 이미지 후처리",
      "category": "DirectX 11",
      "status": "학습 중",
      "tags": [
        "실습 13",
        "DX11",
        "post-processing"
      ],
      "body": "# 실습 13: 화면 이미지 후처리\n\n물체를 다시 그리는 대신 렌더링한 화면 이미지를 입력으로 색을 계산합니다. 회색조와 비네트를 통해 장면 셰이딩과 화면 후처리를 구분합니다.\n\n## 실행\n\n```powershell\npowershell -ExecutionPolicy Bypass -File .\\build.ps1 -Target PostProcessLab -Run\n```\n\n실행 파일은 build/Debug/PostProcessLab.exe입니다. F1에서 전체 조작법을 확인합니다. P: 복사→회색조→비네트 순환, +/-: LDR 밝기 계수, B: 오프스크린 경로, R: 초기화\n\n## 이번에 이해할 흐름\n\n```text\n장면 색상 텍스처 → PostPS → copy / grayscale / vignette → Back Buffer\n```\n\n## 직접 확인\n\n1. B가 ON인지 확인하고 P로 세 모드를 비교합니다.\n2. 회색조에서 RGB가 같은 값으로 출력되는지 PS 코드를 읽습니다.\n3. +/-로 밝기를 바꾸고 B를 꺼 후처리가 적용되는 경로 자체를 비교합니다.\n\n## 코드와 DX11 연결\n\nPS b2의 16바이트 옵션에 mode와 exposure를 전달합니다. sceneImage t0와 Clamp Linear 샘플러 s0를 사용합니다. 회색조는 RGB 가중합, 비네트는 화면 중심에서의 거리에 따른 감쇠를 적용합니다.\n\n## 읽는 순서\n\n1. Samples/13_PostProcessing/Post.hlsl\n2. Samples/11_RenderTarget/RenderTarget.h\n3. Samples/Progressive/Renderer.cpp\n\nMain.cpp는 단계 번호로 공통 실행부를 여는 진입점입니다. Samples/Progressive/Lesson.cpp는 Win32 입력·실행 루프·검증, Renderer.cpp는 pass 연결과 Draw를 담당합니다. 처음에는 위의 해당 기능 코드와 Renderer의 관련 분기만 읽습니다. 06~15는 같은 호스트와 HLSL을 공유하며 번호에 따라 후속 기능을 활성화합니다. 01~05는 독립된 기존 코드로 유지합니다.\n\n## 검증\n\n```powershell\npowershell -ExecutionPolicy Bypass -File .\\build.ps1 -Target PostProcessLab -Test\n```\n\n회색조 화면의 RGB 일치, 다른 모드의 이미지 변화와 resize를 확인합니다.\n\n스모크는 64프레임 동안 키 메시지로 기능을 전환하고 실제 화면을 읽어 비교합니다. 결과는 build/Debug/course/reports/lesson13-warp.json, 화면은 course/captures에 기록합니다. 실제 GPU 실행은 --warp 없이 --smoke-test를 사용하며 -gpu 파일로 분리합니다.\n\n## 범위와 한계\n\nLDR 텍스처에 계수를 곱하고 saturate하는 연습입니다. exposure라는 변수명이 있어도 HDR tone mapping·bloom·색 공간 관리가 구현된 것은 아닙니다.\n\n## 이해 확인\n\n회색조 PS는 3D 모델의 정점을 다시 읽어야 하는가?\n\n이전: 실습 12 빛의 깊이로 그림자 만들기. 다음: 실습 14 절두체 컬링과 GPU 인스턴싱.\n",
      "updatedAt": "2026-11-30T23:56:44.000Z",
      "source": "repository",
      "order": 33,
      "documentPath": "docs/learning/33-post-processing.md",
      "codePaths": [
        "Samples/13_PostProcessing/Main.cpp",
        "Samples/13_PostProcessing/README.md",
        "Samples/13_PostProcessing/Post.hlsl",
        "Samples/11_RenderTarget/RenderTarget.h",
        "Samples/Progressive/Renderer.cpp"
      ]
    },
    {
      "id": "git-lesson-14-instancing-culling",
      "title": "34 · 실습 14: 절두체 컬링과 GPU 인스턴싱",
      "category": "DirectX 11",
      "status": "학습 중",
      "tags": [
        "실습 14",
        "DX11",
        "instancing-culling"
      ],
      "body": "# 실습 14: 절두체 컬링과 GPU 인스턴싱\n\n293개 노드 장면에서 화면 밖 물체의 제출을 생략하고, 같은 mesh/material 물체를 묶어 DrawIndexedInstanced로 그립니다. 컬링과 인스턴싱은 서로 다른 비용을 줄입니다.\n\n## 실행\n\n```powershell\npowershell -ExecutionPolicy Bypass -File .\\build.ps1 -Target InstancingLab -Run\n```\n\n실행 파일은 build/Debug/InstancingLab.exe입니다. F1에서 전체 조작법을 확인합니다. C: 절두체 컬링, I: 인스턴싱, 제목의 Visible/Culled/Draw 수 비교\n\n## 이번에 이해할 흐름\n\n```text\nScene World → Bounding Sphere/World Frustum → 보이는 목록 → mesh/material 배치 → instance stream → DrawIndexedInstanced\n```\n\n## 직접 확인\n\n1. I를 꺼 개별 Draw 수가 늘어나도 같은 화면인지 확인합니다.\n2. C를 꺼 제출하는 물체 수가 늘어나는 것을 봅니다.\n3. 카메라를 이동해 컬링 결과가 바뀌고, shadow pass는 별도로 전체 caster를 쓰는지 확인합니다.\n\n## 코드와 DX11 연결\n\nDirectXCollision BoundingFrustum과 BoundingSphere를 비교합니다. 반지름은 부모의 shear까지 보수적으로 포함하도록 3×3 행렬 Frobenius norm으로 확대합니다. 인스턴스 데이터는 World 64+법선 64+색상 16=144바이트이며 stream 1의 PER_INSTANCE_DATA, StepRate=1로 읽습니다. Map(WRITE_DISCARD)로 동적 버퍼를 갱신합니다.\n\n## 읽는 순서\n\n1. Samples/14_Instancing/Visibility.h\n2. Samples/Progressive/Renderer.cpp\n3. Samples/06_Lighting/Scene.hlsl\n\nMain.cpp는 단계 번호로 공통 실행부를 여는 진입점입니다. Samples/Progressive/Lesson.cpp는 Win32 입력·실행 루프·검증, Renderer.cpp는 pass 연결과 Draw를 담당합니다. 처음에는 위의 해당 기능 코드와 Renderer의 관련 분기만 읽습니다. 06~15는 같은 호스트와 HLSL을 공유하며 번호에 따라 후속 기능을 활성화합니다. 01~05는 독립된 기존 코드로 유지합니다.\n\n## 검증\n\n```powershell\npowershell -ExecutionPolicy Bypass -File .\\build.ps1 -Target InstancingLab -Test\n```\n\nsphere의 포함·제외, 실제 컬링 수와 배치 draw 감소, 개별/인스턴스 및 컬링 ON/OFF의 픽셀 동등성을 비교합니다.\n\n스모크는 64프레임 동안 키 메시지로 기능을 전환하고 실제 화면을 읽어 비교합니다. 결과는 build/Debug/course/reports/lesson14-warp.json, 화면은 course/captures에 기록합니다. 실제 GPU 실행은 --warp 없이 --smoke-test를 사용하며 -gpu 파일로 분리합니다.\n\n## 범위와 한계\n\n절두체와 보수적인 sphere만 사용하며 occlusion culling은 없습니다. 인스턴스 스트림은 배치당 8192개 한도입니다. 투명 정렬·GPU-driven indirect drawing은 포함하지 않습니다. draw 감소가 모든 장면의 GPU 시간 감소를 보장하지는 않습니다.\n\n## 이해 확인\n\n인스턴싱이 정점 처리 횟수 자체를 물체 한 개만큼으로 줄이는가?\n\n이전: 실습 13 화면 이미지 후처리. 다음: 실습 15 CPU·GPU 프로파일링과 최종 데모.\n",
      "updatedAt": "2026-11-30T23:56:44.000Z",
      "source": "repository",
      "order": 34,
      "documentPath": "docs/learning/34-instancing-culling.md",
      "codePaths": [
        "Samples/14_Instancing/Main.cpp",
        "Samples/14_Instancing/README.md",
        "Samples/14_Instancing/Visibility.h",
        "Samples/Progressive/Renderer.cpp",
        "Samples/06_Lighting/Scene.hlsl"
      ]
    },
    {
      "id": "git-lesson-15-engine-showcase",
      "title": "35 · 실습 15: CPU·GPU 프로파일링과 최종 데모",
      "category": "DirectX 11",
      "status": "학습 중",
      "tags": [
        "실습 15",
        "DX11",
        "engine-showcase"
      ],
      "body": "# 실습 15: CPU·GPU 프로파일링과 최종 데모\n\n기능을 통합한 장면에서 CPU의 명령 준비 시간과 GPU timestamp 시간을 별도로 측정합니다. 수치로 병목을 확인하고, 기능 ON/OFF의 화면과 비용을 함께 비교합니다.\n\n## 실행\n\n```powershell\npowershell -ExecutionPolicy Bypass -File .\\build.ps1 -Target EngineShowcase -Run\n```\n\n실행 파일은 build/Debug/EngineShowcase.exe입니다. F1에서 전체 조작법을 확인합니다. F1: 조작 도움말, F2: 와이어프레임, F5: 셰이더 재컴파일, F9: BMP, L/H/P/C/I로 기능 비교\n\n## 이번에 이해할 흐름\n\n```text\nCPU steady_clock → render 준비/제출 시간 / GPU disjoint+start/end query → 지연 수집 → CSV/JSON\n```\n\n## 직접 확인\n\n1. 제목의 CPU submit과 GPU ms가 서로 다른 측정인지 확인합니다.\n2. C/I/H/P로 비용을 바꾸고 reports의 CSV에서 대응하는 GPU frame과 값을 확인합니다.\n3. F9로 최종 화면을 저장합니다. 셰이더를 수정하고 F5를 눌러 비교하되 오류 시 이전 Pipeline을 유지하는 코드를 읽습니다.\n\n## 코드와 DX11 연결\n\nTIMESTAMP 두 개를 TIMESTAMP_DISJOINT 범위 안에서 기록합니다. Frequency로 ms로 환산하며 Disjoint이면 버립니다. 8개 query slot을 돌려 쓰고 GetData(DONOTFLUSH)가 S_OK인 결과만 읽습니다. GPU 미완료면 강제로 기다리지 않고 다음 프레임에 확인합니다. F5는 임시 Pipeline 전체가 성공한 뒤 교체합니다.\n\n## 읽는 순서\n\n1. Samples/15_EngineShowcase/GpuProfiler.h\n2. Samples/Progressive/Lesson.cpp\n3. Samples/Progressive/Renderer.cpp\n\nMain.cpp는 단계 번호로 공통 실행부를 여는 진입점입니다. Samples/Progressive/Lesson.cpp는 Win32 입력·실행 루프·검증, Renderer.cpp는 pass 연결과 Draw를 담당합니다. 처음에는 위의 해당 기능 코드와 Renderer의 관련 분기만 읽습니다. 06~15는 같은 호스트와 HLSL을 공유하며 번호에 따라 후속 기능을 활성화합니다. 01~05는 독립된 기존 코드로 유지합니다.\n\n## 검증\n\n```powershell\npowershell -ExecutionPolicy Bypass -File .\\build.ps1 -Target EngineShowcase -Test\n```\n\n완료된 유효 GPU timestamp 표본, CPU/GPU CSV 열, 전체 렌더링 기능 이미지 검사, 정상 셰이더 재로드와 Debug Layer를 확인합니다. 실제 마우스·잘못된 HLSL 편집 복구의 사용자 흐름은 별도 수동 확인 항목입니다.\n\n스모크는 64프레임 동안 키 메시지로 기능을 전환하고 실제 화면을 읽어 비교합니다. 결과는 build/Debug/course/reports/lesson15-warp.json, 화면은 course/captures에 기록합니다. 실제 GPU 실행은 --warp 없이 --smoke-test를 사용하며 -gpu 파일로 분리합니다.\n\n## 범위와 한계\n\nCPU 수치는 Renderer::render 호출 범위이며 입력·게임 로직·Present 대기를 제외합니다. GPU 수치는 shadow/main/post 렌더링 범위이며 Present와 캡처를 제외합니다. CPU frame과 비동기 GPU frame이 다를 수 있어 CSV에 둘 다 기록합니다. WARP 수치는 실제 GPU 성능 수치로 해석하지 않습니다. 제품용 엔진의 모든 기능을 완성한 것은 아닙니다.\n\n## 이해 확인\n\nCPU submit 1ms와 GPU 5ms가 같은 프레임에서 수집되었다고 단정할 수 있는가?\n\n이전: 실습 14 절두체 컬링과 GPU 인스턴싱. 이 단계로 06~15 DX11 실습 구현을 마칩니다. CPU 렌더러·DX12·Vulkan은 별도 후속 과정입니다.\n",
      "updatedAt": "2026-11-30T23:56:44.000Z",
      "source": "repository",
      "order": 35,
      "documentPath": "docs/learning/35-engine-showcase.md",
      "codePaths": [
        "Samples/15_EngineShowcase/Main.cpp",
        "Samples/15_EngineShowcase/README.md",
        "Samples/15_EngineShowcase/GpuProfiler.h",
        "Samples/Progressive/Lesson.cpp",
        "Samples/Progressive/Renderer.cpp"
      ]
    },
    {
      "id": "git-dx11-course-complete",
      "title": "36 · DX11 실습 01~15 실행·검증·완료 범위",
      "category": "DirectX 11",
      "status": "학습 중",
      "tags": [
        "과정 안내",
        "검증",
        "DX11",
        "완료 범위"
      ],
      "body": "# DX11 실습 06~15 실행·학습 안내\n\n01~05의 기초에서 이어지는 열 개의 실행 가능한 실습입니다. 기능은 누적되며 각 Main.cpp의 단계 번호로 사용할 기능을 선택합니다. 창·입력·DX11 초기화·검증은 공통 실행부가 담당하고, 핵심 구현은 번호별 폴더에서 읽습니다.\n\n## 순서와 실행 파일\n\n| 단계 | 내용 | build.ps1의 Target |\n| --- | --- | --- |\n| 06 | 법선·Lambert 방향광·환경광 | LightingLab |\n| 07 | Raw Input과 자유 이동 카메라 | FreeCameraLab |\n| 08 | OBJ·PPM 파일 로딩 | AssetLoadingLab |\n| 09 | Scene·Local/World·부모/자식 | SceneLab |\n| 10 | Mesh·Material·Texture와 GPU 캐시 | ResourceLab |\n| 11 | Offscreen RTV/SRV와 화면 복사 | RenderTargetLab |\n| 12 | 빛의 깊이와 Shadow Mapping | ShadowLab |\n| 13 | 회색조·비네트·LDR 밝기 | PostProcessLab |\n| 14 | 절두체 컬링·GPU 인스턴싱 | InstancingLab |\n| 15 | CPU/GPU 측정·셰이더 재로드·최종 장면 | EngineShowcase |\n\n각 단계 폴더의 README와 홈페이지의 26~35번 노트가 같은 구현을 설명합니다. 코드 구현 완료를 학습 이해 완료로 처리하지 않으며 노트 상태는 학습 중으로 유지합니다.\n\n## 빌드와 실행\n\n```powershell\n# 첫 단계부터 실행\npowershell -ExecutionPolicy Bypass -File .\\build.ps1 -Target LightingLab -Run\n\n# 최종 통합 장면\npowershell -ExecutionPolicy Bypass -File .\\build.ps1 -Target EngineShowcase -Run\n\n# 06~15 전체 빌드와 테스트\npowershell -ExecutionPolicy Bypass -File .\\build.ps1 -Target Curriculum -Test\n\n# Release 확인\npowershell -ExecutionPolicy Bypass -File .\\build.ps1 -Configuration Release -Target Curriculum -Test\n```\n\nVisual Studio 2022의 C++·CMake 도구와 Windows SDK를 사용합니다. 외부 패키지를 설치하지 않습니다. 생성된 실행 파일은 build/Debug 또는 build/Release에 있습니다. 공유 HLSL과 원본 asset은 빌드할 때 course 하위 폴더로 복사됩니다. 실행 폴더를 옮길 때는 course도 함께 옮깁니다.\n\n## 기본 조작\n\nF1은 조작 도움말입니다. L 조명, N 법선 색상, T 텍스처, Space 애니메이션, F2 와이어프레임, F9 화면 BMP, R 초기화, Esc 종료를 사용합니다.\n\n07부터 오른쪽 마우스 버튼+이동으로 시점을 돌리고 WASD로 이동합니다. Q/E는 아래/위, Shift는 가속입니다. 09부터 Tab으로 물체를 선택하고 방향키로 Local x/y를 바꿉니다. 제목 표시줄에 선택 이름과 상태를 표시합니다.\n\n10의 G는 공유 메시 복제, K는 GPU 자원 재생성입니다. 11의 B는 직접/오프스크린, 12의 H는 그림자, 13의 P는 후처리 모드와 +/- 밝기, 14의 C/I는 컬링/인스턴싱입니다. 15의 F5는 HLSL 재컴파일입니다. 후속 단계 기능은 해당 번호부터 사용합니다.\n\n## 파일을 읽는 방법\n\nSamples/Progressive/Types.h에는 CPU 데이터, Geometry.cpp에는 기본 메시, Lesson.cpp에는 Win32 이벤트·업데이트·검증, Renderer.cpp에는 GPU 자원 연결과 pass 순서가 있습니다. 렌더링 순서는 shadow → scene → post입니다. 12 이전에는 shadow pass가 없고 11 이전에는 scene을 직접 Back Buffer에 그립니다.\n\n처음에는 해당 단계 README의 핵심 파일을 읽고 그 기능이 호출되는 Renderer 부분을 찾습니다. 예를 들어 06에서는 normalMatrix와 ScenePS, 11에서는 RenderTarget와 offscreen 분기, 14에서는 Visible과 draw의 인스턴스 배치를 연결합니다. 공통 소스는 뒤 단계 구현도 포함하지만 실행 번호로 기능을 구분합니다.\n\n## 검증 결과 파일\n\n2026년 11월 30일 기준, 기존 01~05의 11개 회귀 검사와 새 과정의 Debug·Release 11개 검사(수학/파일/Scene 공통 1개 + WARP 10개)를 통과했습니다. 새 실행 파일 10개는 실제 NVIDIA GeForce GTX 1070에서도 각각 64프레임 검증을 통과했습니다. 총 30개의 렌더링 보고서(Debug WARP/실제 GPU, Release WARP)와 최종 CSV 형식은 tools/validate-curriculum.mjs로 확인했고 요약을 docs/validation/dx11-curriculum.json에 보관합니다.\n\n실제 GPU의 최종 장면에서 유효 timestamp 표본 64개를 수집했습니다. 한 프레임의 시간만으로 성능 우열을 결론 내리지 않으며, 해상도·기능 설정·CPU/GPU 프레임을 함께 비교합니다. 이번 검증은 모든 가능한 장면·드라이버·입력 장치의 동작을 보장하지 않습니다.\n\n자동 스모크는 실제 키 메시지와 GPU 화면을 사용해 64프레임 동안 실행합니다. Debug/Release의 course/reports에 lesson06-warp.json부터 lesson15-warp.json까지 기록하며, 실제 GPU에서는 -gpu 접미사로 분리합니다. 화면 BMP는 course/captures에 저장합니다. 일반 실행 중에는 F9를 누른 경우만 화면을 읽습니다.\n\n15번의 CSV에는 CPU 프레임·CPU submit ms와 별도의 GPU 프레임·GPU ms, 현재 해상도, Draw/visible 수와 기능 옵션을 기록합니다. GPU 결과는 늦게 도착하므로 gpu_frame 값을 같은 번호의 cpu_frame 행과 연결해 당시 설정을 확인합니다. 최신 GPU 값을 현재 CPU 프레임의 값으로 단정하지 않습니다.\n\nCPU 측정은 입력·Scene 업데이트·Present 대기를 제외한 Renderer::render 범위입니다. GPU query는 shadow/main/post 범위이며 캡처·Present를 제외합니다. GPU 미완료·disjoint·미지원이면 유효 시간으로 기록하지 않습니다. WARP는 소프트웨어 검증이며 실제 GPU 성능 측정과 구분합니다.\n\n## 범위와 후속 작업\n\n이 과정은 작은 DX11 학습용 렌더러를 끝까지 구성하는 범위입니다. OBJ는 볼록 다각형·위치/UV/법선·음수 인덱스, 이미지는 PPM P3를 지원합니다. glTF/FBX·PNG/JPEG·스키닝·비동기 asset 로딩·장치 손실 복구·편집기 UI는 포함하지 않습니다. shadow map은 단일 방향광·고정 범위이며, 후처리는 LDR입니다.\n\n마우스 실제 조작과 포커스·커서 복귀, 의도적으로 HLSL 문법을 틀린 뒤 F5 복구하는 사용자 흐름은 직접 확인할 항목입니다. 자동 검증은 정상 재로드와 각 기능의 이미지/수학/상태를 확인합니다.\n\nCPU 렌더러·DX12·Vulkan은 처음 논의한 장기 후속 과정이며 이번 06~15 완료 범위에는 포함하지 않습니다.\n\n## 공식 참고\n\n- [GPU 인스턴싱과 DrawIndexedInstanced](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/nf-d3d11-id3d11devicecontext-drawindexedinstanced)\n- [GPU timestamp의 유효성·Frequency·Disjoint](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/ns-d3d11-d3d11_query_data_timestamp_disjoint)\n- [D3D11 Query 종류](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/ne-d3d11-d3d11_query)\n",
      "updatedAt": "2026-11-30T23:56:44.000Z",
      "source": "repository",
      "order": 36,
      "documentPath": "docs/learning/36-dx11-course-complete.md",
      "codePaths": [
        "Samples/Progressive/README.md",
        "Samples/Progressive/Lesson.cpp",
        "Samples/Progressive/Renderer.cpp",
        "docs/validation/dx11-curriculum.json",
        "tools/validate-curriculum.mjs"
      ]
    },
    {
      "id": "git-barycentric-coordinates",
      "title": "37 · 무게중심 좌표: Edge Function·넓이·색상 보간",
      "category": "그래픽스 기초",
      "status": "학습 중",
      "tags": [
        "무게중심 좌표",
        "Barycentric",
        "Edge Function",
        "보간",
        "외적"
      ],
      "body": "# 무게중심 좌표: Edge Function에서 색상·UV 보간까지\n\n2026년 12월 1일 사용자가 첨부한 다른 대화의 학습 자료 중 Barycentric Coordinates 부분을 정리했다. 노트 21의 래스터화를 수학으로 풀어 보는 보충 노트다. 아래 C++는 원리 설명용이며, 현재 DX11 엔진에 CPU 래스터라이저를 추가한 것은 아니다.\n\n## 1. 먼저 알고 싶은 질문\n\nVertex Buffer에는 정점 세 개의 색만 있는데, 삼각형 내부의 색은 어떻게 결정될까?\n\n화면상의 한 점 P를 세 정점 A, B, C의 **가중합**으로 나타내고, 같은 가중치를 색상이나 UV에 적용한다. 그 세 가중치가 무게중심 좌표다. 여기서는 퇴화하지 않은 2D 삼각형을 다룬다.\n\n```text\nP = λA × A + λB × B + λC × C\nλA + λB + λC = 1\n```\n\nλ는 그리스 문자 람다이며 여기서는 가중치를 나타낸다. 변수 이름을 a, b, c로 바꿔도 의미는 같다. 단위가 없는 비율이다. 이 좌표를 쓰기 위해 실제 물체의 질량이나 무게를 계산할 필요는 없다.\n\n| P의 위치 | (λA, λB, λC) | 의미 |\n| --- | --- | --- |\n| A | (1, 0, 0) | A의 값만 사용 |\n| B | (0, 1, 0) | B의 값만 사용 |\n| C | (0, 0, 1) | C의 값만 사용 |\n| BC의 중점 | (0, 1/2, 1/2) | B와 C를 절반씩 사용 |\n| 삼각형의 무게중심 | (1/3, 1/3, 1/3) | 세 정점을 같은 비율로 사용 |\n\nP가 삼각형 밖에 있어도 무게중심 좌표 자체는 계산할 수 있다. 이때는 일부 가중치가 음수가 된다.\n\n## 2. Edge Function은 부호 있는 넓이의 두 배\n\n2D 벡터 (ux, uy)와 (vx, vy)에 대해 ux×vy − uy×vx를 계산하면 부호 있는 평행사변형 넓이가 나온다. 이는 두 벡터를 z=0인 3D 벡터로 보았을 때 외적의 z 성분과 같다. 두 벡터가 만드는 삼각형 넓이는 그 절반이다.\n\n```text\nE(A, B, P)\n  = (Bx − Ax)(Py − Ay) − (By − Ay)(Px − Ax)\n  = cross2(B − A, P − A)\n\n삼각형 ABP의 넓이 = |E(A, B, P)| / 2\n```\n\n이 노트의 좌표는 x가 오른쪽, y가 위쪽으로 증가한다. 그때 방향 A→B의 왼쪽에 P가 있으면 E>0, 오른쪽이면 E<0, 같은 직선 위라면 E=0이다. DX11 화면 픽셀 좌표처럼 y가 아래로 증가하면 눈으로 보는 회전 방향과 부호의 대응이 뒤집힌다. 다른 자료가 Edge의 피연산자 순서를 반대로 정의할 수도 있으므로 **부호 규약을 통일**한다.\n\n## 3. 왜 반대편 삼각형의 넓이가 가중치일까?\n\nP를 A/B/C와 연결하면, P가 내부에 있을 때 원래 삼각형이 PBC, PCA, PAB로 나뉜다.\n\n```text\nA의 가중치: A의 반대편인 PBC의 넓이 / ABC의 넓이\nB의 가중치: B의 반대편인 PCA의 넓이 / ABC의 넓이\nC의 가중치: C의 반대편인 PAB의 넓이 / ABC의 넓이\n```\n\n왜 A 옆의 삼각형이 아니라 PBC를 쓸까? P=A이면 PBC가 ABC 전체가 되어 A의 가중치는 1이다. P가 BC 위로 가면 PBC의 높이는 0이 되어 A의 가중치는 0이다. BC와 평행한 선 위로 P를 움직이면 BC로부터의 높이가 일정하므로 A의 가중치도 같다.\n\n**가중치는 정점 A까지의 거리의 역수가 아니다.** A의 가중치는 반대편 직선 BC로부터의 부호 있는 수직거리 비율이다. “A에 가까울수록 커진다”는 말은 BC에서 A로 다가가는 상황을 직관적으로 설명할 때만 사용한다.\n\n밑변을 BC로 고정하면 삼각형 넓이는 높이에 비례한다. 넓이를 Edge Function으로 표현하면 1/2가 분자·분모에서 상쇄되어 다음 공식이 나온다.\n\n```text\nD  = E(A, B, C)             // ABC의 부호 있는 넓이 × 2\nλA = E(B, C, P) / D\nλB = E(C, A, P) / D\nλC = E(A, B, P) / D\n```\n\nPBC와 BCP는 정점을 순환해서 부르는 순서만 다르고 부호 있는 넓이는 같다. 그래서 A의 분자에 E(B,C,P)를 쓸 수 있다. 내부의 실제 넓이를 설명할 때는 절댓값을 쓰지만, **계산 공식에서는 부호를 보존**한다. 분자마다 절댓값을 씌우면 외부 점을 올바르게 표현할 수 없다.\n\n## 4. 이 비율이 위치 식도 만족하는 이유\n\n넓이 세 개를 합하면 전체 넓이가 되므로 내부에서는 가중치의 합이 1이다. 더 직접적으로 위치 식에서 λA=1−λB−λC를 대입해 보자.\n\n```text\nP − A = λB(B − A) + λC(C − A)\n\ncross2(P − A, C − A)\n  = λB × cross2(B − A, C − A)\n    + λC × cross2(C − A, C − A)\n```\n\n같은 벡터끼리의 외적은 0이므로 마지막 항이 사라진다. 따라서 λB=cross2(P−A,C−A)/D=E(C,A,P)/D다. λC도 양변에 B−A를 이용한 외적을 적용하면 E(A,B,P)/D가 된다. 나머지 λA는 1−λB−λC이며, E(B,C,P)/D와 같다.\n\n즉 넓이 공식은 위치 식을 만족하는 가중치를 풀어낸 결과다. 부호 있는 넓이를 사용하면 삼각형 밖에서도 세 가중치의 합은 1이고 위치를 복원할 수 있다.\n\n## 5. 숫자를 한 번 끝까지 계산하기\n\n```text\nA=(1,1), B=(7,1), C=(1,7), P=(2.5,2.5)\n\nD = (7−1)(7−1) − (1−1)(1−1) = 36\nE(B,C,P) = (−6)(1.5) − (6)(−4.5) = 18\nE(C,A,P) = (0)(−4.5) − (−6)(1.5) = 9\nE(A,B,P) = (6)(1.5) − (0)(1.5) = 9\n\n(λA,λB,λC) = (18,9,9) / 36 = (0.5,0.25,0.25)\nP = 0.5(1,1) + 0.25(7,1) + 0.25(1,7) = (2.5,2.5)\n```\n\n첨부 자료의 슬라이더에는 P=(2.5,5.0)도 등장한다. 이는 위 계산과 다른 점이며, 가중치는 (1/12, 1/4, 2/3)이다. 서로 다른 두 예제의 숫자를 섞지 않는다.\n\n## 6. 같은 가중치로 색상과 UV 계산하기\n\n개념 예시의 정점 색상이 빨강·초록·파랑이라고 하자.\n\n```text\ncolorA=(1,0,0), colorB=(0,1,0), colorC=(0,0,1)\ncolor(P) = 0.5 colorA + 0.25 colorB + 0.25 colorC\n         = (0.5,0.25,0.25)\n\nuvA=(0,0), uvB=(1,0), uvC=(0,1)\nuv(P) = 0.5 uvA + 0.25 uvB + 0.25 uvC = (0.25,0.25)\n```\n\n이는 화면상의 단순 선형 보간이다. 모든 정점의 클립 공간 w가 같은 경우나 화면 공간 보간을 명시한 속성에 사용할 수 있다. 일반적인 3D 원근 투영에서는 노트 38의 원근 보정이 필요하다.\n\n## 7. C++로 식을 따라가는 설명용 코드\n\n```cpp\n#include <cmath>\n#include <optional>\n\nstruct Vec2 { double x, y; };\nstruct Barycentric { double a, b, c; };\n\n// 방향이 있는 변 a→b와 점 p가 만드는 삼각형의 부호 있는 넓이 두 배를 반환한다.\ndouble Edge(Vec2 a, Vec2 b, Vec2 p)\n{\n    return (b.x - a.x) * (p.y - a.y)\n         - (b.y - a.y) * (p.x - a.x);\n}\n\n// 계산할 수 있으면 세 가중치, 퇴화·비유한 값이면 빈 optional을 반환한다.\n// areaTolerance는 넓이×2와 같은 단위이며, 좌표 크기에 맞춰 선택한다.\nstd::optional<Barycentric> GetBarycentric(\n    Vec2 a, Vec2 b, Vec2 c, Vec2 p, double areaTolerance)\n{\n    const double d = Edge(a, b, c);\n    if (!std::isfinite(areaTolerance) || areaTolerance < 0.0\n        || !std::isfinite(d) || std::abs(d) <= areaTolerance)\n        return std::nullopt;\n\n    Barycentric weights{\n        Edge(b, c, p) / d,\n        Edge(c, a, p) / d,\n        Edge(a, b, p) / d\n    };\n    if (!std::isfinite(weights.a) || !std::isfinite(weights.b)\n        || !std::isfinite(weights.c))\n        return std::nullopt;\n    return weights;\n}\n\n// 앞서 사용한 작은 좌표의 계산 예시다. GPU 그리기 코드는 아니다.\nconst auto weights = GetBarycentric(\n    {1,1}, {7,1}, {1,7}, {2.5,2.5}, 1e-12);\n// if (weights)로 계산 성공을 확인한 뒤 weights->a/b/c를 읽는다.\n```\n\nstd::optional은 '결과 있음／없음'을 표현하는 자료형이다. std::nullopt는 결과 없음, weights->a는 들어 있는 결과의 a를 읽는 문법이다. 세 점이 일직선이면 D=0이어서 나눌 수 없다. 극단적으로 얇은 삼각형도 수치 오차에 취약하다. 1e-12는 이 작은 숫자 예제에서 선택한 값이며, 모든 화면 크기에 쓰는 만능 허용값은 아니다.\n\n계산에 성공한 뒤, 수학적으로 모든 가중치가 0 이상이면 내부 또는 경계, 모두 양수이면 엄격한 내부, 하나라도 음수이면 외부다. 부동소수점 경계 비교와 실제 그리기 규칙은 별도로 고려한다.\n\n## 8. DX11에서는 어디서 처리할까?\n\n현재 Samples/01_HelloTriangle/Triangle.hlsl에서는 VSMain이 color를 전달하고 PSMain은 input.color를 그대로 반환한다. 모든 정점의 w=1이므로 위의 화면 공간 가중치로 색상이 보간된다. 다만 실제 색상은 **노랑·초록·파랑**이며, 설명용 빨강·초록·파랑과 다르다.\n\n같은 (0.5,0.25,0.25)를 실제 색상에 적용하면 0.5(1,1,0)+0.25(0,1,0)+0.25(0,0,1)=(0.5,0.75,0.25)가 된다. 여기 사용한 2D 좌표 예제 역시 Triangle.h의 정점 위치 자체는 아니다.\n\n현재 C++에서는 픽셀마다 가중치를 계산하지 않는다. GPU의 래스터화·보간 처리가 PS 입력을 준비한다. Edge를 이용한 내부 판정은 원리를 배우는 모델이며, 실제 GPU 내부 회로의 구현을 단정하는 설명은 아니다.\n\n공유 변을 두 삼각형이 중복해서 채우지 않도록 DX11에는 Top-Left Rule이 있다. '가중치가 모두 0 이상'이라는 수학적 판정만으로는 실제 경계 샘플 처리까지 재현하지 않는다. [Microsoft 래스터화 규칙](https://learn.microsoft.com/en-us/windows/win32/direct3d11/d3d10-graphics-programming-guide-rasterizer-stage-rules)을 참고한다.\n\n## 9. 이해 확인\n\n1. 왜 A의 가중치에는 PBC의 넓이를 사용하는가?\n2. P가 BC 위라면 왜 A의 색상 기여가 0이 되는가?\n3. 정점 순서를 뒤집어도 분자·분모의 부호가 함께 바뀌면 같은 점의 가중치가 유지되는가?\n4. 모든 Edge 값에 절댓값을 적용하면 삼각형 외부에서 무엇을 잃는가?\n5. 정점 색상을 전달하는 VS와 보간된 색상을 받는 PS 사이에서 무슨 일이 일어나는가?\n\n다음 노트 38에서는 화면 공간 가중치를 그대로 UV에 쓸 수 없는 경우를 살펴본다. **노트 21 → 37 → 38 → 노트 24 텍스처 실습** 순서로 읽으면 연결하기 쉽다.\n",
      "updatedAt": "2026-11-30T23:56:44.000Z",
      "source": "repository",
      "order": 37,
      "documentPath": "docs/learning/37-barycentric-coordinates.md",
      "codePaths": [
        "Samples/01_HelloTriangle/Triangle.h",
        "Samples/01_HelloTriangle/Triangle.hlsl",
        "Samples/05_TexturedCube/Cube.hlsl"
      ]
    },
    {
      "id": "git-perspective-correct-interpolation",
      "title": "38 · 원근 보정 보간: 화면의 50%와 3D의 20%",
      "category": "그래픽스 기초",
      "status": "학습 중",
      "tags": [
        "원근 보정",
        "클립 w",
        "UV",
        "linear",
        "noperspective"
      ],
      "body": "# 원근 보정 보간: 화면의 50%가 3D의 20%인 이유\n\n2026년 12월 1일 사용자가 첨부한 다른 대화의 Perspective-Correct Interpolation 학습 자료를 현재 실습 코드와 연결해 정리했다. 노트 37에서 구한 화면 공간 무게중심 좌표를 UV에 그대로 적용하면 왜 틀어지는지 설명한다. 원문에 남아 있던 출처 표시 대신 Microsoft 공식 문서를 확인해 연결했다.\n\n## 1. 선형 보간에 어떤 문제가 생길까?\n\n선형 보간은 두 값 사이를 일정한 비율로 섞는 계산이다.\n\n```text\nlerp(a,b,t) = (1−t)a + tb\n```\n\n문제는 공식 자체가 아니라 **어느 공간에서 구한 t인가**다. 원근 투영은 좌표를 w로 나누므로, 화면의 중간 지점이 원래 3D 선분의 중간 지점과 일치하지 않을 수 있다.\n\n설명을 위해 카메라는 원점에서 +Z를 보고 초점거리 1인 투영을 사용한다고 가정한다. 이 예제에서는 x화면=x/z이며 w=z다. 일반적인 원근 나눗셈의 정의는 **x/w, y/w, z/w**다. w와 z가 항상 같다고 외우지는 않는다.\n\n## 2. 화면의 중간이 왜 UV=0.2일까?\n\n| 정점 | 카메라 공간 위치 | U | 이 예제의 클립 w | 투영 후 x |\n| --- | --- | --- | --- | --- |\n| A | (0,0,1) | 0 | 1 | 0/1 = 0 |\n| B | (4,0,4) | 1 | 4 | 4/4 = 1 |\n\nU는 이 선분에서 원래 3D 비율에 따라 선형으로 변하는 속성이라고 가정한다. 삼각형의 한 변만 보는 예시이며, 두 정점만으로 삼각형을 그린다는 뜻은 아니다.\n\n```text\n3D 선분의 t 지점:\nP(t) = (1−t)A + tB = (4t, 0, 1+3t)\n\n투영된 위치 s:\ns = 4t / (1+3t)\n\n화면의 중간 s=0.5를 대입:\n4t = 0.5(1+3t)\n2.5t = 0.5\nt = 0.2\n```\n\n실제 P=(0.8,0,1.6)을 투영하면 x=0.8/1.6=0.5다. 원래 선분에서는 20% 지점이 화면에서는 50% 위치가 된다. 따라서 U(P)=0.2가 맞다. 화면 비율 0.5를 그대로 섞으면 0.5가 나와 원래 면의 UV 배치와 어긋난다.\n\n이 예제의 전체 관계는 t=s/(4−3s)다. 첨부 자료의 슬라이더가 90%일 때도 t=0.9/1.3≈0.6923으로 설명된다.\n\n## 3. 클립 w로 나누고 다시 정규화하기\n\n화면에서 구한 무게중심 좌표를 λA, λB, λC라고 하자. 먼저 각 가중치를 해당 정점의 클립 w로 나눈다. 그러면 합이 1이 아닐 수 있으므로 전체 합으로 다시 나눈다.\n\n```text\nrA = λA / wA\nrB = λB / wB\nrC = λC / wC\nq  = rA + rB + rC\n\nαA = rA / q\nαB = rB / q\nαC = rC / q\nαA + αB + αC = 1\n\n보간된 속성 u = αA uA + αB uB + αC uC\n```\n\nλ는 화면 공간 가중치이고 α는 원래 삼각형의 속성을 보간할 때 사용할 보정된 가중치다. 아래 식은 같은 계산을 한 줄로 쓴 것이다.\n\n```text\n       λA(uA/wA) + λB(uB/wB) + λC(uC/wC)\nu(P) = ───────────────────────────────────\n         λA/wA + λB/wB + λC/wC\n```\n\nu는 변수 이름일 뿐이며 실제로는 U 하나, UV 두 성분, RGB 세 성분 등일 수 있다. 벡터 속성이라면 각 성분에 같은 가중치를 적용한다. 정상적으로 클리핑된 삼각형의 유한하고 0이 아닌 w와 유효한 분모를 전제로 한 설명이다. CPU 렌더러를 구현할 때는 카메라 뒤쪽·w=0을 다루는 클리핑을 먼저 고려해야 한다.\n\n앞의 선분 예제를 대입하면 다음과 같다.\n\n```text\nλA=λB=0.5, uA=0, uB=1, wA=1, wB=4\nq = 0.5/1 + 0.5/4 = 0.625\n(αA,αB) = (0.5,0.125)/0.625 = (0.8,0.2)\nu = 0.8×0 + 0.2×1 = 0.2\n```\n\n## 4. 왜 하필 1/w가 나올까?\n\n먼저 원래 삼각형의 어떤 점을 α라는 가중치로 나타낸다고 하자. 클립 공간에서도 같은 α로 위치를 합칠 수 있다. 행렬 변환이 선형이므로 가능한 성질이다.\n\n```text\nclipP = αA clipA + αB clipB + αC clipC\nwP    = αA wA    + αB wB    + αC wC\nαA + αB + αC = 1\n```\n\n이를 wP로 나누어 화면 위치를 구하고, 정점 i의 화면 위치를 screen_i=clip_i.xy/w_i라고 쓰면:\n\n```text\nscreenP = Σ(αi × clip_i.xy) / wP\n        = Σ[(αi wi / wP) × screen_i]\n```\n\n화면에서 보이는 가중치는 λi=αi wi/wP인 셈이다. 이를 αi에 대해 풀면 αi=λi wP/wi다. 양변을 더해 α의 합이 1이라는 조건을 넣으면:\n\n```text\n1 = wP × Σ(λi/wi)\nwP = 1 / Σ(λi/wi)\nαi = (λi/wi) / Σ(λj/wj)\n```\n\n이것이 앞의 보정 공식이다. Σ는 A/B/C 세 항을 모두 더하라는 기호다. 분모의 j도 같은 세 정점을 도는 이름이다. Viewport의 이동·확대·y 반전은 아핀 변환이어서 무게중심 가중치를 유지하므로, 이 유도는 실제 화면 좌표에서 구한 λ에도 이어진다.\n\n## 5. DX11에서는 직접 나눠서 전달할까?\n\n현재 실습 05에서는 정점의 UV를 그대로 출력하면 GPU가 기본 보간 규칙으로 처리한다.\n\n```hlsl\n// Samples/05_TexturedCube/Cube.hlsl의 핵심 흐름을 줄인 예시\nstruct PixelInput\n{\n    float4 position : SV_POSITION;\n    float3 color : COLOR;\n    float2 uv : TEXCOORD;\n};\n\n// VSMain 내부: 위치는 Clip 좌표, UV는 원래 속성 값을 출력한다.\noutput.position = mul(float4(input.position, 1.0), worldViewProjection);\noutput.uv = input.uv;\n\n// PSMain 내부: 이미 보간된 UV로 샘플링한다.\nfloat3 sampled = checkerTexture.Sample(surfaceSampler, input.uv * uvRepeat).rgb;\n```\n\n위 코드는 연결 위치를 보여주는 발췌이며 그대로 붙여 넣는 완전한 셰이더 파일은 아니다. 완전한 코드는 관련 코드의 Cube.hlsl을 읽는다. `uvRepeat`는 반복 배율이며 원근 보정을 수행하는 변수가 아니다.\n\n일반 float 속성의 기본 보간 지정은 `linear`다. 이 기본 방식은 원근 보정을 포함하며, `noperspective`는 보정을 생략하는 화면 공간 보간을 지정한다. `nointerpolation`은 보간 자체를 생략한다. [HLSL 보간 지정자](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dx-graphics-hlsl-struct)와 [보간 모드 설명](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dcl-input)을 참고한다.\n\n```hlsl\n// 기본: 원근 보정을 포함한 보간. linear를 생략해도 같다.\nlinear float2 uv : TEXCOORD;\n\n// 비교용 대안: 화면 공간의 λ로 보간한다.\nnoperspective float2 uv : TEXCOORD;\n```\n\n위 두 줄은 같은 멤버에 쓸 **대안**이므로 동시에 선언하지 않는다. 현재 코드의 공유 PixelInput.uv 멤버를 바꾸면 VS 출력과 PS 입력에 함께 적용된다.\n\n일반적인 DX11 사용에서는 CPU가 λ나 1/w를 별도 Constant Buffer로 전달할 필요가 없다. GPU는 VS가 출력한 정점별 클립 위치와 속성으로 보간을 준비한다. 기본 보간을 쓰면서 UV를 직접 w로 나누어 넘기면 같은 설명이 되지 않는다. 수동 보간을 설계하지 않는 한 원래 UV를 전달한다.\n\n## 6. 색상·법선·깊이도 모두 같은가?\n\n| 데이터 | 이해할 점 |\n| --- | --- |\n| UV·일반 float 색상 | 기본 보간이면 원근 보정 적용 |\n| 일반 float 법선 | 보간 후 길이가 1이라는 보장이 없어 조명 계산 전에 normalize 필요 |\n| 투영 후 깊이 z_clip/w_clip | 화면 공간에서 선형 보간되는 값으로, UV 공식으로 다시 보정하지 않음 |\n| PS가 직접 출력하는 SV_Depth | 셰이더가 쓰는 별도 경로이므로 기본 깊이 설명과 구분 |\n| 정수 ID 등 | 중간 ID를 섞는 대신 nointerpolation 같은 적절한 전달 방식 사용 |\n\n여기서 선형으로 보간되는 깊이는 카메라 공간의 원래 z가 아니다. 보통의 원근 투영에서 깊이 버퍼 값과 카메라까지의 거리는 선형 관계가 아니다. PS 입력의 SV_POSITION 역시 VS 출력의 클립 좌표가 그대로 전달된 값으로 해석하면 안 된다.\n\n깊이의 선형 보간은 식으로도 확인할 수 있다. 위에서 구한 α를 클립 z와 w의 비율에 대입하면 공통 분모 q가 없어져 다음과 같다. 이는 기본 깊이 계산을 설명하며 사용자 지정 깊이 출력이나 depth bias 등은 생략한다.\n\n```text\ndepth = z_clip(P) / w_clip(P)\n      = Σ[λi × (z_clip_i / w_clip_i)]\n```\n\n## 7. 원근 보정과 단순 보간이 같아지는 경우\n\n모든 정점의 w가 같은 W라면 분모는 (λA+λB+λC)/W=1/W다. 분자의 1/W와 상쇄되므로 단순 가중합이 된다. 일반적인 직교 투영과 현재 w=1인 HelloTriangle이 해당한다. 원근 투영이어도 한 삼각형의 세 정점 w가 같으면 그 삼각형에서는 두 결과가 같다.\n\n```text\n같은 w: u(P) = λA uA + λB uB + λC uC\n다른 w: 기본 보간은 (Σ λi ui/wi) / (Σ λi/wi)\n```\n\n## 8. 기존 텍스처 실습에서 직접 비교하기\n\n1. `build.ps1 -Target TexturedCube -Run`으로 실습 05를 실행한다.\n2. 카메라를 조작해 바닥이나 큐브의 한 면을 비스듬히 본다. 정점 사이 깊이 차이가 있어야 차이가 잘 보인다.\n3. 종료 후 Samples/05_TexturedCube/Cube.hlsl의 PixelInput에서 uv 멤버에 `noperspective`를 붙인다.\n4. 같은 명령으로 실행하고 같은 시점에서 비교한다. 텍스처 격자의 간격과 두 삼각형을 잇는 대각선 주변의 기울기 변화를 본다.\n5. 확인 후 `noperspective`를 제거해 기본 원근 보간으로 되돌린다.\n\n이는 사용자가 해 볼 수 있는 비교 절차다. 이번 노트 정리에서는 실행 코드를 변경하거나 위 수동 비교를 수행하지 않았다. 그림자가 아닌 UV의 보간 방식을 비교하는 실험이며, 텍스처 필터의 Point/Linear 설정과도 별개다.\n\n## 9. 이해 확인과 연결\n\n1. 화면 비율 s=0.5와 원래 선분 비율 t=0.2를 각각 어느 공간의 값인지 설명할 수 있는가?\n2. λi/wi를 더해 얻는 q로 다시 나누는 이유는 무엇인가?\n3. 기본 linear를 쓰는 VS에서 왜 원래 UV를 출력하는가?\n4. 모든 w가 같으면 보정식이 어떻게 단순해지는가?\n5. Depth Buffer의 투영 후 깊이를 UV와 똑같이 다시 보정하면 안 되는 이유는 무엇인가?\n\n노트 37은 **화면 위치 → 정점별 가중치**, 이 노트는 **화면 가중치 → 원래 면의 속성 가중치**, 노트 24는 **보간된 UV → 텍스처 샘플링**을 다룬다. 노트 26의 조명은 보간된 법선을 정규화해 밝기를 계산하는 다음 연결이다.\n",
      "updatedAt": "2026-11-30T23:56:44.000Z",
      "source": "repository",
      "order": 38,
      "documentPath": "docs/learning/38-perspective-correct-interpolation.md",
      "codePaths": [
        "Samples/05_TexturedCube/Cube.hlsl",
        "Samples/05_TexturedCube/Camera.h",
        "Samples/06_Lighting/Scene.hlsl"
      ]
    }
  ]
};

# DX11 함수·변수 사전: 이름, 입력, 출력과 실제 호출

2026년 11월 26일 사용자가 첨부한 다른 대화의 함수 설명을 Samples/01_HelloTriangle/Main.cpp에 맞춰 재구성했다. 함수 이름을 보고 역할을 추측하고, 코드의 숫자가 바이트·개수·슬롯 중 무엇인지 확인할 때 찾는 참조 노트다. 모든 호출을 한꺼번에 암기할 필요는 없다.

## 먼저 구분할 네 가지 동작

| 동작 | 예시 | 무엇이 생기거나 바뀌나? |
| --- | --- | --- |
| 생성 | device->CreateBuffer | 새 객체의 인터페이스 포인터 |
| 연결 | context->IASetVertexBuffers | Context의 파이프라인 상태 |
| 그리기 요청 | context->Draw | 현재 상태를 사용할 렌더링 작업 |
| 표시 요청 | swapChain->Present | 그린 버퍼의 표시 요청 |

C++ API 호출은 CPU에서 한다. 버퍼 지우기·Draw 등으로 요청한 렌더링은 하드웨어 경로에서 GPU가 처리한다. --warp에서는 소프트웨어 드라이버가 실행한다. C++ 호출이 반환되었다고 해당 렌더링이 모두 끝났다는 뜻은 아니다.

## 이름을 읽는 작은 사전

| 표기 | 풀어 읽기 | 역할 또는 관례 |
| --- | --- | --- |
| D3D11 | Direct3D 11 | API 버전 |
| DXGI | DirectX Graphics Infrastructure | 어댑터·화면·SwapChain 기반 기능 |
| I로 시작하는 객체 타입 | Interface | COM 인터페이스 이름 관례 |
| IA | Input Assembler | 정점·인덱스 입력과 연결 규칙 |
| VS / PS | Vertex / Pixel Shader | 정점·픽셀 셰이더 단계 |
| RS | Rasterizer | 래스터라이저 단계 |
| OM | Output Merger | 렌더링 결과 출력·병합 단계 |
| DESC | Description | 만들 객체의 설명 구조체 |
| RTV / DSV | Render Target / Depth Stencil View | 색상 출력용 / 깊이·스텐실용 View |
| Stride | 보폭 | 다음 원소까지의 바이트 간격 |
| Offset | 기준에서 떨어진 거리 | 기준 위치와 단위를 함께 확인 |
| Count / Num | 개수 | 바이트 크기와 구별 |
| p / pp 접두어 | 포인터 / 포인터의 포인터 | API 매개변수 이름에서 자주 쓰는 관례 |

device, context, renderTarget, buffer 같은 소문자 변수명은 이 프로젝트에서 붙인 이름이다. API가 그 변수명을 요구하는 것이 아니다. 반면 D3D11_BUFFER_DESC나 IASetVertexBuffers는 API가 제공하는 타입·함수 이름이다.

## 반환값과 출력 인자는 별개다

```cpp
ComPtr<ID3D11Buffer> vertexBuffer;
HRESULT result = device->CreateBuffer(&buffer, &initial, vertexBuffer.GetAddressOf());
Check(result, "Create vertex buffer");
```

result에는 상태 코드가 들어간다. 새 객체 포인터는 세 번째 출력 인자를 통해 vertexBuffer 안에 기록된다. 함수 하나가 상태와 결과 객체를 서로 다른 경로로 전달하는 것이다.

| 표현 | 뜻 |
| --- | --- |
| HRESULT | 성공·실패를 담는 Windows 상태 코드 타입 |
| FAILED(result) | 실패 상태인지 검사. 0이 성공일 수도 있어 bool처럼 검사하지 않음 |
| void | C++ 반환값이 없음. 상태 변경이나 작업 요청은 가능 |
| UINT | Windows의 부호 없는 정수 타입 |
| SIZE_T | 이 플랫폼의 크기·바이트 수를 담는 정수 타입 |
| nullptr | 유효한 대상을 지정하지 않은 포인터 값. 생략 가능 여부는 API마다 다름 |
| &일반변수 | 변수 주소. 읽기 입력인지 출력용인지는 함수 정의에 따름 |

ComPtr의 & 연산자는 일반 변수와 다르게 재정의되어 있다. 기존 참조를 해제한 뒤 결과를 받을 수 있다. 비어 있는 ComPtr에 받을 때는 GetAddressOf(), 기존 객체를 교체할 때는 ReleaseAndGetAddressOf()라는 명시적인 표현도 읽을 수 있어야 한다.

## 3단계: Device, Context, SwapChain

| 현재 변수 | 타입 | 뜻 |
| --- | --- | --- |
| device | ComPtr<ID3D11Device> | 버퍼·셰이더·View·상태 객체 생성 |
| context | ComPtr<ID3D11DeviceContext> | 상태 연결과 렌더링 작업 요청 |
| swapChain | ComPtr<IDXGISwapChain> | 표시할 버퍼와 Present 관리 |
| swap | DXGI_SWAP_CHAIN_DESC | SwapChain 생성 설정 |
| levels | D3D_FEATURE_LEVEL 배열 | 요청할 기능 수준 목록 |
| flags | UINT | Debug Layer 같은 생성 옵션 |

D3D11CreateDeviceAndSwapChain은 이름 그대로 두 객체를 만들고 Immediate Context도 돌려준다. [공식 인자 정의](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/nf-d3d11-d3d11createdeviceandswapchain)와 현재 값은 다음과 같다.

| 순서 | 현재 인자 | 방향 | 의미 |
| --- | --- | --- | --- |
| 1 | nullptr | 입력 | 특정 어댑터 직접 지정 생략 |
| 2 | HARDWARE 또는 WARP | 입력 | 실제 GPU / 소프트웨어 드라이버 |
| 3 | nullptr | 입력 | 별도 소프트웨어 모듈 생략 |
| 4 | flags | 입력 | 장치 생성 옵션 |
| 5 | levels | 입력 | 이 실습은 11_0 목록 지정 |
| 6 | 1 | 입력 | levels의 원소 개수 |
| 7 | D3D11_SDK_VERSION | 입력 | API가 요구하는 SDK 버전 값 |
| 8 | &swap | 입력 | SwapChain 설명의 주소 |
| 9 | swapChain.ReleaseAndGetAddressOf() | 출력 | SwapChain 포인터를 쓸 자리 |
| 10 | device.ReleaseAndGetAddressOf() | 출력 | Device 포인터를 쓸 자리 |
| 11 | nullptr | 출력 생략 | 선택된 기능 수준을 따로 받지 않음 |
| 12 | context.ReleaseAndGetAddressOf() | 출력 | Immediate Context 포인터를 쓸 자리 |

반환형은 HRESULT다. levels를 nullptr로 전달하는 첨부 예시와 달리, 실제 실습은 명시적으로 11_0을 요청한다. Graphics Tools 누락 오류일 때만 Debug Layer 없이 재시도한다.

swap의 핵심 필드는 BufferDesc.Format=R8G8B8A8_UNORM, SampleDesc.Count=1, BufferCount=2, OutputWindow=window, Windowed=TRUE, SwapEffect=FLIP_DISCARD다. R/G/B/A 각 8비트 픽셀 형식, MSAA 없음, 표시용 버퍼 두 개라는 뜻이다. 버퍼 수는 삼각형 수가 아니다. 자세한 구조체 설명은 노트 12다.

## 보조 함수 E: Back Buffer와 RTV

```cpp
swapChain->GetBuffer(0, IID_PPV_ARGS(&backBuffer));
device->CreateRenderTargetView(backBuffer.Get(), nullptr, &target);
```

GetBuffer는 HRESULT를 반환한다. 0은 가져올 버퍼 번호이고, IID_PPV_ARGS는 요청할 인터페이스 ID와 출력 포인터 주소라는 두 인자를 구성하는 매크로다. 결과는 ComPtr<ID3D11Texture2D> backBuffer에 받는다.

CreateRenderTargetView도 HRESULT를 반환한다. 입력은 원본 이미지 리소스와 View 설명이며 nullptr는 이 리소스에 맞는 기본 설명을 뜻한다. 마지막 인자로 새 RTV 포인터를 받는다. 실습의 지역 변수 target이 반환되어 Run의 renderTarget이 된다. Back Buffer는 이미지이고 RTV는 그 이미지를 출력 용도로 접근하는 View다. View를 만들 때 이미지를 하나 더 복사하지 않는다.

## 4단계: 정점 데이터와 CreateBuffer

| 현재 이름 | 타입 | 값 또는 용도 |
| --- | --- | --- |
| Vertex | C++ struct | x/y/z와 r/g/b, 총 24바이트 |
| TriangleVertices | Vertex 배열 | CPU의 정점 세 개, 총 72바이트 |
| buffer | D3D11_BUFFER_DESC | GPU 접근용 버퍼 설명 |
| initial | D3D11_SUBRESOURCE_DATA | 최초 복사할 데이터 설명 |
| vertexBuffer | ComPtr<ID3D11Buffer> | 생성한 버퍼를 참조 |

```cpp
buffer.ByteWidth = sizeof(TriangleVertices); // 전체 72바이트.
buffer.Usage = D3D11_USAGE_IMMUTABLE;         // 생성 후 내용 변경 없음.
buffer.BindFlags = D3D11_BIND_VERTEX_BUFFER;
initial.pSysMem = TriangleVertices;          // CPU 배열의 시작 주소.
Check(device->CreateBuffer(&buffer, &initial, &vertexBuffer), "Create vertex buffer");
```

CreateBuffer의 입력은 설명 주소와 초기 데이터 주소이고, 세 번째는 출력용 버퍼 포인터 주소다. 반환값은 HRESULT다. pSysMem은 초기 데이터의 시스템 메모리 주소라고 읽는다. 일반 정점 버퍼의 StructureByteStride는 {} 초기화 값 0이며, IA에서 사용할 정점 stride와 다른 필드다.

첨부 자료의 DEFAULT도 유효한 별도 사용 방식이지만 현재 원본 정점 버퍼는 IMMUTABLE이다. 실습 02·03의 자주 바꾸는 상수 버퍼는 DEFAULT로 만들고 UpdateSubresource로 갱신한다. CPU 배열과 GPU 접근용 리소스는 같은 C++ 변수가 아니다. 자세한 설명은 노트 13이다.

## 보조 함수 D / 5단계: 셰이더 준비

현재 프로젝트는 메모리 문자열을 받는 D3DCompile 대신 **파일 경로를 받는 D3DCompileFromFile**을 사용한다. 두 함수의 인자 목록을 그대로 섞으면 안 된다. [파일 컴파일 함수 정의](https://learn.microsoft.com/en-us/windows/win32/api/d3dcompiler/nf-d3dcompiler-d3dcompilefromfile)를 기준으로 읽는다.

| 현재 인자 | 방향 | 뜻 |
| --- | --- | --- |
| ShaderPath().c_str() | 입력 | HLSL 파일의 wchar_t 경로 |
| nullptr | 입력 | 별도 매크로 정의 없음 |
| nullptr | 입력 | 별도 include 처리기 없음. 현재 파일은 include를 사용하지 않음 |
| entry | 입력 | VSMain 또는 PSMain 진입 함수 이름 |
| target | 입력 | vs_5_0 또는 ps_5_0 컴파일 대상 |
| D3DCOMPILE_ENABLE_STRICTNESS | 입력 | 엄격한 문법 검사 옵션 |
| 0 | 입력 | 두 번째 옵션 묶음 미사용 |
| &code | 출력 | 컴파일된 바이트코드의 ID3DBlob |
| &errors | 출력 | 컴파일 진단 문자열의 ID3DBlob |

반환형은 HRESULT다. 컴파일은 CPU에서 수행한다. Blob은 이 코드에서 바이트 데이터 묶음으로 생각하면 된다. CompileShader는 우리가 만든 보조 함수이고, 위 API 호출과 오류 처리를 감싸 ComPtr<ID3DBlob>을 반환한다.

vsCode/psCode는 바이트코드, vertexShader/pixelShader는 그 바이트코드로 만든 DX11 셰이더 객체다. CreateVertexShader / CreatePixelShader의 인자 순서는 바이트코드 주소, 바이트 크기, 클래스 연결 정보(nullptr), 결과 포인터 주소다. 반환형은 HRESULT다. GetBufferPointer()와 GetBufferSize()는 Blob의 메모리 주소와 크기를 꺼낸다. 객체를 만들었다고 셰이더가 즉시 실행되지는 않는다.

VSMain, PSMain, VertexInput, PixelInput은 개발자가 붙인 이름이다. 진입 함수 이름을 바꾸면 컴파일 호출도 맞춰야 한다. POSITION/COLOR는 이 코드의 시맨틱 연결 약속이며 Input Layout과 HLSL을 함께 바꾸면 이름을 바꿀 수 있다. SV_POSITION과 SV_TARGET은 시스템 시맨틱이므로 일반 변수명처럼 임의로 바꾸지 않는다. SV_POSITION은 VS 출력에서는 Clip 위치, PS 입력에서는 화면 위치라는 단계 차이도 있다.

## 6단계: Input Layout과 Rasterizer State 생성

```cpp
device->CreateInputLayout(elements, 2,
    vsCode->GetBufferPointer(), vsCode->GetBufferSize(), &inputLayout);
device->CreateRasterizerState(&raster, &rasterizer);
```

두 함수는 HRESULT를 반환한다. 첫 함수는 속성 설명 배열, 설명 수 2, VS 바이트코드 주소와 바이트 크기를 입력받고 Input Layout 객체를 출력한다. **2는 POSITION/COLOR 두 속성의 개수**다. 정점 세 개와 구별한다. VS 바이트코드는 입력 서명과의 대응을 확인하는 데 사용한다.

elements의 각 항목은 시맨틱 이름·번호, 읽을 형식, 버퍼 슬롯, 속성 시작 바이트, 정점별/인스턴스별 구분, 인스턴스 간격 순서다. POSITION은 R32G32B32_FLOAT를 offset 0에서, COLOR는 같은 형식을 offset 12에서 읽는다. 이 형식 이름의 R/G/B는 위치 데이터에도 사용할 수 있다.

두 번째 함수는 raster 설명을 입력받아 rasterizer 상태 객체를 출력한다. raster는 구조체이고 rasterizer는 COM 상태 객체다. FillMode/CullMode/DepthClipEnable의 역할은 노트 21을 참고한다.

## 7단계: 매 프레임 연결하는 함수들

아래는 모두 현재 코드에서 사용하는 인자 순서다. 반환형은 void이며 생성 결과 객체를 돌려주지 않는다. Clear는 버퍼 초기화 요청이고, Set은 연결 상태 설정이다.

| 함수 | 인자 순서 | 결과 |
| --- | --- | --- |
| ClearRenderTargetView | renderTarget.Get(), background | RTV가 가리키는 이미지를 RGBA로 채울 요청 |
| OMSetRenderTargets | 1, renderTarget.GetAddressOf(), nullptr | RTV 하나 연결, DSV 없음 |
| RSSetViewports | 1, &viewport | Viewport 하나의 값 설정 |
| RSSetState | rasterizer.Get() | 만든 래스터화 상태 연결 |
| IASetVertexBuffers | 0, 1, vertexBuffer.GetAddressOf(), &stride, &offset | 슬롯 0에 버퍼 하나 연결 |
| IASetInputLayout | inputLayout.Get() | 정점 속성 해석 규칙 연결 |
| IASetPrimitiveTopology | TRIANGLELIST | 정점 세 개씩 독립 삼각형으로 취급 |
| VSSetShader | vertexShader.Get(), nullptr, 0 | VS 연결, 클래스 인스턴스 목록 없음 |
| PSSetShader | pixelShader.Get(), nullptr, 0 | PS 연결, 클래스 인스턴스 목록 없음 |

배열을 받는 API에 GetAddressOf()를 쓰는 것은, 여기서는 **이미 가진 객체 포인터 하나를 배열처럼 입력으로 제공**하는 것이다. 같은 GetAddressOf() 표현이라도 함수의 const 포인터 입력 정의에 따라 읽기 용도로 사용된다. '주소를 넘기면 항상 출력 인자'라고 해석하지 않는다. [IASetVertexBuffers의 입력 정의](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/nf-d3d11-id3d11devicecontext-iasetvertexbuffers)를 참고한다.

## Stride와 두 종류의 Offset

```text
속성을 읽을 버퍼 내 바이트 위치
  = 버퍼 시작 offset
  + 정점 번호 × stride
  + Input Layout 속성 offset

두 번째 정점의 COLOR
  = 0 + 1 × 24 + 12 = 36바이트
```

IASetVertexBuffers의 다섯 인자는 시작 슬롯, 버퍼 수, 버퍼 포인터 배열, stride 배열, offset 배열이다. 지금은 각각 하나씩만 전달한다. stride=sizeof(Vertex)=24바이트, 버퍼 시작 offset=0바이트다. Input Layout의 COLOR offset=12는 각 정점 안의 색상 시작 위치다.

viewport는 D3D11_VIEWPORT 값이며 순서는 TopLeftX=0, TopLeftY=0, Width=창 가로, Height=창 세로, MinDepth=0, MaxDepth=1이다. 앞 네 값은 화면 영역, 뒤 두 값은 깊이 매핑 범위다. 실제 색상 이미지 메모리는 RTV가 가리키는 리소스에 있다.

## 8~9단계: Draw와 Present

```cpp
context->Draw(3, 0);
Check(swapChain->Present(1, 0), "Present");
```

Draw의 반환형은 void다. 인자는 처리할 정점 수 3, 시작 정점 번호 0이다. 바이트 단위가 아니다. Present는 HRESULT를 반환하며 표시 동기화 간격 1, 추가 옵션 0을 전달한다. 간격 1이 반드시 60 FPS를 뜻하지는 않는다. 주사율과 시스템 상태에 영향을 받는다. 두 요청 모두 CPU에서 호출하고, CPU 반환 시점과 실제 GPU 완료·표시 시점은 구별한다.

인덱스 렌더링은 이후 내용이다. HelloTriangle에는 Index Buffer가 없고 DrawIndexed도 호출하지 않는다. Index Buffer가 [0,1,2,0,2,3]이라면 DrawIndexed(6,0,0)은 인덱스 6개, 시작 인덱스 0, 정점 번호에 더할 기준값 0으로 두 삼각형을 요청한다. 이때 IASetIndexBuffer로 버퍼·정수 형식·시작 바이트를 별도로 연결해야 한다.

## 창 크기가 바뀌면 쓰는 함수

OMSetRenderTargets(0,nullptr,nullptr)로 출력을 분리하고 renderTarget.Reset()으로 기존 RTV 참조를 놓는다. ResizeBuffers(0,width,height,DXGI_FORMAT_UNKNOWN,0)는 기존 버퍼 수·형식은 유지하면서 크기를 바꾸며 HRESULT를 반환한다. 이후 새 Back Buffer로 RTV를 다시 만든다. 이전 View가 새 버퍼를 자동으로 가리킨다고 생각하면 안 된다.

## 종료 확인과 ComPtr

| 호출 | 입력·출력과 결과 |
| --- | --- |
| device.As(&infoQueue) | 같은 객체의 다른 COM 인터페이스 조회. HRESULT와 결과 포인터 |
| GetNumStoredMessagesAllowedByRetrievalFilter() | 조회 가능한 메시지 수 UINT64 반환 |
| infoQueue->GetMessage(i,nullptr,&size) | i번 메시지에 필요한 바이트 크기 조회. HRESULT |
| infoQueue->GetMessage(i,message,&size) | 확보한 공간과 크기를 넘겨 내용 수신. size는 입출력 |
| context->ClearState() | void. 연결 상태를 초기화하고 참조를 분리 |
| context->Flush() | void. 남은 명령 제출 요청. GPU 완료 대기는 아님 |

GetMessage의 size는 두 번째 호출에서는 제공한 메모리 크기를 알려주는 입력이기도 하다. 이 함수는 Win32의 메시지 루프용 GetMessageW와 다른 메서드다. 현재 실습은 경고를 출력하고 ERROR/CORRUPTION이면 실패 처리한다. Debug Layer는 모든 시각적 오류나 누수를 자동 증명하지 않는다.

| ComPtr 표현 | 목적 |
| --- | --- |
| Get() | 가지고 있는 객체 포인터를 입력으로 전달 |
| GetAddressOf() | 내부 포인터 저장 위치의 주소. 기존 참조를 먼저 해제하지 않음 |
| ReleaseAndGetAddressOf() | 기존 참조를 해제한 뒤 새 결과를 받을 주소 |
| Reset() | 가진 COM 참조 해제 |
| As() | QueryInterface로 다른 COM 인터페이스 조회 |

범위를 벗어난 ComPtr은 자신이 가진 참조를 해제한다. 다른 ComPtr이나 Context 등이 참조를 유지하면 그 객체가 즉시 소멸하지 않을 수 있다. 가비지 컬렉터와 구분한다.

## 실습 02·03에서 추가된 호출

UpdateSubresource(buffer,0,nullptr,&data,0,0)는 CPU의 data를 지정한 전체 버퍼에 복사하는 갱신 요청이며 void다. VSSetConstantBuffers(0,1,buffer주소)는 VS의 상수 버퍼 슬롯 0에 하나를 연결하며 void다. HLSL register(b0)에 대응하고 IA의 정점 버퍼 슬롯 0과 별개다. 실습 02는 이동량 16바이트, 실습 03은 행렬 64바이트를 전달한다.

## 스스로 분류해 보기

1. CreateInputLayout은 생성·연결·실행 중 무엇인가?
2. VSSetShader를 부르면 그 순간 모든 정점 계산이 끝나는가?
3. IASetVertexBuffers의 offset=0과 Draw의 시작 정점=0은 단위가 같은가?
4. CreateBuffer의 HRESULT와 vertexBuffer는 각각 어디로 나오는가?
5. ClearState가 화면을 배경색으로 지우는가?

답: 1 생성, 2 아니며 Draw의 작업에서 사용, 3 바이트와 정점 번호로 다름, 4 반환값과 출력 인자, 5 아니며 ClearRenderTargetView와 역할이 다름.

## 자료를 현재 코드와 맞출 때 보완한 부분

첨부 자료의 예시 변수 vertices/rtv/vsBlob/rasterState는 현재 코드에서 TriangleVertices/renderTarget/vsCode/rasterizer에 대응한다. DEFAULT 정점 버퍼와 메모리 기반 D3DCompile 예시는 현재의 IMMUTABLE·D3DCompileFromFile과 구분했다. 실제 초기 창 목표는 960×720이며 Viewport는 매 프레임 Client Area 크기를 따른다. 현재 사용하지 않는 DrawIndexed는 별도 확장 개념으로 표시했다. 자료에 남아 있던 인터랙티브 예제 자리표시자는 위 이해 확인 문제로 바꿨다.

주제별 자세한 설명은 노트 12~15, 18~21과 현재 코드 링크를 함께 본다. 이름 풀이를 확인한 뒤 **무엇을 입력받고 무엇을 바꾸는 함수인지** 말할 수 있으면 다음 코드를 읽기가 쉬워진다.

## 2026년 11월 30일 첨부 자료 보완: 실습별 숫자와 새 API

다시 첨부된 함수 사전의 공통 내용은 이 노트에 통합했다. 예시 이름·초기화 방식은 앞서 설명한 HelloTriangle 기준으로 읽으며, 실습 04·05에서 달라지는 값을 혼동하지 않는다.

| 항목 | 실습 01 | 실습 04 | 실습 05 |
| --- | --- | --- | --- |
| 정점 하나의 데이터 | 위치·색상 | 위치·면 색상 | 위치·면 색상·UV |
| Vertex stride | 24바이트 | 24바이트 | 32바이트 |
| Input Layout 속성 수 | 2 | 2 | 3 |
| 정점/인덱스 수 | 3 / 없음 | 24 / 36 | 24 / 36 |
| 그리기 | Draw(3,0) | DrawIndexed(36,0,0) | DrawIndexed(36,0,0) |
| 출력 연결 | RTV | RTV + DSV | RTV + DSV |
| 셰이더 추가 입력 | 정점 속성 | VS 행렬·색상 b0 | VS b0, PS 옵션 b1·SRV t0·Sampler s0 |

실습 02의 이동 버퍼는 16바이트, 03의 행렬 버퍼는 64바이트, 04·05의 물체 버퍼는 80바이트다. 05에는 별도로 PS 텍스처 옵션 16바이트를 추가했다. 상수 버퍼 크기는 한 가지 고정 크기가 아니라 각 셰이더의 메모리 배치에 맞춘다.

| API | 입력 | 출력 또는 변경 | 반환형 |
| --- | --- | --- | --- |
| CreateTexture2D | 이미지 크기·형식·용도와 초기 픽셀 | Texture2D 포인터를 출력 인자로 받음 | HRESULT |
| CreateDepthStencilView | 깊이 텍스처와 View 설명 | DSV 포인터 | HRESULT |
| CreateDepthStencilState | 깊이·스텐실 비교 규칙 | 상태 객체 포인터 | HRESULT |
| ClearDepthStencilView | DSV, Clear 플래그, 깊이, 스텐실 값 | 깊이 버퍼 초기화 요청 | void |
| OMSetDepthStencilState | 상태 객체, 스텐실 참조값 | 깊이 비교 규칙 연결 | void |
| CreateShaderResourceView | 읽을 리소스와 View 설명 | SRV 포인터 | HRESULT |
| CreateSamplerState | 필터·주소·LOD 규칙 | Sampler State 포인터 | HRESULT |
| PSSetShaderResources | 시작 슬롯, 개수, SRV 포인터 배열 | PS의 t 슬롯 연결 | void |
| PSSetSamplers | 시작 슬롯, 개수, Sampler 포인터 배열 | PS의 s 슬롯 연결 | void |
| PSSetConstantBuffers | 시작 슬롯, 개수, Buffer 포인터 배열 | PS의 b 슬롯 연결 | void |

CreateTexture2D는 색상·깊이 텍스처에 공통으로 쓰는 생성 함수다. BindFlags와 View 사용 목적이 다르다. SRV는 Shader Resource View, 즉 셰이더 읽기용 View다. Sampler는 UV에서 색을 읽는 규칙이며 픽셀 데이터 자체를 보관하는 리소스는 아니다.

실습 05의 SysMemPitch=256은 CPU 이미지에서 다음 행까지의 바이트 간격이다. Vertex stride=32, UV 속성 offset=24, 정점 버퍼 시작 offset=0과 다른 기준이다. 64×64 RGBA 배열의 전체 16,384바이트와도 구별한다. 외부 이미지나 GPU 읽기에서는 padding이 있을 수 있으므로 행 간격을 별도로 확인한다.

첨부 자료 끝의 다른 채팅에서 노트를 읽는 방법은 노트 25에 따로 정리했다. 기존 노트 22를 중복 생성하지 않고, 이 보완과 새 실습 코드 경로를 함께 관리한다.

## 실습 06~15에서 이어지는 API

정점 데이터는 POSITION 12바이트·NORMAL 12바이트·UV 8바이트로 총 32바이트다. 예전 COLOR를 법선으로 교체했으므로 의미와 Input Layout을 함께 확인한다. Frame b0는 160바이트, Object b1은 144바이트, Post b2는 16바이트다. 인스턴싱의 stream 1 역시 World·법선 행렬·색상 144바이트이며, 상수 버퍼와는 다른 정점 입력 경로다.

| 호출 | 새로 이해할 역할 |
| --- | --- |
| RegisterRawInputDevices / GetRawInputData | 상대 마우스 입력을 CPU 카메라 방향으로 연결 |
| XMMatrixLookToLH | 카메라 위치·방향·Up으로 View 계산 |
| XMMatrixInverse / XMMatrixTranspose | 비균등 확대의 법선 변환 |
| CreateTexture2D + RTV/SRV | 장면 결과를 이미지로 기록한 뒤 읽기 |
| SampleCmpLevelZero | 빛의 깊이와 비교해 그림자 판정 |
| Map(WRITE_DISCARD) / Unmap | 동적 인스턴스 데이터를 GPU 입력에 복사 |
| DrawIndexedInstanced | 한 메시의 여러 물체를 인스턴스 수만큼 그리기 |
| CreateQuery / Begin / End / GetData | GPU timestamp를 비동기로 수집 |

세부 입력·출력과 한계는 각 노트 26~35의 '코드와 DX11 연결'을 읽는다. 타임스탬프 End는 그 시점의 GPU 작업 완료를 CPU에서 기다린다는 의미가 아니다. GetData가 S_OK이고 disjoint가 아닌 결과만 시간으로 해석한다.

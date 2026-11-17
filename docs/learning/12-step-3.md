# 3단계: DX11의 그리기 기반 준비

3단계는 Run 초반에 한 번 실행한다. 정점이나 셰이더는 아직 준비하지 않는다.

| 객체 | 역할 | 이후 호출 |
| --- | --- | --- |
| Device | 리소스·상태 객체 생성 | CreateBuffer, CreateVertexShader |
| Context | 사용할 객체 연결과 그리기 명령 | IASetVertexBuffers, Draw |
| SwapChain | 표시용 이미지 관리와 표시 요청 | GetBuffer, Present |

ComPtr 세 개의 선언은 생성 결과를 받을 변수를 준비하는 것이다. 물리적인 그래픽카드를 새로 만드는 의미가 아니다.

## 구조체 안의 구조체

```cpp
DXGI_SWAP_CHAIN_DESC swap{};
swap.BufferDesc.Format = DXGI_FORMAT_R8G8B8A8_UNORM;
swap.SampleDesc.Count = 1;
swap.BufferUsage = DXGI_USAGE_RENDER_TARGET_OUTPUT;
swap.BufferCount = 2;
swap.OutputWindow = window;
swap.Windowed = TRUE;
swap.SwapEffect = DXGI_SWAP_EFFECT_FLIP_DISCARD;
```

DESC는 생성 설정이다. BufferDesc는 DXGI_MODE_DESC 타입의 멤버이며 Width, Height, RefreshRate, Format 등을 담는다. SampleDesc는 Count와 Quality를 담는다. `swap.BufferDesc.Format`은 swap 안의 BufferDesc 안의 Format이다.

현재 포맷은 RGBA 각 8비트, 픽셀당 4바이트다. UNORM은 저장된 정수 범위를 0~1 정규화 값으로 해석하는 형식이다. Width/Height는 0이므로 생성 시 창 내부 크기를 사용한다. Sample Count=1, Quality=0으로 MSAA는 사용하지 않는다. BufferCount=2는 이미지 버퍼 수이며 정점 수가 아니다.

기능 수준 배열은 11_0을 요청하고 flags는 Debug Layer를 요청한다. createDevice 람다가 D3D11CreateDeviceAndSwapChain을 호출해 설정을 전달하고 Device/Context/SwapChain 객체를 출력 인수로 받는다. 반환값은 HRESULT다.

Graphics Tools 문제로 DXGI_ERROR_SDK_COMPONENT_MISSING을 받으면 flags=0으로 재시도한다. 모든 하드웨어 오류를 무조건 재시도하지는 않는다. --warp는 소프트웨어 드라이버를 선택한다.

마지막으로 보조 함수 E를 호출해 Back Buffer의 RTV를 얻는다. 끝났을 때 생성용 장치, 명령용 Context, 이미지용 SwapChain, 출력용 RTV가 준비되어 있다. 아직 삼각형은 그려지지 않는다.

참고: [생성 API](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/nf-d3d11-d3d11createdeviceandswapchain), [SwapChain 설정](https://learn.microsoft.com/en-us/windows/win32/api/dxgi/ns-dxgi-dxgi_swap_chain_desc).

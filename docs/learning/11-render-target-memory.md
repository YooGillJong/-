# Back Buffer와 RTV는 서로 다른 역할이다

버퍼는 저장 공간의 일반적인 이름이다. Vertex Buffer는 위치·색상, Index Buffer는 정점 연결 순서, Back Buffer는 렌더링 결과인 픽셀 색상을 저장한다. 현재 Back Buffer는 ID3D11Buffer가 아닌 ID3D11Texture2D 이미지 리소스로 다룬다.

개념적으로 Front Buffer는 표시하는 완성 이미지, Back Buffer는 다음 이미지를 준비하는 공간이다. Back은 메모리 주소 뒤쪽이라는 뜻이 아니다. 실제 화면 표시는 SwapChain, GPU, Windows의 합성·표시 방식이 함께 처리한다.

## 보조 함수 E의 두 작업

```cpp
swapChain->GetBuffer(0, IID_PPV_ARGS(&backBuffer));
device->CreateRenderTargetView(backBuffer.Get(), nullptr, &target);
```

GetBuffer는 이미 SwapChain이 만든 0번 버퍼의 인터페이스를 얻는다. IID_PPV_ARGS는 원하는 인터페이스 타입과 결과 주소를 API에 맞게 전달하는 매크로다.

CreateRenderTargetView는 그 이미지를 출력 대상으로 접근할 RTV를 만든다. 가운데 nullptr은 리소스에 맞는 기본 View 설정을 사용한다는 뜻이다. RTV는 이미지 복사본이 아니다.

```text
Back Buffer: 픽셀 데이터가 들어가는 이미지
RTV: 그 이미지를 렌더링 출력 대상으로 사용할 View
```

반환한 ComPtr<ID3D11RenderTargetView>를 Run에서 보관하고 ClearRenderTargetView와 OMSetRenderTargets에 전달한다. 이 함수 자체는 삼각형을 그리지 않는다.

## CPU 메모리와 GPU 메모리

TriangleVertices는 CPU가 사용하는 일반 프로세스 메모리에 있는 원본 배열이다. CreateBuffer는 그 초기 데이터로 DX11 버퍼 리소스를 만든다. 외장 GPU에서는 시스템 RAM과 VRAM으로 구분해 설명할 수 있지만, 모든 GPU가 물리적으로 완전히 분리된 메모리를 쓰는 것은 아니다. 내장 GPU는 시스템 메모리를 공유할 수 있고, 실제 리소스 배치는 드라이버가 관리한다.

ComPtr 변수 자체는 CPU 쪽 관리 객체다. vertexBuffer 변수 안에 정점 바이트 전체가 들어 있거나 Get()이 GPU 물리 메모리 주소를 돌려준다고 생각하지 않는다.

참고: [RTV 생성](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/nf-d3d11-id3d11device-createrendertargetview), [SwapChain](https://learn.microsoft.com/en-us/windows/win32/direct3d11/overviews-direct3d-11-devices-create-swap-chain).

# 4단계: 정점 배열에서 Vertex Buffer로

```cpp
ComPtr<ID3D11Buffer> vertexBuffer;
D3D11_BUFFER_DESC buffer{};
buffer.ByteWidth = sizeof(TriangleVertices);
buffer.Usage = D3D11_USAGE_IMMUTABLE;
buffer.BindFlags = D3D11_BIND_VERTEX_BUFFER;
D3D11_SUBRESOURCE_DATA initial{};
initial.pSysMem = TriangleVertices;
Check(device->CreateBuffer(&buffer, &initial, &vertexBuffer),
      "Create vertex buffer");
```

## 설정과 데이터 주소

buffer는 어떤 리소스를 만들지, initial은 어떤 데이터로 초기화할지 설명한다. ComPtr 선언은 받을 변수를 준비할 뿐이다.

현재 Vertex는 float 6개다. 이 환경에서 float 하나는 4바이트이므로 정점 하나가 24바이트, 세 개 배열 전체는 72바이트다. ByteWidth에는 정점 수 3이 아닌 전체 크기 72를 전달한다.

IMMUTABLE은 생성 시 데이터를 넣고 이후 내용을 수정하지 않는 사용 방식이다. BindFlags의 VERTEX_BUFFER는 이 버퍼를 정점 입력으로 연결할 용도임을 나타낸다. 나머지 DESC 멤버는 0 초기화 상태를 사용한다.

initial.pSysMem에 배열을 대입하는 표현에서는 첫 정점의 주소가 전달된다. 여기서 데이터가 복사되지는 않는다. **주소를 기록하는 것과 실제 리소스를 생성·초기화하는 것을 구분**한다.

## 실제 생성

CreateBuffer는 설정 주소, 초기 데이터 설명 주소, 결과 포인터를 받을 주소를 받는다. 성공하면 vertexBuffer가 버퍼 객체를 참조하며, Check는 반환된 HRESULT를 검사한다.

```text
CPU 배열 72바이트 + 생성 설정
              ↓ CreateBuffer
초기 데이터가 들어 있는 DX11 정점 버퍼
```

불변 버퍼는 나중에 데이터를 넣는 방식이 아니므로 초기 데이터를 반드시 제공한다. 아직 위치·색상이 어떻게 나뉘는지 해석 규칙은 없다. Input Layout을 6단계에서 준비하고, 7단계에서 버퍼를 연결한 뒤 8단계에 그리기를 요청한다.

참고: [CreateBuffer](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/nf-d3d11-id3d11device-createbuffer), [D3D11_BUFFER_DESC](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/ns-d3d11-d3d11_buffer_desc).

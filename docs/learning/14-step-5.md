# 5단계: 컴파일 결과와 셰이더 객체를 구분하기

4단계가 정점 데이터 준비라면 5단계는 처리 프로그램 준비다.

```cpp
const auto vsCode = CompileShader("VSMain", "vs_5_0");
const auto psCode = CompileShader("PSMain", "ps_5_0");
```

같은 HLSL 파일에서 VSMain과 PSMain을 서로 다른 진입점으로 각각 컴파일한다. vs_5_0은 Vertex Shader Model 5.0, ps_5_0은 Pixel Shader Model 5.0이다. 두 auto 변수의 타입은 ComPtr<ID3DBlob>이며 바이트코드를 보관한다.

## Vertex Shader

```hlsl
PixelInput VSMain(VertexInput input)
{
    PixelInput output;
    output.position = float4(input.position, 1.0);
    output.color = input.color;
    return output;
}
```

정점의 위치·색상을 전달한다. 입력 위치를 Clip 좌표로 그대로 내보내고 w=1로 둔다. 원근 나눗셈 후에도 x/y/z가 유지된다. 여기의 w는 색상 알파가 아니다.

## Pixel Shader

```hlsl
float4 PSMain(PixelInput input) : SV_TARGET
{
    return float4(input.color, 1.0);
}
```

삼각형 내부 위치에 따라 보간된 색을 받아 RGBA로 출력한다. 이번 float4의 마지막 값은 알파다. 입력 구조체의 SV_POSITION도 단계에 따라 VS 출력에서는 Clip 좌표, PS 입력에서는 화면 공간 좌표라는 차이가 있다.

## DX11 객체 생성

```cpp
ComPtr<ID3D11VertexShader> vertexShader;
ComPtr<ID3D11PixelShader> pixelShader;
Check(device->CreateVertexShader(
    vsCode->GetBufferPointer(), vsCode->GetBufferSize(),
    nullptr, &vertexShader), "Create vertex shader");
```

인수는 바이트코드 시작 주소, 바이트 수, 이번에는 생략한 클래스 연결 기능, 생성 결과를 받을 곳이다. PS도 같은 방식으로 psCode를 사용해 만든다.

```text
HLSL 소스
 → D3DCompiler가 바이트코드 생성
 → Device가 DX11 셰이더 객체 생성
 → Context에 연결
 → Draw로 사용 요청
```

5단계는 객체 준비까지만 한다. 셰이더를 컴파일하는 CPU 코드와, 이후 Draw에서 처리에 사용되는 GPU 셰이더를 혼동하지 않는다. 바이트코드는 현재 파일로 저장하지 않고 메모리에서 바로 객체 생성에 사용한다.

참고: [CreateVertexShader](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/nf-d3d11-id3d11device-createvertexshader), [CreatePixelShader](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/nf-d3d11-id3d11device-createpixelshader).

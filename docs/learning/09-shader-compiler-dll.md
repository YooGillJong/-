# 보조 함수 D: HLSL을 컴파일하는 주체

현재 파일은 GLSL이 아니라 HLSL이다. HLSL은 DirectX에서 사용하는 셰이더 언어이고, GLSL도 존재하는 별개의 셰이더 언어로 주로 OpenGL과 함께 사용된다. 예를 들어 HLSL의 float4에 해당하는 GLSL 표기는 vec4다.

## 두 컴파일 경로

```text
Main.cpp → MSVC C++ 컴파일러 → HelloTriangle.exe
Triangle.hlsl → Microsoft HLSL 컴파일러 → 셰이더 바이트코드
```

CompileShader는 D3DCompileFromFile을 호출하는 래퍼다. 엔진이 직접 HLSL 문법 해석기를 구현한 것이 아니다. Microsoft D3DCompiler 라이브러리의 컴파일 코드가 CPU에서 실행된다. GPU가 HLSL 소스 파일을 직접 읽어 컴파일하는 구조가 아니다.

entry는 VSMain/PSMain 같은 시작 함수 이름이고, target은 vs_5_0/ps_5_0 같은 셰이더 종류·모델이다. 결과는 ComPtr<ID3DBlob>으로 받으며 Blob은 바이트 데이터를 담는다. 실패 시 errors Blob의 문장을 꺼내 runtime_error로 전달한다.

## DLL이란?

Dynamic-Link Library는 미리 컴파일된 함수·데이터를 제공하는 파일이다. EXE는 프로그램을 시작하고, DLL은 프로그램이 사용할 기능을 제공한다. 현재의 일반적인 import 연결에서는 프로그램 시작 시 필요한 DLL이 연결된다. 함수를 부를 때마다 별도 컴파일러 EXE를 실행하는 것이 아니다.

컴파일러 DLL 자체는 이미 컴파일되어 있다. 그것이 입력인 HLSL을 컴파일하는 것이다. 컴파일 결과가 반드시 파일이어야 하는 것도 아니다. 현재는 메모리의 Blob을 바로 사용한다.

## 실행 중 컴파일과 사전 컴파일

| 방법 | 흐름 |
| --- | --- |
| 현재 실습 | 시작할 때 HLSL 컴파일 → 객체 생성 |
| 사전 컴파일 | 빌드 중 fxc 등으로 컴파일 → 결과 파일 배포 → 실행 중 읽고 객체 생성 |

개발 중 수정·실험에는 런타임 컴파일이 편하다. 배포에서는 미리 컴파일한 결과를 사용하는 구성이 가능하다. 현재는 초기화할 때 두 셰이더를 준비하고 매 프레임 결과를 재사용한다.

바이트코드는 GPU 종류별 최종 기계어와 동일한 개념은 아니다. DX11과 드라이버가 해당 장치에서 사용할 셰이더를 준비하는 과정은 다음 객체 생성 단계에 이어진다.

참고: [컴파일 API](https://learn.microsoft.com/en-us/windows/win32/api/d3dcompiler/nf-d3dcompiler-d3dcompilefromfile), [오프라인 컴파일](https://learn.microsoft.com/en-us/windows/win32/direct3dtools/dx-graphics-tools-fxc-using).

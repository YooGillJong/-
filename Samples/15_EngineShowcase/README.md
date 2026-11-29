# 실습 15: CPU·GPU 프로파일링과 최종 데모

기능을 통합한 장면에서 CPU의 명령 준비 시간과 GPU timestamp 시간을 별도로 측정합니다. 수치로 병목을 확인하고, 기능 ON/OFF의 화면과 비용을 함께 비교합니다.

## 실행

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target EngineShowcase -Run
```

실행 파일은 build/Debug/EngineShowcase.exe입니다. F1에서 전체 조작법을 확인합니다. F1: 조작 도움말, F2: 와이어프레임, F5: 셰이더 재컴파일, F9: BMP, L/H/P/C/I로 기능 비교

## 이번에 이해할 흐름

```text
CPU steady_clock → render 준비/제출 시간 / GPU disjoint+start/end query → 지연 수집 → CSV/JSON
```

## 직접 확인

1. 제목의 CPU submit과 GPU ms가 서로 다른 측정인지 확인합니다.
2. C/I/H/P로 비용을 바꾸고 reports의 CSV에서 대응하는 GPU frame과 값을 확인합니다.
3. F9로 최종 화면을 저장합니다. 셰이더를 수정하고 F5를 눌러 비교하되 오류 시 이전 Pipeline을 유지하는 코드를 읽습니다.

## 코드와 DX11 연결

TIMESTAMP 두 개를 TIMESTAMP_DISJOINT 범위 안에서 기록합니다. Frequency로 ms로 환산하며 Disjoint이면 버립니다. 8개 query slot을 돌려 쓰고 GetData(DONOTFLUSH)가 S_OK인 결과만 읽습니다. GPU 미완료면 강제로 기다리지 않고 다음 프레임에 확인합니다. F5는 임시 Pipeline 전체가 성공한 뒤 교체합니다.

## 읽는 순서

1. Samples/15_EngineShowcase/GpuProfiler.h
2. Samples/Progressive/Lesson.cpp
3. Samples/Progressive/Renderer.cpp

Main.cpp는 단계 번호로 공통 실행부를 여는 진입점입니다. Samples/Progressive/Lesson.cpp는 Win32 입력·실행 루프·검증, Renderer.cpp는 pass 연결과 Draw를 담당합니다. 처음에는 위의 해당 기능 코드와 Renderer의 관련 분기만 읽습니다. 06~15는 같은 호스트와 HLSL을 공유하며 번호에 따라 후속 기능을 활성화합니다. 01~05는 독립된 기존 코드로 유지합니다.

## 검증

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target EngineShowcase -Test
```

완료된 유효 GPU timestamp 표본, CPU/GPU CSV 열, 전체 렌더링 기능 이미지 검사, 정상 셰이더 재로드와 Debug Layer를 확인합니다. 실제 마우스·잘못된 HLSL 편집 복구의 사용자 흐름은 별도 수동 확인 항목입니다.

스모크는 64프레임 동안 키 메시지로 기능을 전환하고 실제 화면을 읽어 비교합니다. 결과는 build/Debug/course/reports/lesson15-warp.json, 화면은 course/captures에 기록합니다. 실제 GPU 실행은 --warp 없이 --smoke-test를 사용하며 -gpu 파일로 분리합니다.

## 범위와 한계

CPU 수치는 Renderer::render 호출 범위이며 입력·게임 로직·Present 대기를 제외합니다. GPU 수치는 shadow/main/post 렌더링 범위이며 Present와 캡처를 제외합니다. CPU frame과 비동기 GPU frame이 다를 수 있어 CSV에 둘 다 기록합니다. WARP 수치는 실제 GPU 성능 수치로 해석하지 않습니다. 제품용 엔진의 모든 기능을 완성한 것은 아닙니다.

## 이해 확인

CPU submit 1ms와 GPU 5ms가 같은 프레임에서 수집되었다고 단정할 수 있는가?

이전: 실습 14 절두체 컬링과 GPU 인스턴싱. 이 단계로 06~15 DX11 실습 구현을 마칩니다. CPU 렌더러·DX12·Vulkan은 별도 후속 과정입니다.

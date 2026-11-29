# 실습 08: OBJ 모델과 PPM 이미지 파일 읽기

파일 바이트를 해석해 CPU의 Mesh와 Image를 만들고, 이후 GPU 버퍼·Texture2D를 생성합니다. 파일을 읽는 일과 GPU에 올리는 일을 분리합니다. 예제는 직접 작성한 피라미드 모델과 줄무늬 이미지입니다.

## 실행

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target AssetLoadingLab -Run
```

실행 파일은 build/Debug/AssetLoadingLab.exe입니다. F1에서 전체 조작법을 확인합니다. T: 파일 텍스처 켜기·끄기, L: 조명, 07번 카메라 조작 유지

## 이번에 이해할 흐름

```text
OBJ/PPM 파일 → 파서 → CPU Mesh/Image → UploadMesh/UploadImage → VB/IB/SRV → Draw
```

## 직접 확인

1. 주황 큐브가 파일에서 읽은 피라미드로 바뀌는 것을 확인합니다.
2. Assets의 원본 모델이나 색상을 바꾸고 다시 빌드하면 실행 폴더로 복사됩니다.
3. 없는 인덱스·잘린 PPM 같은 잘못된 파일은 오류로 처리되는지 CPU 테스트를 읽습니다.

## 코드와 DX11 연결

OBJ의 v/vt/vn/f를 읽으며 양수·음수 인덱스를 지원합니다. 법선이 없으면 삼각형의 두 변을 외적해 만듭니다. 볼록 다각형은 fan으로 삼각형화합니다. PPM은 P3 헤더·크기·최대값·RGB를 읽어 RGBA 8비트로 바꿉니다. UV의 v는 이미지 원점에 맞춰 1-v로 변환합니다.

## 읽는 순서

1. Samples/08_AssetLoading/AssetLoader.h
2. Samples/08_AssetLoading/AssetLoader.cpp
3. Samples/08_AssetLoading/Assets/model.obj
4. Samples/08_AssetLoading/Assets/albedo.ppm

Main.cpp는 단계 번호로 공통 실행부를 여는 진입점입니다. Samples/Progressive/Lesson.cpp는 Win32 입력·실행 루프·검증, Renderer.cpp는 pass 연결과 Draw를 담당합니다. 처음에는 위의 해당 기능 코드와 Renderer의 관련 분기만 읽습니다. 06~15는 같은 호스트와 HLSL을 공유하며 번호에 따라 후속 기능을 활성화합니다. 01~05는 독립된 기존 코드로 유지합니다.

## 검증

```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -Target AssetLoadingLab -Test
```

실제 모델 18인덱스, 음수 인덱스, 이미지 크기와 범위, 잘못된 OBJ·PPM 거절, 로딩한 모델의 렌더링을 확인합니다.

스모크는 64프레임 동안 키 메시지로 기능을 전환하고 실제 화면을 읽어 비교합니다. 결과는 build/Debug/course/reports/lesson08-warp.json, 화면은 course/captures에 기록합니다. 실제 GPU 실행은 --warp 없이 --smoke-test를 사용하며 -gpu 파일로 분리합니다.

## 범위와 한계

교육용 OBJ와 ASCII PPM(P3) 범위입니다. glTF·FBX·MTL·오목 다각형·스키닝·PNG/JPEG 로더는 구현하지 않았습니다. 3D 파일 전체 규격을 지원하는 범용 importer라고 해석하지 않습니다.

## 이해 확인

CPU 파서가 성공한 것과 GPU 리소스 생성이 성공한 것은 어떻게 다른가?

이전: 실습 7 마우스와 WASD 자유 이동 카메라. 다음: 실습 9 Scene·Transform과 부모/자식 관계.

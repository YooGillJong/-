# 실습 06 이후 이론: Specular·PBR·Material·glTF

> 정리: 2026-12-07 · 대화에서 학습한 **이론 요약**, 코드 미반영 · 상태: 학습 중  
> 기존 실습 06([노트 26](26-lighting.md))의 방향광/Lambert를 확장하는 참고 노트이며, **다음 학습 우선순위는 조명 심화가 아닌 실습 07~15의 엔진 구조**다.

## 1. Lambert에서 Blinn–Phong으로

표면 점 P에서 단위 벡터를 정의한다.

- **N**: 표면의 바깥쪽 법선
- **L**: 표면에서 광원을 향한 방향
- **V**: 표면에서 카메라를 향한 방향
- **H**: \`normalize(L+V)\`, 빛과 시선의 Halfway Vector
- **R**: 들어오는 빛 \`-L\`의 거울 반사 방향

Lambert diffuse: \`diffuse = max(dot(N,L), 0)\`.

Phong specular:

\[
R=2(N\cdot L)N-L,\qquad I_s=k_s\max(R\cdot V,0)^p
\]

Blinn–Phong specular:

\[
H=\operatorname{normalize}(L+V),\qquad I_s=k_s\max(N\cdot H,0)^p
\]

\`p\`는 shininess 지수로 클수록 하이라이트가 **좁아진다**. 같은 \`p\`로 Phong과 Blinn–Phong이 동일한 모양이 되는 것은 아니다. 일반적인 단면 불투명 표면의 직접광에서는 \`N·L>0\` 여부도 검사한다. L+V가 0에 가까울 때 H 정규화도 예외 처리한다. 모델과 광원/카메라의 벡터는 **같은 좌표계**여야 한다.

기존 실습 06에는 방향광의 diffuse와 ambient만 구현되어 있으며, 이 정반사광 코드는 **추가 구현 계획**에 해당한다.

## 2. Mesh·Material·Shader의 구분

- **Mesh**: 정점 위치/인덱스/법선/UV — 형태와 표면 속성 데이터.
- **Material**: Base Color, Metallic, Roughness, Normal Texture 등 표면 특성 설정.
- **Shader**: 해당 재질을 조명/카메라와 결합해 픽셀을 계산하는 GPU 프로그램.

같은 Mesh를 여러 Material로 렌더링하거나, 같은 셰이더로 Material 값만 바꾸는 것이 가능하다. Material을 독립적인 객체로 만드는 이유는 리소스 공유, 데이터 중심 관리, 파이프라인 재사용 때문이다.

## 3. Metallic–Roughness PBR

- **Metallic = 0**: 비금속. 확산광과 일반적으로 무채색에 가까운 표면 정반사를 표현.
- **Metallic = 1**: 금속. 단순 표면 모델에서는 diffuse를 0으로 두고 반사광에 물질의 색을 반영.
- **Roughness**: 표면을 구성하는 미세면 법선 방향의 퍼짐 정도. 작을수록 날카로운 하이라이트, 클수록 넓고 흐린 하이라이트. Blinn–Phong shininess와 같은 값은 아니다.

**Microfacet BRDF**의 대표적인 Cook–Torrance 정반사 항:

\[
f_s=\frac{D\,F\,G}{4(N\cdot L)(N\cdot V)}
\]

여기서
- **D**: 미세면 법선 분포(NDF; 예: GGX). H 방향에 적합한 미세면이 얼마나 분포하는가.
- **F**: Fresnel. 시선/입사각에 따른 반사율. Schlick 근사 \`F = F0 + (1-F0)(1-dot(V,H))^5\`.
- **G**: Geometry/Masking-Shadowing. 미세면이 서로 반사와 시야를 가리는 정도.

GGX 분포의 한 형태 (\`a = roughness²\`로 두는 관례):

\[
D_{\mathrm{GGX}}=\frac{a^2}{\pi[(N\cdot H)^2(a^2-1)+1]^2}
\]

D는 단순한 밝기 스위치가 아니라 **확률 밀도 형태의 법선 분포**이며 1보다 커질 수 있다. F0는 비금속에서 흔히 약 0.04로 근사하고 금속에서는 RGB 반사율을 이용한다. BRDF는 최종 픽셀 색이 아니며, 광원 radiance와 \`max(N·L,0)\` 등을 결합해야 한다. 분모는 0 근처의 수치 문제를 처리해야 한다. 에너지 보존을 고려하여 확산광과 정반사광의 배분을 조정한다.

IBL(Image-Based Lighting)은 환경 맵을 통해 주변에서 들어오는 빛을 반영하며, 직접광 하나만 있는 금속이 어둡게 보이는 문제를 보완하는 데 중요하다. 현재 학습에서는 **이해 수준으로 보류**, 심화 구현은 우선순위 낮음.

## 4. glTF는 무엇인가?

**glTF (GL Transmission Format)**는 Khronos의 3D 에셋 전달 표준이지 DX11/Vulkan 같은 그래픽 API가 아니다.

- \`.gltf\`: JSON으로 장면/리소스 구조 설명. 바이너리나 이미지가 외부 파일 또는 내장 데이터일 수 있다.
- \`.glb\`: JSON과 바이너리 청크를 한 컨테이너에 묶는 형태.
- Mesh의 POSITION, NORMAL, TEXCOORD, 인덱스뿐 아니라 Material, 텍스처, 노드 계층, 애니메이션 등을 담을 수 있다.
- **buffer**: 데이터 바이트 배열 → **bufferView**: 부분 영역 → **accessor**: 요소 타입/개수와 접근 방법.
- glTF 자체는 HLSL 셰이더를 구현하지 않는다. 엔진이 Material 값을 읽어 자신의 Shader/Buffer/SRV 등에 대응시킨다.
- glTF 2.0의 금속-거칠기 텍스처는 보통 G=Roughness, B=Metallic 채널을 사용한다.

현재 저장소 **실습 08은 교육용 OBJ와 ASCII PPM 파서**를 사용하므로 glTF는 새 자산 로더의 후속 주제이며 현재 구현된 기능이 아니다.

## 연계 학습·공식 참고

- [26: 법선/Lambert 조명](26-lighting.md) → [28: OBJ/PPM 에셋 로딩](28-asset-loading.md) → [30: GPU 리소스 캐시](30-resource-cache.md)
- [Khronos glTF 2.0 Specification](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html)
- [LearnOpenGL PBR Theory](https://learnopengl.com/PBR/Theory)

## 이해 확인

1. 카메라만 이동해도 Specular가 달라지는 이유는?
2. Metallic과 Roughness는 왜 다른 속성인가?
3. glTF의 bufferView/accessor는 기존 Vertex Buffer의 오프셋/타입과 어떻게 연결되는가?
4. 현재 저장소의 자산 파서는 glTF를 직접 읽을 수 있는가? (아니오)

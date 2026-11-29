import {readFileSync,writeFileSync} from 'node:fs';
const lessons=[
 {n:6,folder:'06_Lighting',target:'LightingLab',slug:'lighting',title:'법선과 기본 조명',files:['Samples/06_Lighting/Scene.hlsl','Samples/Progressive/Types.h'],
  concept:'표면의 방향인 법선 N과 표면에서 광원으로 향하는 단위 방향 L의 내적을 이용해 밝기를 계산합니다. dot(N,L)이 음수면 0으로 제한하고 환경광을 더합니다. 지금까지 직접 정한 면별 밝기를 셰이더의 계산으로 바꿉니다.',
  flow:'CPU World와 inverse-transpose 계산 → 상수 버퍼 → VS 법선 변환 → PS 보간 법선 normalize → Lambert diffuse + ambient',
  keys:'L: 조명 켜기·끄기, N: 법선 색상 표시, T: 텍스처, Space: 물체 회전',
  api:'VS/PS 상수 버퍼 b0에는 카메라·광원·옵션, VS b1에는 World·법선 행렬·색상을 전달합니다. float3 NORMAL은 Vertex의 바이트 12에서 읽습니다. diffuse=saturate(dot(normalize(N), normalize(-lightDirection)))이며 lightDirection은 빛이 진행하는 방향입니다.',
  steps:['L을 꺼서 조명 전의 기본 색상을 확인합니다.','L을 켜고 Space로 물체를 회전시킵니다. 같은 광원 아래에서 표면 방향에 따라 밝기가 바뀝니다.','N으로 World 법선을 RGB로 표시합니다. 색은 위치가 아니라 방향을 나타냅니다.'],
  limits:'방향광 한 개와 환경광입니다. PBR·반사광·감마 보정은 포함하지 않습니다. 비균등 확대에서는 법선에 World를 그대로 쓰지 않고 역행렬의 전치를 사용합니다. 0 배율은 역행렬을 만들 수 없어 오류로 거절합니다.',
  check:'역전치 법선과 변환한 접선의 직교, 0 배율 거절, 실제 조명·법선 모드의 픽셀 변화를 확인합니다.',
  question:'법선은 위치와 어떻게 다른가? 왜 PS에서 다시 normalize하는가?'
 },
 {n:7,folder:'07_FreeCamera',target:'FreeCameraLab',slug:'free-camera',title:'마우스와 WASD 자유 이동 카메라',files:['Samples/07_FreeCamera/FreeCamera.h','Samples/Progressive/Lesson.cpp'],
  concept:'Orbit 목표점을 제거하고 카메라 World 위치와 yaw/pitch로 시선을 표현합니다. View 행렬은 World를 카메라 기준으로 바꿉니다. 물체 정점을 움직여 카메라를 흉내 내는 과정과 구분합니다.',
  flow:'Win32 Raw Input → yaw/pitch → forward/right 벡터 → 정규화한 이동 × dt → XMMatrixLookToLH → ViewProjection',
  keys:'마우스 오른쪽 버튼+이동: 시점, WASD: 전후좌우, Q/E: World 아래/위, Shift: 빠르게, R: 초기화',
  api:'RegisterRawInputDevices와 WM_INPUT에서 상대 마우스 이동량을 읽습니다. SetCapture·ClipCursor·ShowCursor는 오른쪽 버튼을 누르는 동안만 사용하며 포커스 이탈·창 닫기에서 복원합니다. XMMatrixLookToLH는 카메라 위치·보는 방향·Up을 입력받습니다.',
  steps:['오른쪽 버튼을 누르고 시선을 돌립니다. 버튼을 놓으면 커서가 복귀합니다.','W로 보는 방향을 따라 이동하고 Q/E로 World 높이를 바꿉니다.','W+D를 눌러도 대각선 속도가 증가하지 않는지 확인합니다. 다른 창으로 전환해 키가 붙잡히지 않는지 봅니다.'],
  limits:'카메라 충돌·중력은 없습니다. pitch는 ±1.5라디안으로 제한해 Up과 시선의 평행을 피합니다. W 이동은 시선의 높이 방향도 포함합니다.',
  check:'시간 기준 이동, yaw/pitch 한계, 실제 W 입력 전후 화면 변화와 창 크기 변경을 확인합니다. 자동 테스트는 실제 마우스 장치를 움직이지 않으므로 Raw Input·포커스 조작은 직접 확인할 항목입니다.',
  question:'카메라 위치가 바뀌어도 Scene의 World 위치가 유지되는 이유는 무엇인가?'
 },
 {n:8,folder:'08_AssetLoading',target:'AssetLoadingLab',slug:'asset-loading',title:'OBJ 모델과 PPM 이미지 파일 읽기',files:['Samples/08_AssetLoading/AssetLoader.h','Samples/08_AssetLoading/AssetLoader.cpp','Samples/08_AssetLoading/Assets/model.obj','Samples/08_AssetLoading/Assets/albedo.ppm'],
  concept:'파일 바이트를 해석해 CPU의 Mesh와 Image를 만들고, 이후 GPU 버퍼·Texture2D를 생성합니다. 파일을 읽는 일과 GPU에 올리는 일을 분리합니다. 예제는 직접 작성한 피라미드 모델과 줄무늬 이미지입니다.',
  flow:'OBJ/PPM 파일 → 파서 → CPU Mesh/Image → UploadMesh/UploadImage → VB/IB/SRV → Draw',
  keys:'T: 파일 텍스처 켜기·끄기, L: 조명, 07번 카메라 조작 유지',
  api:'OBJ의 v/vt/vn/f를 읽으며 양수·음수 인덱스를 지원합니다. 법선이 없으면 삼각형의 두 변을 외적해 만듭니다. 볼록 다각형은 fan으로 삼각형화합니다. PPM은 P3 헤더·크기·최대값·RGB를 읽어 RGBA 8비트로 바꿉니다. UV의 v는 이미지 원점에 맞춰 1-v로 변환합니다.',
  steps:['주황 큐브가 파일에서 읽은 피라미드로 바뀌는 것을 확인합니다.','Assets의 원본 모델이나 색상을 바꾸고 다시 빌드하면 실행 폴더로 복사됩니다.','없는 인덱스·잘린 PPM 같은 잘못된 파일은 오류로 처리되는지 CPU 테스트를 읽습니다.'],
  limits:'교육용 OBJ와 ASCII PPM(P3) 범위입니다. glTF·FBX·MTL·오목 다각형·스키닝·PNG/JPEG 로더는 구현하지 않았습니다. 3D 파일 전체 규격을 지원하는 범용 importer라고 해석하지 않습니다.',
  check:'실제 모델 18인덱스, 음수 인덱스, 이미지 크기와 범위, 잘못된 OBJ·PPM 거절, 로딩한 모델의 렌더링을 확인합니다.',
  question:'CPU 파서가 성공한 것과 GPU 리소스 생성이 성공한 것은 어떻게 다른가?'
 },
 {n:9,folder:'09_Scene',target:'SceneLab',slug:'scene-graph',title:'Scene·Transform과 부모/자식 관계',files:['Samples/09_Scene/Scene.h','Samples/09_Scene/Scene.cpp','Samples/Progressive/Types.h'],
  concept:'Scene은 이름·메시 번호·재질 번호·Local Transform·부모 번호를 보관합니다. GPU 포인터는 Scene에 넣지 않습니다. 부모의 World 변환을 상속해 계층을 표현합니다.',
  flow:'Node Local S×R×T → Local × ParentWorld → World 목록 → 렌더링 입력',
  keys:'Tab: 물체 선택, 방향키: 선택한 물체의 Local x/y 이동, Space: 부모 모델 회전, R: 초기화',
  api:'Scene::worlds()는 CPU에서 계층 행렬을 계산합니다. 현재 노드보다 앞에 있는 부모만 허용해 순환을 거절합니다. 부모가 숨겨지면 자식의 visibility도 꺼집니다. Renderer가 이 결과를 상수 버퍼에 넣습니다.',
  steps:['피라미드 위 작은 큐브가 부모 모델의 자식인지 Scene.cpp에서 확인합니다.','Tab으로 부모를 선택한 뒤 방향키로 옮겨 자식도 함께 움직이는지 봅니다.','Space로 부모를 회전시키고 자식 Local 위치와 World 위치의 차이를 설명합니다.'],
  limits:'간단한 배열 기반 Scene입니다. ECS·편집기 UI·직렬화·안정적인 영구 Entity ID·노드 삭제/재부모화는 포함하지 않습니다. 생성 순서가 부모→자식이라는 제약을 명시합니다.',
  check:'자식의 World 위치, 부모 visibility 상속, 잘못된 부모·순환 거절, 선택 노드 이동에 따른 화면 변화를 확인합니다.',
  question:'자식의 Local 위치를 그대로 두어도 부모가 움직이면 World 위치가 바뀌는 이유는?'
 },
 {n:10,folder:'10_Resources',target:'ResourceLab',slug:'resource-cache',title:'메시·재질·GPU 자원 소유와 캐시',files:['Samples/10_Resources/ResourceCache.h','Samples/10_Resources/ResourceCache.cpp','Samples/09_Scene/Scene.h'],
  concept:'Scene의 데이터와 GPU 객체의 수명을 분리하고, 같은 key로 요청한 Mesh/Image를 한 번 업로드해 재사용합니다. Material은 색상과 텍스처 번호를 참조합니다.',
  flow:'CPU Mesh/Image + key → 캐시 조회 → 없으면 업로드 → ComPtr 공유 → Scene은 번호만 참조',
  keys:'G: 같은 메시를 쓰는 물체 추가, K: GPU 자원 해제·재생성, 제목 표시줄의 Uploads/Cache hits 확인',
  api:'CreateBuffer와 CreateTexture2D 결과를 unordered_map에 보관합니다. 같은 key의 재요청은 동일한 COM 객체를 반환하는지 실행 중 검증합니다. 재생성할 때 ClearState → 렌더러 참조 해제 → 캐시 해제 순서로 처리합니다.',
  steps:['기본 모델·큐브·바닥의 3개 GPU 메시 업로드를 확인합니다.','G로 물체를 추가해도 mesh upload 수가 늘지 않고 그리기 입력만 늘어나는지 봅니다.','K로 캐시를 비우고 재생성하면 누적 업로드 수가 증가하지만 화면은 복구되는지 확인합니다.'],
  limits:'동기식 교육용 캐시입니다. 경로 정규화·백그라운드 로딩·메모리 예산·LRU 퇴출·장치 손실 복구는 없습니다. key의 의미를 바꿨다면 명시적으로 비우거나 다른 key를 사용해야 합니다.',
  check:'같은 요청이 같은 GPU 포인터인지, 복제 시 업로드 3개 유지, K 이후 자원 재생성과 Debug Layer 오류 여부를 확인합니다.',
  question:'ComPtr 복사가 GPU 데이터를 다시 업로드하는 것인가? 캐시를 지워도 Context가 참조할 수 있는가?'
 },
 {n:11,folder:'11_RenderTarget',target:'RenderTargetLab',slug:'render-target',title:'오프스크린 Render Target과 화면 출력',files:['Samples/11_RenderTarget/RenderTarget.h','Samples/13_PostProcessing/Post.hlsl','Samples/Progressive/Renderer.cpp'],
  concept:'장면을 Back Buffer 대신 일반 텍스처에 그린 뒤, 그 텍스처를 읽어 화면에 복사합니다. 다음 단계의 그림자·후처리가 왜 여러 pass를 사용하는지 이해하는 연결 단계입니다.',
  flow:'장면 → offscreen RTV → 출력 연결 해제 → 동일 텍스처의 SRV → 화면 삼각형 → Back Buffer',
  keys:'B: 직접 렌더링 / 오프스크린 복사 비교, F9: 화면 BMP 저장',
  api:'Texture2D의 BindFlags를 RENDER_TARGET|SHADER_RESOURCE로 설정하고 RTV·SRV를 만듭니다. 읽기 SRV를 분리한 뒤 RTV로 쓰고, 화면 출력 때는 RTV 연결을 바꾼 후 SRV로 읽습니다. fullscreen triangle은 SV_VertexID와 Draw(3,0)를 사용합니다.',
  steps:['B로 경로를 바꿔도 기본 복사 모드에서 거의 같은 화면인지 확인합니다.','Renderer::render의 offscreen 분기와 PostVS의 큰 삼각형을 읽습니다.','창 크기를 바꿔 offscreen·depth·Back Buffer와 Projection이 함께 갱신되는지 확인합니다.'],
  limits:'R8G8B8A8_UNORM LDR, 단일 샘플·단일 밉입니다. MSAA resolve와 HDR 출력은 포함하지 않습니다. 같은 리소스를 동시에 RTV와 SRV로 사용하지 않습니다.',
  check:'직접 렌더링과 오프스크린 복사의 실제 픽셀 일치(미세 반올림 허용), resize와 리소스 hazard 관련 Debug Layer 메시지를 검사합니다.',
  question:'RTV와 SRV가 같은 이미지의 서로 다른 View라는 것은 어떤 의미인가?'
 },
 {n:12,folder:'12_ShadowMapping',target:'ShadowLab',slug:'shadow-mapping',title:'빛의 깊이로 그림자 만들기',files:['Samples/12_ShadowMapping/ShadowMap.h','Samples/06_Lighting/Scene.hlsl','Samples/Progressive/Renderer.cpp'],
  concept:'빛의 시점에서 가장 가까운 표면 깊이를 저장합니다. 카메라에서 보이는 표면을 빛 기준으로 다시 투영하고, 저장 깊이보다 뒤라면 빛에 가려진 표면으로 판단합니다.',
  flow:'빛 View×직교 Projection → depth pass → shadow SRV → PS에서 lightClip 변환 → SampleCmpLevelZero',
  keys:'H: 그림자 켜기·끄기, Space: 물체 회전, 카메라 이동으로 바닥의 그림자 확인',
  api:'R32_TYPELESS 리소스에 D32_FLOAT DSV와 R32_FLOAT SRV를 만듭니다. 1024×1024 그림자 맵에 깊이만 쓰고, 비교 샘플러 s1으로 읽습니다. Clip에서 UV로 바꿀 때 y 방향을 뒤집습니다. raster depth bias와 비교 bias로 self-shadow acne를 완화합니다.',
  steps:['H로 바닥의 그림자 차이를 비교합니다.','main pass와 shadow pass가 서로 다른 카메라와 Viewport를 쓰는지 확인합니다.','카메라 밖 물체도 그림자를 만들 수 있으므로 shadow pass에 카메라 컬링 결과가 아닌 전체 caster를 넣는 이유를 설명합니다.'],
  limits:'방향광 한 개, 고정된 직교 범위 28×28의 단일 shadow map입니다. CSM·접촉 그림자·투명 그림자는 없습니다. 범위 밖은 밝게 처리하며 bias 값과 해상도에 따라 계단 현상·peter-panning이 남을 수 있습니다.',
  check:'H 전후의 실제 바닥 픽셀 차이, DSV/SRV 전환과 bias pass의 Debug Layer 오류 여부를 확인합니다.',
  question:'카메라 깊이 버퍼와 빛의 그림자 깊이 버퍼는 같은 정보를 담는가?'
 },
 {n:13,folder:'13_PostProcessing',target:'PostProcessLab',slug:'post-processing',title:'화면 이미지 후처리',files:['Samples/13_PostProcessing/Post.hlsl','Samples/11_RenderTarget/RenderTarget.h','Samples/Progressive/Renderer.cpp'],
  concept:'물체를 다시 그리는 대신 렌더링한 화면 이미지를 입력으로 색을 계산합니다. 회색조와 비네트를 통해 장면 셰이딩과 화면 후처리를 구분합니다.',
  flow:'장면 색상 텍스처 → PostPS → copy / grayscale / vignette → Back Buffer',
  keys:'P: 복사→회색조→비네트 순환, +/-: LDR 밝기 계수, B: 오프스크린 경로, R: 초기화',
  api:'PS b2의 16바이트 옵션에 mode와 exposure를 전달합니다. sceneImage t0와 Clamp Linear 샘플러 s0를 사용합니다. 회색조는 RGB 가중합, 비네트는 화면 중심에서의 거리에 따른 감쇠를 적용합니다.',
  steps:['B가 ON인지 확인하고 P로 세 모드를 비교합니다.','회색조에서 RGB가 같은 값으로 출력되는지 PS 코드를 읽습니다.','+/-로 밝기를 바꾸고 B를 꺼 후처리가 적용되는 경로 자체를 비교합니다.'],
  limits:'LDR 텍스처에 계수를 곱하고 saturate하는 연습입니다. exposure라는 변수명이 있어도 HDR tone mapping·bloom·색 공간 관리가 구현된 것은 아닙니다.',
  check:'회색조 화면의 RGB 일치, 다른 모드의 이미지 변화와 resize를 확인합니다.',
  question:'회색조 PS는 3D 모델의 정점을 다시 읽어야 하는가?'
 },
 {n:14,folder:'14_Instancing',target:'InstancingLab',slug:'instancing-culling',title:'절두체 컬링과 GPU 인스턴싱',files:['Samples/14_Instancing/Visibility.h','Samples/Progressive/Renderer.cpp','Samples/06_Lighting/Scene.hlsl'],
  concept:'293개 노드 장면에서 화면 밖 물체의 제출을 생략하고, 같은 mesh/material 물체를 묶어 DrawIndexedInstanced로 그립니다. 컬링과 인스턴싱은 서로 다른 비용을 줄입니다.',
  flow:'Scene World → Bounding Sphere/World Frustum → 보이는 목록 → mesh/material 배치 → instance stream → DrawIndexedInstanced',
  keys:'C: 절두체 컬링, I: 인스턴싱, 제목의 Visible/Culled/Draw 수 비교',
  api:'DirectXCollision BoundingFrustum과 BoundingSphere를 비교합니다. 반지름은 부모의 shear까지 보수적으로 포함하도록 3×3 행렬 Frobenius norm으로 확대합니다. 인스턴스 데이터는 World 64+법선 64+색상 16=144바이트이며 stream 1의 PER_INSTANCE_DATA, StepRate=1로 읽습니다. Map(WRITE_DISCARD)로 동적 버퍼를 갱신합니다.',
  steps:['I를 꺼 개별 Draw 수가 늘어나도 같은 화면인지 확인합니다.','C를 꺼 제출하는 물체 수가 늘어나는 것을 봅니다.','카메라를 이동해 컬링 결과가 바뀌고, shadow pass는 별도로 전체 caster를 쓰는지 확인합니다.'],
  limits:'절두체와 보수적인 sphere만 사용하며 occlusion culling은 없습니다. 인스턴스 스트림은 배치당 8192개 한도입니다. 투명 정렬·GPU-driven indirect drawing은 포함하지 않습니다. draw 감소가 모든 장면의 GPU 시간 감소를 보장하지는 않습니다.',
  check:'sphere의 포함·제외, 실제 컬링 수와 배치 draw 감소, 개별/인스턴스 및 컬링 ON/OFF의 픽셀 동등성을 비교합니다.',
  question:'인스턴싱이 정점 처리 횟수 자체를 물체 한 개만큼으로 줄이는가?'
 },
 {n:15,folder:'15_EngineShowcase',target:'EngineShowcase',slug:'engine-showcase',title:'CPU·GPU 프로파일링과 최종 데모',files:['Samples/15_EngineShowcase/GpuProfiler.h','Samples/Progressive/Lesson.cpp','Samples/Progressive/Renderer.cpp'],
  concept:'기능을 통합한 장면에서 CPU의 명령 준비 시간과 GPU timestamp 시간을 별도로 측정합니다. 수치로 병목을 확인하고, 기능 ON/OFF의 화면과 비용을 함께 비교합니다.',
  flow:'CPU steady_clock → render 준비/제출 시간 / GPU disjoint+start/end query → 지연 수집 → CSV/JSON',
  keys:'F1: 조작 도움말, F2: 와이어프레임, F5: 셰이더 재컴파일, F9: BMP, L/H/P/C/I로 기능 비교',
  api:'TIMESTAMP 두 개를 TIMESTAMP_DISJOINT 범위 안에서 기록합니다. Frequency로 ms로 환산하며 Disjoint이면 버립니다. 8개 query slot을 돌려 쓰고 GetData(DONOTFLUSH)가 S_OK인 결과만 읽습니다. GPU 미완료면 강제로 기다리지 않고 다음 프레임에 확인합니다. F5는 임시 Pipeline 전체가 성공한 뒤 교체합니다.',
  steps:['제목의 CPU submit과 GPU ms가 서로 다른 측정인지 확인합니다.','C/I/H/P로 비용을 바꾸고 reports의 CSV에서 대응하는 GPU frame과 값을 확인합니다.','F9로 최종 화면을 저장합니다. 셰이더를 수정하고 F5를 눌러 비교하되 오류 시 이전 Pipeline을 유지하는 코드를 읽습니다.'],
  limits:'CPU 수치는 Renderer::render 호출 범위이며 입력·게임 로직·Present 대기를 제외합니다. GPU 수치는 shadow/main/post 렌더링 범위이며 Present와 캡처를 제외합니다. CPU frame과 비동기 GPU frame이 다를 수 있어 CSV에 둘 다 기록합니다. WARP 수치는 실제 GPU 성능 수치로 해석하지 않습니다. 제품용 엔진의 모든 기능을 완성한 것은 아닙니다.',
  check:'완료된 유효 GPU timestamp 표본, CPU/GPU CSV 열, 전체 렌더링 기능 이미지 검사, 정상 셰이더 재로드와 Debug Layer를 확인합니다. 실제 마우스·잘못된 HLSL 편집 복구의 사용자 흐름은 별도 수동 확인 항목입니다.',
  question:'CPU submit 1ms와 GPU 5ms가 같은 프레임에서 수집되었다고 단정할 수 있는가?'
 }
];
for(const entry of lessons){
 const previous=lessons.find(x=>x.n===entry.n-1),next=lessons.find(x=>x.n===entry.n+1);
 const body=`# 실습 ${String(entry.n).padStart(2,'0')}: ${entry.title}\n\n${entry.concept}\n\n## 실행\n\n\`\`\`powershell\npowershell -ExecutionPolicy Bypass -File .\\build.ps1 -Target ${entry.target} -Run\n\`\`\`\n\n실행 파일은 build/Debug/${entry.target}.exe입니다. F1에서 전체 조작법을 확인합니다. ${entry.keys}\n\n## 이번에 이해할 흐름\n\n\`\`\`text\n${entry.flow}\n\`\`\`\n\n## 직접 확인\n\n${entry.steps.map((x,i)=>`${i+1}. ${x}`).join('\n')}\n\n## 코드와 DX11 연결\n\n${entry.api}\n\n## 읽는 순서\n\n${entry.files.map((f,i)=>`${i+1}. ${f}`).join('\n')}\n\nMain.cpp는 단계 번호로 공통 실행부를 여는 진입점입니다. Samples/Progressive/Lesson.cpp는 Win32 입력·실행 루프·검증, Renderer.cpp는 pass 연결과 Draw를 담당합니다. 처음에는 위의 해당 기능 코드와 Renderer의 관련 분기만 읽습니다. 06~15는 같은 호스트와 HLSL을 공유하며 번호에 따라 후속 기능을 활성화합니다. 01~05는 독립된 기존 코드로 유지합니다.\n\n## 검증\n\n\`\`\`powershell\npowershell -ExecutionPolicy Bypass -File .\\build.ps1 -Target ${entry.target} -Test\n\`\`\`\n\n${entry.check}\n\n스모크는 64프레임 동안 키 메시지로 기능을 전환하고 실제 화면을 읽어 비교합니다. 결과는 build/Debug/course/reports/lesson${String(entry.n).padStart(2,'0')}-warp.json, 화면은 course/captures에 기록합니다. 실제 GPU 실행은 --warp 없이 --smoke-test를 사용하며 -gpu 파일로 분리합니다.\n\n## 범위와 한계\n\n${entry.limits}\n\n## 이해 확인\n\n${entry.question}\n\n${previous?`이전: 실습 ${previous.n} ${previous.title}. `:'이전: 실습 05 텍스처 큐브. '}${next?`다음: 실습 ${next.n} ${next.title}.`:'이 단계로 06~15 DX11 실습 구현을 마칩니다. CPU 렌더러·DX12·Vulkan은 별도 후속 과정입니다.'}\n`;
 writeFileSync(`Samples/${entry.folder}/README.md`,body);
 writeFileSync(`docs/learning/${entry.n+20}-${entry.slug}.md`,body);
}
const manifest=JSON.parse(readFileSync('docs/learning/manifest.json','utf8'));
for(const entry of lessons){const slug='lesson-'+String(entry.n).padStart(2,'0')+'-'+entry.slug;
 const note={slug,file:`${entry.n+20}-${entry.slug}.md`,title:`${entry.n+20} · 실습 ${String(entry.n).padStart(2,'0')}: ${entry.title}`,category:'DirectX 11',tags:['실습 '+String(entry.n).padStart(2,'0'),'DX11',entry.slug],
  codePaths:[`Samples/${entry.folder}/Main.cpp`,`Samples/${entry.folder}/README.md`,...entry.files]};
 const index=manifest.notes.findIndex(x=>x.slug===slug);if(index<0)manifest.notes.push(note);else manifest.notes[index]=note;
}
manifest.sessionDate='2026-11-30';writeFileSync('docs/learning/manifest.json',JSON.stringify(manifest,null,2)+'\n');
writeFileSync('build/curriculum-lessons.json',JSON.stringify(lessons,null,2));
console.log('Wrote ten lesson READMEs and Git-managed learning notes (26–35).');

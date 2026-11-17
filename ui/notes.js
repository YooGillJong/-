export const categories = ["그래픽스 기초", "소프트웨어 렌더링", "DirectX 11", "DirectX 12", "Vulkan", "셰이더", "C++"]         ;
export const states = ["예정", "학습 중", "완료"]         ;
                    
                                                                 
                                                                                 
  
export const examples                                   = [
  {title:"렌더링 파이프라인의 이해", category:"그래픽스 기초", status:"학습 중", tags:["렌더링","파이프라인"], body:`3D 모델이 화면의 픽셀로 바뀌기까지 어떤 단계를 거칠까? 정점 처리에서 래스터화, 픽셀 처리까지 한 프레임의 흐름을 따라가 보자.

## 렌더링 파이프라인이란?

렌더링 파이프라인은 장면의 기하 데이터와 재질 정보를 화면에 표시할 이미지로 변환하는 과정이다.

1. **정점 처리** — 모델의 정점을 클립 공간으로 변환한다.
2. **래스터화** — 화면에서 삼각형이 덮는 픽셀 후보를 찾고 정점 속성을 보간한다.
3. **픽셀 처리** — 보간된 값을 사용해 픽셀 색상을 계산한다.

## 정점의 좌표 변환

DirectXMath의 행 벡터 관례에서는 월드, 뷰, 투영 행렬을 아래 순서로 적용한다.

\`\`\`cpp
// 모델 공간 → 월드 공간 → 뷰 공간 → 클립 공간
XMMATRIX transform = world * view * projection;
XMVECTOR clip = XMVector4Transform(position, transform);
\`\`\`

## 실습 체크리스트

- [ ] 삼각형의 정점 세 개를 클립 공간으로 변환하기
- [ ] 원근 나눗셈 전후의 좌표 비교하기
- [ ] 같은 삼각형을 소프트웨어 렌더러에서 그려보기`},
  {title:"삼각형 래스터화 실습",category:"소프트웨어 렌더링",status:"예정",tags:["래스터화"],body:"## 실습 목표\n\n에지 함수로 삼각형이 덮는 픽셀을 판별하고 무게중심 좌표로 색을 보간한다."},
  {title:"DirectX 11 초기화",category:"DirectX 11",status:"예정",tags:["DirectX"],body:"## 실습 목표\n\n디바이스, 디바이스 컨텍스트, 스왑 체인을 생성하고 화면을 단색으로 지운다."},
  {title:"C++ 리소스 소유권과 RAII",category:"C++",status:"예정",tags:["RAII"],body:"## 복습 주제\n\n객체의 수명에 리소스 해제를 연결한다. 이동 전후의 소유권을 예제로 확인한다."},
];

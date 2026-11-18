// [추가 G] C++ MovementConstants의 16바이트 배치와 대응합니다.
// translation.x = moveX, translation.y = moveY, padding은 나머지 float 두 개.
// b0는 VSSetConstantBuffers의 슬롯 0입니다. 이 파일의 위치 입력 POSITION과는 별개입니다.
cbuffer MovementConstants : register(b0)
{
    float2 translation;
    float2 padding;
};

// C++의 Vertex와 연결되는 입력입니다. 이 struct가 CPU 메모리를 직접 읽는 것은 아닙니다.
// Main.cpp의 Input Layout이 Vertex Buffer에서 읽은 값을 POSITION/COLOR 시맨틱에 연결합니다.
// float3은 float 3개입니다. 콜론 뒤 POSITION/COLOR는 변수 이름과 별개인 연결용 의미표입니다.
struct VertexInput
{
    float3 position : POSITION;
    float3 color : COLOR;
};

// VS의 출력입니다. 래스터화와 보간을 거친 뒤 PS의 입력으로 사용됩니다.
// SV_POSITION은 정점 셰이더 출력에서 Clip 위치를 지정하는 시스템 시맨틱입니다.
// 픽셀 셰이더 입력의 SV_POSITION은 화면 공간 위치가 됩니다. 같은 이름이어도 처리 단계가 다릅니다.
struct PixelInput
{
    float4 position : SV_POSITION;
    float3 color : COLOR;
};

// [5단계에서 준비, 8단계 Draw에서 사용] 정점 입력을 처리하는 Vertex Shader입니다.
// 이번에는 행렬 없이 원래 위치에 이동량을 더합니다. float4(x,y,z,w) 중 w를 1로 설정하므로
// 원근 나눗셈(x/w, y/w, z/w) 이후에도 좌표가 같습니다. w는 알파나 색상이 아닙니다.
PixelInput VSMain(VertexInput input)
{
    PixelInput output;
    // [추가 G] 같은 이동량을 정점 세 개에 모두 더하므로 모양은 유지되고 전체가 이동합니다.
    float3 movedPosition = input.position;
    movedPosition.x += translation.x;
    movedPosition.y += translation.y;
    output.position = float4(movedPosition, 1.0);
    output.color = input.color;
    return output;
}

// [5단계에서 준비, 8단계 Draw에서 사용] 래스터화된 위치의 색상을 계산하는 Pixel Shader입니다.
// input.color는 세 정점 중 하나의 색을 단순 선택한 값이 아니라 위치에 따라 보간된 값입니다.
// float4의 앞 3개는 RGB, 마지막 1.0은 알파(불투명도)입니다.
// SV_TARGET은 출력 대상에 기록할 색상이라는 시스템 시맨틱입니다.
float4 PSMain(PixelInput input) : SV_TARGET
{
    return float4(input.color, 1.0);
}

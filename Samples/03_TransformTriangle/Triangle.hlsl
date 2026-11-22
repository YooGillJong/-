// [행렬 F] C++의 XMFLOAT4X4와 같은 순서로 저장된 64바이트를 읽습니다.
// row_major는 메모리 배치, mul(행 벡터, 행렬)은 곱하는 방향입니다. 서로 다른 규칙입니다.
// CPU에서 전치하지 않고 보내므로 여기에서 row_major를 명시해야 합니다.
cbuffer TransformConstants : register(b0)
{
    row_major float4x4 localToClip;
};

// 이전 실습과 같은 Vertex Buffer / Input Layout을 사용합니다.
struct VertexInput
{
    float3 position : POSITION;
    float3 color : COLOR;
};

struct PixelInput
{
    float4 position : SV_POSITION;
    float3 color : COLOR;
};

// [행렬 F] 이동량을 직접 더하던 코드를 행렬 곱 한 번으로 바꿉니다.
// (x,y,z,1)의 마지막 1 덕분에 행렬에 저장한 이동 성분도 적용됩니다.
// 이번 행렬은 w를 1로 유지하므로 원근 효과는 아직 없습니다.
PixelInput VSMain(VertexInput input)
{
    PixelInput output;
    output.position = mul(float4(input.position, 1.0), localToClip);
    output.color = input.color;
    return output;
}

// Pixel Shader는 이전 실습과 같습니다. 보간된 정점 색상을 출력합니다.
float4 PSMain(PixelInput input) : SV_TARGET
{
    return float4(input.color, 1.0);
}

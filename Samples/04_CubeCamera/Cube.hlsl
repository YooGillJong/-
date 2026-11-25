// [큐브 G] CPU가 물체마다 보낸 행렬과 색상 계수입니다. 총 80바이트입니다.
cbuffer CubeConstants : register(b0)
{
    row_major float4x4 worldViewProjection;
    float4 tint;
};
struct VertexInput { float3 position : POSITION; float3 color : COLOR; };
struct PixelInput { float4 position : SV_POSITION; float3 color : COLOR; };

// 위치와 색은 그대로 같은 입력 버퍼에서 읽습니다. VS가 Clip 좌표를 출력합니다.
// 이제 출력 w가 항상 1은 아닙니다. GPU가 클리핑 후 x/y/z를 w로 나누어 원근을 적용합니다.
PixelInput VSMain(VertexInput input)
{
    PixelInput output;
    output.position = mul(float4(input.position, 1.0), worldViewProjection);
    output.color = input.color * tint.rgb;
    return output;
}

// 표면 밝기는 정점에 직접 넣은 값입니다. 법선·광원·텍스처 계산은 다음 실습 범위입니다.
float4 PSMain(PixelInput input) : SV_TARGET
{
    return float4(input.color, 1.0);
}

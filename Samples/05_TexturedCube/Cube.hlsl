cbuffer CubeConstants : register(b0)
{
    row_major float4x4 worldViewProjection;
    float4 tint;
};
// [텍스처 F] b1은 Pixel Shader의 옵션 버퍼, t0는 SRV, s0는 샘플러입니다.
// 숫자 0이 같아도 t0/s0/b0는 서로 다른 종류의 연결 슬롯입니다.
cbuffer TextureConstants : register(b1)
{
    float uvRepeat;
    float textureEnabled;
    float2 padding;
};
Texture2D checkerTexture : register(t0);
SamplerState surfaceSampler : register(s0);

struct VertexInput { float3 position : POSITION; float3 color : COLOR; float2 uv : TEXCOORD; };
struct PixelInput { float4 position : SV_POSITION; float3 color : COLOR; float2 uv : TEXCOORD; };
PixelInput VSMain(VertexInput input)
{
    PixelInput output;
    output.position = mul(float4(input.position, 1.0), worldViewProjection);
    output.color = input.color * tint.rgb;
    output.uv = input.uv; // 래스터화 단계에서 원근을 고려해 보간되어 PS에 전달됩니다.
    return output;
}

// [텍스처 G] Sample은 지정 UV 근처의 texel을 샘플러 규칙으로 읽습니다.
// UV에 4를 곱하면 0~4를 읽습니다. Wrap은 반복하고 Clamp는 경계 texel을 늘려 씁니다.
float4 PSMain(PixelInput input) : SV_TARGET
{
    if (textureEnabled < 0.5) return float4(input.color, 1.0);
    float3 sampled = checkerTexture.Sample(surfaceSampler, input.uv * uvRepeat).rgb;
    return float4(sampled * input.color, 1.0);
}

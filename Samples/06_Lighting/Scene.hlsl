// [06] 행 벡터 규약입니다. World와 normalMatrix를 구분합니다.
cbuffer FrameData : register(b0) {
    row_major float4x4 viewProjection;
    row_major float4x4 lightViewProjection;
    float4 lightDirectionAmbient; // 빛이 진행하는 방향 xyz, 환경광 계수 w
    float4 options; // 조명, 텍스처, 그림자, 법선 시각화
};
cbuffer ObjectData : register(b1) {
    row_major float4x4 world;
    row_major float4x4 normalMatrix;
    float4 tint;
};
Texture2D albedoTexture : register(t0);
Texture2D shadowTexture : register(t1);
SamplerState colorSampler : register(s0);
SamplerComparisonState shadowSampler : register(s1);
struct VertexInput { float3 position:POSITION;float3 normal:NORMAL;float2 uv:TEXCOORD0; };
struct InstanceInput {
    float3 position:POSITION;float3 normal:NORMAL;float2 uv:TEXCOORD0;
    float4 w0:WORLD0;float4 w1:WORLD1;float4 w2:WORLD2;float4 w3:WORLD3;
    float4 n0:NORMALMATRIX0;float4 n1:NORMALMATRIX1;float4 n2:NORMALMATRIX2;float4 n3:NORMALMATRIX3;
    float4 color:INSTANCECOLOR0;
};
struct PixelInput { float4 position:SV_POSITION;float3 normal:NORMAL;float2 uv:TEXCOORD0;float4 color:COLOR;float4 lightClip:TEXCOORD1; };
PixelInput TransformVertex(float3 p,float3 n,float2 uv,float4 color,row_major float4x4 w,row_major float4x4 normalW) {
    PixelInput output;float4 worldPosition=mul(float4(p,1),w);
    output.position=mul(worldPosition,viewProjection);
    output.normal=mul(float4(n,0),normalW).xyz; // w=0: 위치 이동을 법선에 적용하지 않습니다.
    output.uv=uv;output.color=color;output.lightClip=mul(worldPosition,lightViewProjection);return output;
}
PixelInput SceneVS(VertexInput input) { return TransformVertex(input.position,input.normal,input.uv,tint,world,normalMatrix); }
PixelInput InstancedVS(InstanceInput input) {
    // [14] stream 1에서 물체별 행렬·색상을 읽습니다. 정점 stream 0은 모든 인스턴스가 공유합니다.
    return TransformVertex(input.position,input.normal,input.uv,input.color,
        float4x4(input.w0,input.w1,input.w2,input.w3),float4x4(input.n0,input.n1,input.n2,input.n3));
}
float ShadowVisibility(float4 lightClip) {
    float3 p=lightClip.xyz/lightClip.w;
    float2 uv=float2(p.x*.5+.5,.5-p.y*.5);
    if(any(uv<0)||any(uv>1)||p.z<0||p.z>1) return 1;
    return shadowTexture.SampleCmpLevelZero(shadowSampler,uv,p.z-0.0015);
}
float4 ScenePS(PixelInput input):SV_TARGET {
    float3 N=normalize(input.normal); // 보간 후 다시 단위 길이로 만듭니다.
    if(options.w>.5) return float4(N*.5+.5,1);
    float3 base=input.color.rgb;
    if(options.y>.5) base*=albedoTexture.Sample(colorSampler,input.uv).rgb;
    if(options.x<.5) return float4(base,1);
    float diffuse=saturate(dot(N,normalize(-lightDirectionAmbient.xyz)));
    float visibility=options.z>.5?ShadowVisibility(input.lightClip):1;
    return float4(base*(lightDirectionAmbient.w+diffuse*.82*visibility),1);
}
// [12] 빛의 시점으로 깊이만 기록하는 pass입니다. Pixel Shader와 색상 RTV가 필요 없습니다.
float4 ShadowVS(VertexInput input):SV_POSITION { return mul(mul(float4(input.position,1),world),lightViewProjection); }
float4 ShadowInstancedVS(InstanceInput input):SV_POSITION {
    return mul(mul(float4(input.position,1),float4x4(input.w0,input.w1,input.w2,input.w3)),lightViewProjection);
}

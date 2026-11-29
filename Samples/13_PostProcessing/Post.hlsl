cbuffer PostOptions : register(b2) { float mode;float exposure;float2 padding; };
Texture2D sceneImage:register(t0);
SamplerState imageSampler:register(s0);
struct PostInput { float4 position:SV_POSITION;float2 uv:TEXCOORD0; };
// [11] 정점 버퍼 없이 화면을 덮는 큰 삼각형을 만듭니다. UV는 래스터화 과정에서 0~1에 대응합니다.
PostInput PostVS(uint id:SV_VertexID) {
    PostInput output;float2 uv=float2((id<<1)&2,id&2);
    output.position=float4(uv.x*2-1,1-uv.y*2,0,1);output.uv=uv;return output;
}
float4 PostPS(PostInput input):SV_TARGET {
    float3 color=sceneImage.Sample(imageSampler,input.uv).rgb*exposure;
    // [13] mode 0: 복사, 1: 회색조, 2: 비네트. LDR 출력이며 HDR tone mapping 실습은 아닙니다.
    if(mode>.5&&mode<1.5) color=dot(color,float3(.2126,.7152,.0722));
    if(mode>1.5) {float2 p=input.uv*2-1;color*=saturate(1-dot(p,p)*.5);}
    return float4(saturate(color),1);
}

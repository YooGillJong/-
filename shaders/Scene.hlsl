// CPU matrices use DirectXMath row vectors. Keep this convention explicit.
cbuffer FrameConstants : register(b0)
{
    row_major float4x4 viewProjection;
    float4 cameraPosition;
    float4 lightDirectionIntensity;
};

cbuffer ObjectConstants : register(b1)
{
    row_major float4x4 world;
    row_major float4x4 normalMatrix;
    float4 albedoRoughness;
    float4 flags; // unlit, ground grid, selected, reserved
};

struct VertexInput
{
    float3 position : POSITION;
    float3 normal : NORMAL;
    float3 color : COLOR;
};

struct PixelInput
{
    float4 position : SV_POSITION;
    float3 worldPosition : TEXCOORD0;
    float3 normal : TEXCOORD1;
    float3 color : COLOR;
};

PixelInput VSMain(VertexInput input)
{
    PixelInput output;
    float4 p = mul(float4(input.position, 1), world);
    output.position = mul(p, viewProjection);
    output.worldPosition = p.xyz;
    output.normal = mul(float4(input.normal, 0), normalMatrix).xyz;
    output.color = input.color;
    return output;
}

float gridLine(float2 p, float spacing)
{
    float2 coordinate = p / spacing;
    float2 derivative = max(fwidth(coordinate), 0.0001);
    float2 distanceToLine = abs(frac(coordinate - 0.5) - 0.5) / derivative;
    return 1 - saturate(min(distanceToLine.x, distanceToLine.y));
}

float4 PSMain(PixelInput input) : SV_TARGET
{
    float3 base = albedoRoughness.rgb * input.color;
    if (flags.x > 0.5) return float4(base, 1); // classic interpolated Hello Triangle

    float3 n = normalize(input.normal);
    float3 l = normalize(-lightDirectionIntensity.xyz);
    float3 v = normalize(cameraPosition.xyz - input.worldPosition);
    float3 h = normalize(l + v);
    float diffuse = saturate(dot(n, l));
    float roughness = clamp(albedoRoughness.w, 0.08, 1);
    // Educational Blinn-Phong lighting, intentionally not labeled PBR.
    float specular = pow(saturate(dot(n, h)), lerp(180, 8, roughness)) * (1 - roughness) * 0.5;
    float3 ambient = lerp(float3(0.08, 0.10, 0.14), float3(0.25, 0.30, 0.39), n.y * 0.5 + 0.5);
    float3 color = base * (ambient + diffuse * lightDirectionIntensity.w * 0.52) + specular;
    if (flags.y > 0.5)
    {
        float fade = exp(-length(input.worldPosition.xz) * 0.035);
        float minor = gridLine(input.worldPosition.xz, 1) * 0.14;
        float major = gridLine(input.worldPosition.xz, 5) * 0.16;
        color += (minor + major) * fade;
        float2 axisWidth = max(fwidth(input.worldPosition.xz), 0.001);
        float2 axis = 1 - saturate(abs(input.worldPosition.xz) / axisWidth);
        color = lerp(color, float3(0.65, 0.16, 0.16), axis.y * 0.75); // X = red
        color = lerp(color, float3(0.13, 0.35, 0.75), axis.x * 0.75); // Z = blue
    }
    else if (flags.z > 0.5)
    {
        float rim = pow(1 - saturate(dot(n, v)), 3);
        color += float3(0.15, 0.22, 0.25) * rim;
    }
    float fog = 1 - exp(-length(cameraPosition.xyz - input.worldPosition) * 0.014);
    color = lerp(color, float3(0.065, 0.085, 0.12), fog);
    color = color / (1 + color * 0.35); // simple highlight compression
    return float4(pow(saturate(color), 1.0 / 2.2), 1);
}

#include "Types.h"
#include <algorithm>
#include <cmath>
#include <stdexcept>
namespace course {
void UpdateBounds(Mesh& mesh) {
    if(mesh.vertices.empty()) throw std::runtime_error("Mesh has no vertices");
    auto lo=mesh.vertices.front().position, hi=lo;
    for(const auto& v:mesh.vertices) {
        lo.x=std::min(lo.x,v.position.x);lo.y=std::min(lo.y,v.position.y);lo.z=std::min(lo.z,v.position.z);
        hi.x=std::max(hi.x,v.position.x);hi.y=std::max(hi.y,v.position.y);hi.z=std::max(hi.z,v.position.z);
    }
    mesh.center={(lo.x+hi.x)/2,(lo.y+hi.y)/2,(lo.z+hi.z)/2}; mesh.radius=0;
    for(const auto& v:mesh.vertices) {
        float x=v.position.x-mesh.center.x,y=v.position.y-mesh.center.y,z=v.position.z-mesh.center.z;
        mesh.radius=std::max(mesh.radius,std::sqrt(x*x+y*y+z*z));
    }
}
Mesh MakeCube() {
    using DirectX::XMFLOAT3;
    const XMFLOAT3 positions[6][4]={
        {{-1,-1,-1},{-1,1,-1},{1,1,-1},{1,-1,-1}},
        {{1,-1,1},{1,1,1},{-1,1,1},{-1,-1,1}},
        {{-1,-1,1},{-1,1,1},{-1,1,-1},{-1,-1,-1}},
        {{1,-1,-1},{1,1,-1},{1,1,1},{1,-1,1}},
        {{-1,1,-1},{-1,1,1},{1,1,1},{1,1,-1}},
        {{-1,-1,1},{-1,-1,-1},{1,-1,-1},{1,-1,1}}};
    const XMFLOAT3 normals[6]={{0,0,-1},{0,0,1},{-1,0,0},{1,0,0},{0,1,0},{0,-1,0}};
    const DirectX::XMFLOAT2 uv[4]={{0,1},{0,0},{1,0},{1,1}};
    Mesh mesh;
    for(unsigned f=0;f<6;++f) {
        for(unsigned c=0;c<4;++c) mesh.vertices.push_back({positions[f][c],normals[f],uv[c]});
        for(unsigned index:{0u,1u,2u,0u,2u,3u}) mesh.indices.push_back(f*4+index);
    }
    UpdateBounds(mesh);return mesh;
}
Mesh MakePlane() {
    Mesh m;
    m.vertices={{{-20,0,-20},{0,1,0},{0,0}},{{-20,0,20},{0,1,0},{0,10}},
        {{20,0,20},{0,1,0},{10,10}},{{20,0,-20},{0,1,0},{10,0}}};
    m.indices={0,1,2,0,2,3};UpdateBounds(m);return m;
}
Image MakeChecker() {
    Image image{64,64,{}};image.rgba.resize(64*64*4);
    for(unsigned y=0;y<64;++y) for(unsigned x=0;x<64;++x) {
        auto p=(y*64+x)*4;auto c=std::uint8_t((x/8+y/8)%2?220:100);
        image.rgba[p]=image.rgba[p+1]=image.rgba[p+2]=c;image.rgba[p+3]=255;
    }
    return image;
}
}

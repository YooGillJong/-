#include "AssetLoader.h"
#include <fstream>
#include <sstream>
#include <stdexcept>
#include <limits>
#include <cmath>
namespace course {
namespace {
int Index(int i,std::size_t size) {
    const auto index=i>0?i-1:static_cast<int>(size)+i;
    if(i==0||index<0||static_cast<std::size_t>(index)>=size) throw std::runtime_error("OBJ index out of range");
    return index;
}
std::string Token(std::istream& file) {
    std::string s;
    while(file>>s) {if(s.front()=='#'){std::getline(file,s);continue;}return s;}
    throw std::runtime_error("Truncated PPM data");
}
unsigned Number(std::istream& file) {
    auto token=Token(file);std::size_t count=0;auto n=std::stoul(token,&count);
    if(count!=token.size()||token.front()=='-'||n>65535) throw std::runtime_error("Invalid PPM number");
    return static_cast<unsigned>(n);
}
}
Mesh LoadObj(const std::filesystem::path& path) {
    std::ifstream file(path);if(!file) throw std::runtime_error("Cannot open OBJ: "+path.string());
    std::vector<DirectX::XMFLOAT3> positions,normals;std::vector<DirectX::XMFLOAT2> uvs;
    Mesh mesh;std::string line;
    while(std::getline(file,line)) {
        if(positions.size()>1000000||mesh.vertices.size()>3000000) throw std::runtime_error("OBJ exceeds lesson limits");
        std::istringstream row(line);std::string tag;row>>tag;
        if(tag=="v"||tag=="vn") {
            DirectX::XMFLOAT3 p;if(!(row>>p.x>>p.y>>p.z)||!std::isfinite(p.x)||!std::isfinite(p.y)||!std::isfinite(p.z))
                throw std::runtime_error("Invalid OBJ vector");
            (tag=="v"?positions:normals).push_back(p);
        } else if(tag=="vt") {
            DirectX::XMFLOAT2 uv;if(!(row>>uv.x>>uv.y)||!std::isfinite(uv.x)||!std::isfinite(uv.y)) throw std::runtime_error("Invalid OBJ UV");
            uv.y=1-uv.y;uvs.push_back(uv); // OBJ UV의 아래쪽 원점을 이미지의 위쪽 원점에 맞춥니다.
        } else if(tag=="f") {
            std::vector<Vertex> polygon;std::vector<bool> hasNormal;std::string token;
            while(row>>token) {
                if(token.front()=='#') break;
                std::string values[3];std::istringstream parts(token);
                for(auto& value:values) std::getline(parts,value,'/');
                Vertex v{};v.position=positions.at(Index(std::stoi(values[0]),positions.size()));
                if(!values[1].empty()) v.uv=uvs.at(Index(std::stoi(values[1]),uvs.size()));
                bool n=!values[2].empty();if(n) v.normal=normals.at(Index(std::stoi(values[2]),normals.size()));
                polygon.push_back(v);hasNormal.push_back(n);
                if(polygon.size()>256) throw std::runtime_error("OBJ polygon exceeds lesson limits");
            }
            if(polygon.size()<3) throw std::runtime_error("OBJ face needs three vertices");
            // 볼록 다각형을 부채꼴로 삼각형화합니다. 오목 다각형·MTL·애니메이션은 지원하지 않습니다.
            for(std::size_t i=1;i+1<polygon.size();++i) {
                const std::size_t indices[3]={0,i,i+1};
                using namespace DirectX;
                auto a=XMLoadFloat3(&polygon[0].position),b=XMLoadFloat3(&polygon[i].position),c=XMLoadFloat3(&polygon[i+1].position);
                auto normal=XMVector3Cross(b-a,c-a);
                if(XMVectorGetX(XMVector3LengthSq(normal))<1e-12f) throw std::runtime_error("Degenerate OBJ triangle");
                normal=XMVector3Normalize(normal);
                for(auto index:indices) {
                    auto vertex=polygon[index];
                    if(!hasNormal[index]) XMStoreFloat3(&vertex.normal,normal);
                    else {
                        auto n=XMLoadFloat3(&vertex.normal);
                        if(XMVectorGetX(XMVector3LengthSq(n))<1e-12f) throw std::runtime_error("Invalid OBJ normal");
                        XMStoreFloat3(&vertex.normal,XMVector3Normalize(n));
                    }
                    mesh.indices.push_back(static_cast<std::uint32_t>(mesh.vertices.size()));mesh.vertices.push_back(vertex);
                }
            }
        }
    }
    if(mesh.indices.empty()) throw std::runtime_error("OBJ contains no faces");UpdateBounds(mesh);return mesh;
}
Image LoadPpm(const std::filesystem::path& path) {
    std::ifstream file(path);if(!file) throw std::runtime_error("Cannot open PPM: "+path.string());
    if(Token(file)!="P3") throw std::runtime_error("This lesson supports ASCII PPM P3 only");
    Image image;image.width=Number(file);image.height=Number(file);auto max=Number(file);
    if(!image.width||!image.height||image.width>4096||image.height>4096||!max) throw std::runtime_error("Invalid PPM dimensions/range");
    image.rgba.resize(static_cast<std::size_t>(image.width)*image.height*4);
    for(std::size_t i=0;i<image.rgba.size();i+=4) {
        for(unsigned c=0;c<3;++c){auto v=Number(file);if(v>max)throw std::runtime_error("PPM channel out of range");image.rgba[i+c]=std::uint8_t(v*255/max);}
        image.rgba[i+3]=255;
    }
    return image;
}
}

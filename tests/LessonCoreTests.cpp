#include "AssetLoader.h"
#include "Scene.h"
#include "Visibility.h"
#include "FreeCamera.h"
#include <fstream>
#include <iostream>
#include <cmath>
namespace {
void Require(bool v,const char* text){if(!v)throw std::runtime_error(text);}
bool Near(float a,float b){return std::abs(a-b)<.0001f;}
template<class F> void Throws(F fn){bool caught=false;try{fn();}catch(const std::exception&){caught=true;}Require(caught,"Expected invalid data rejection");}
}
int wmain(int argc,wchar_t** argv) {
    try {
        using namespace course;using namespace DirectX;
        Require(argc==2,"Pass lesson assets directory");auto directory=std::filesystem::path(argv[1]);
        auto cube=MakeCube();Require(cube.vertices.size()==24&&cube.indices.size()==36,"Cube topology invalid");
        for(const auto& v:cube.vertices)Require(Near(XMVectorGetX(XMVector3Length(XMLoadFloat3(&v.normal))),1),"Normals must have unit length");
        // [06] 비균등 확대 후에도 변환한 법선은 변환한 접선과 수직이어야 합니다.
        auto w=XMMatrixScaling(2,1,.5f)*XMMatrixRotationY(.6f);auto normal=XMVector3Normalize(XMVectorSet(1,1,0,0)),tangent=XMVector3Normalize(XMVectorSet(1,-1,0,0));
        auto n=XMVector3TransformNormal(normal,NormalMatrix(w)),t=XMVector3TransformNormal(tangent,w);
        Require(Near(XMVectorGetX(XMVector3Dot(n,t)),0),"Inverse-transpose normal lost orthogonality");
        Throws([&]{NormalMatrix(XMMatrixScaling(0,1,1));});
        Camera once,many;once.update(1,0,1,0,0,.25f,false);for(int i=0;i<30;i++)many.update(1,0,1,0,0,.25f/30,false);
        Require(Near(once.position.x,many.position.x)&&Near(once.position.z,many.position.z),"Camera must be time based");
        Camera bounded;bounded.update(0,0,0,1e6f,1e6f,0,false);Require(std::abs(bounded.pitch)<=1.5f&&std::abs(bounded.yaw)<=XM_PI,"Camera angle bounds failed");
        auto mesh=LoadObj(directory/L"model.obj");Require(mesh.vertices.size()==18&&mesh.indices.size()==18&&mesh.radius>1,"OBJ pyramid was not loaded/triangulated");
        auto image=LoadPpm(directory/L"albedo.ppm");Require(image.width==16&&image.height==16&&image.rgba.size()==1024,"PPM image failed");
        std::filesystem::create_directories(directory/L"tests");
        auto invalid=directory/L"tests/invalid.obj";{std::ofstream out(invalid);out<<"v 0 0 0\nf 1 2 3\n";}Throws([&]{LoadObj(invalid);});
        auto negative=directory/L"tests/negative.obj";{std::ofstream out(negative);out<<"v 0 0 0\nv 1 0 0\nv 0 1 0\nf -3 -2 -1\n";}
        Require(LoadObj(negative).indices.size()==3,"Negative OBJ indices failed");
        auto ppm=directory/L"tests/invalid.ppm";{std::ofstream out(ppm);out<<"P3 1 1 255 999 0 0";}Throws([&]{LoadPpm(ppm);});
        auto shortPpm=directory/L"tests/short.ppm";{std::ofstream out(shortPpm);out<<"P3 1 1 255 0";}Throws([&]{LoadPpm(shortPpm);});
        Scene scene;Node parent;parent.local.position={2,0,0};scene.add(parent);Node child;child.parent=0;child.local.position={0,3,0};scene.add(child);
        auto matrices=scene.worlds();Require(Near(matrices[1]._41,2)&&Near(matrices[1]._42,3),"Child did not inherit parent world transform");
        scene.nodes[0].visible=false;Require(!scene.visibility()[1],"Invisible parent must hide its descendants");
        Node cycle;cycle.parent=99;Throws([&]{scene.add(cycle);});scene.nodes[0].parent=1;Throws([&]{scene.worlds();});
        auto frustum=WorldFrustum(XMMatrixPerspectiveFovLH(XM_PIDIV4,1,.1f,100),XMMatrixIdentity());
        Require(Visible(frustum,{},1,XMMatrixTranslation(0,0,5)),"Visible sphere rejected");
        Require(!Visible(frustum,{},1,XMMatrixTranslation(100,0,5)),"Offscreen sphere accepted");
        auto grid=MakeScene(14);Require(grid.nodes.size()==293,"Instancing scene grid count changed");
        std::cout<<"PASS: normals, free camera, file parsing/error paths, scene hierarchy and conservative culling.\n";return 0;
    }catch(const std::exception& e){std::cerr<<e.what()<<'\n';return 1;}
}

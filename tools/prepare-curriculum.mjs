// 저장소 안에서 직접 작성한 교육용 모델/이미지와 단계별 실행 진입점을 생성합니다.
import {mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
const lessons=[
 ['06_Lighting','LightingLab',6],['07_FreeCamera','FreeCameraLab',7],['08_AssetLoading','AssetLoadingLab',8],
 ['09_Scene','SceneLab',9],['10_Resources','ResourceLab',10],['11_RenderTarget','RenderTargetLab',11],
 ['12_ShadowMapping','ShadowLab',12],['13_PostProcessing','PostProcessLab',13],['14_Instancing','InstancingLab',14],['15_EngineShowcase','EngineShowcase',15]
];
for(const [folder,target,number] of lessons){
 const directory=resolve('Samples',folder);mkdirSync(directory,{recursive:true});
 writeFileSync(resolve(directory,'Main.cpp'),`// 실습 ${number}: 창·DX11 공통 실행부를 열고 이 단계까지의 기능을 활성화합니다.\n// 핵심 구현과 읽는 순서는 이 폴더의 README.md를 참고하세요.\n#include "Lesson.h"\nint WINAPI wWinMain(HINSTANCE instance,HINSTANCE,PWSTR,int showCommand) {\n    return course::RunLesson(instance,showCommand,${number});\n}\n`);
}
mkdirSync('Samples/08_AssetLoading/Assets',{recursive:true});
writeFileSync('Samples/08_AssetLoading/Assets/model.obj',`# RenderLab original pyramid. Convex base is triangulated by the loader.
v -1 0 -1
v 1 0 -1
v 1 0 1
v -1 0 1
v 0 2 0
vt 0 0
vt 1 0
vt 0.5 1
vt 0 1
f 1/1 5/3 2/2
f 2/1 5/3 3/2
f 3/1 5/3 4/2
f 4/1 5/3 1/2
f 1/1 2/2 3/3 4/4
`);
let ppm='P3\n# RenderLab original stripes\n16 16\n255\n';
for(let y=0;y<16;y++){let row=[];for(let x=0;x<16;x++)row.push((Math.floor(x/4)+Math.floor(y/4))%2?'245 210 125':'45 100 175');ppm+=row.join(' ')+'\n';}
writeFileSync('Samples/08_AssetLoading/Assets/albedo.ppm',ppm);
console.log('Prepared 10 lesson entry points and original OBJ/PPM assets.');

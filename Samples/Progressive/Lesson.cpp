#include "Lesson.h"
#include "Renderer.h"
#include <shellapi.h>
#include <array>
#include <chrono>
#include <fstream>
#include <iomanip>
#include <sstream>

namespace course {
namespace {
struct Input {
    std::array<bool,256> held{},pressed{};int mouseX=0,mouseY=0;bool captured=false;unsigned level=6;HWND window=nullptr;
    void release() {
        if(!captured)return;captured=false;ClipCursor(nullptr);if(GetCapture()==window)ReleaseCapture();while(ShowCursor(TRUE)<0){}
    }
    void capture() {
        if(captured||level<7)return;captured=true;SetCapture(window);RECT rect{};GetClientRect(window,&rect);
        POINT a{rect.left,rect.top},b{rect.right,rect.bottom};ClientToScreen(window,&a);ClientToScreen(window,&b);RECT screen{a.x,a.y,b.x,b.y};ClipCursor(&screen);
        while(ShowCursor(FALSE)>=0){}
    }
};
LRESULT CALLBACK WindowProc(HWND window,UINT message,WPARAM wParam,LPARAM lParam) {
    auto* input=reinterpret_cast<Input*>(GetWindowLongPtrW(window,GWLP_USERDATA));
    if(message==WM_NCCREATE){input=static_cast<Input*>(reinterpret_cast<CREATESTRUCTW*>(lParam)->lpCreateParams);input->window=window;SetWindowLongPtrW(window,GWLP_USERDATA,reinterpret_cast<LONG_PTR>(input));}
    if(!input)return DefWindowProcW(window,message,wParam,lParam);
    if(message==WM_CLOSE||(message==WM_KEYDOWN&&wParam==VK_ESCAPE)){input->release();DestroyWindow(window);return 0;}
    if(message==WM_DESTROY){input->release();PostQuitMessage(0);return 0;}
    if(message==WM_KEYDOWN||message==WM_KEYUP){if(wParam<256){if(message==WM_KEYDOWN&&!input->held[wParam])input->pressed[wParam]=true;input->held[wParam]=message==WM_KEYDOWN;}return 0;}
    if(message==WM_KILLFOCUS){input->release();input->held.fill(false);input->pressed.fill(false);return 0;}
    if(message==WM_RBUTTONDOWN){input->capture();return 0;}
    if(message==WM_RBUTTONUP){input->release();return 0;}
    if(message==WM_CAPTURECHANGED&&reinterpret_cast<HWND>(lParam)!=window){input->release();return 0;}
    if(message==WM_INPUT&&input->captured){RAWINPUT raw{};UINT size=sizeof(raw);
        if(GetRawInputData(reinterpret_cast<HRAWINPUT>(lParam),RID_INPUT,&raw,&size,sizeof(RAWINPUTHEADER))!=UINT(-1)&&raw.header.dwType==RIM_TYPEMOUSE){input->mouseX+=raw.data.mouse.lLastX;input->mouseY+=raw.data.mouse.lLastY;}}
    if(message==WM_ERASEBKGND)return 1;
    return DefWindowProcW(window,message,wParam,lParam);
}
std::filesystem::path Files() {
    std::wstring exe(32768,L'\0');auto n=GetModuleFileNameW(nullptr,exe.data(),static_cast<DWORD>(exe.size()));
    if(!n||n>=exe.size())throw std::runtime_error("Cannot locate lesson executable");exe.resize(n);return std::filesystem::path(exe).parent_path()/L"course";
}
void SmokeKeys(HWND window,unsigned level,unsigned frame) {
    for(unsigned key:{unsigned('L'),unsigned('N'),unsigned('R'),unsigned('W'),unsigned('T'),unsigned(VK_TAB),unsigned(VK_UP),unsigned('G'),unsigned('K'),unsigned('B'),unsigned('H'),unsigned('P'),unsigned('I'),unsigned('C'),unsigned(VK_F5)})
        SendMessageW(window,WM_KEYUP,key,0);
    auto press=[&](unsigned key){SendMessageW(window,WM_KEYDOWN,key,0);};
    if(frame==1)press('L');if(frame==2)press('N');if(frame==4||frame==13||frame==17||frame==23||frame==26||frame==28||frame==32||frame==35)press('R');
    if(level>=7&&frame>=5&&frame<=12)press('W');
    if(frame==16)press('T');
    if(level>=9){if(frame==18)press(VK_TAB);if(frame>=19&&frame<=22)press(VK_UP);}
    if(level>=10){if(frame==24)press('G');if(frame==26)press('K');}
    if(level>=11&&frame==27)press('B');if(level>=12&&frame==29)press('H');
    if(level>=13&&(frame==30||frame==31))press('P');
    if(level>=14){if(frame==33)press('I');if(frame==34)press('C');}
    if(level>=15&&frame==36)press(VK_F5);
}
bool CaptureFrame(unsigned frame) {
    for(unsigned f:{0u,1u,2u,4u,12u,16u,22u,25u,27u,29u,30u,31u,33u,34u,41u,63u})if(frame==f)return true;return false;
}
std::size_t Difference(const std::vector<std::uint8_t>& a,const std::vector<std::uint8_t>& b,int tolerance=3) {
    if(a.size()!=b.size())throw std::runtime_error("Comparison dimensions differ");std::size_t count=0;
    for(std::size_t i=0;i<a.size();i+=4)if(std::abs(int(a[i])-b[i])>tolerance||std::abs(int(a[i+1])-b[i+1])>tolerance||std::abs(int(a[i+2])-b[i+2])>tolerance)++count;
    return count;
}
void Require(bool value,const char* message){if(!value)throw std::runtime_error(message);}
struct Validation {
    std::vector<std::uint8_t> baseline;Stats baselineStats;unsigned checks=0;
    void image(Renderer& renderer,const Scene& scene,unsigned frame) {
        unsigned w,h;auto pixels=renderer.capture(w,h);auto level=renderer.level;
        if(frame==0) {
            std::size_t colored=0;for(std::size_t i=0;i<pixels.size();i+=4)if(pixels[i]>35||pixels[i+1]>40||pixels[i+2]>50)++colored;
            Require(colored>2000,"Rendered scene is missing");baseline=pixels;baselineStats=renderer.stats;++checks;
            if(level>=10)Require(renderer.cacheHits()>=5&&renderer.meshUploads()==3,"Resource cache reuse was not verified");
            if(level>=14)Require(renderer.stats.culled>0&&renderer.stats.mainDraws<10,"Initial culling/batching did not reduce work");
        }
        if(frame==1){Require(Difference(baseline,pixels)>200,"Lighting toggle did not affect pixels");++checks;}
        if(frame==2){Require(Difference(baseline,pixels)>200,"Normal visualization did not affect pixels");++checks;}
        if(frame==4){Require(Difference(baseline,pixels)==0,"Reset did not restore the original scene");++checks;}
        if(frame==12&&level>=7){Require(Difference(baseline,pixels)>200,"Free camera did not move the rendered scene");++checks;}
        if(frame==16){Require(Difference(baseline,pixels)>200,"Texture toggle did not affect sampled colors");++checks;}
        if(frame==22&&level>=9){Require(Difference(baseline,pixels)>30,"Selected node transform did not affect rendering");++checks;}
        if(frame==25&&level>=10){Require(scene.nodes.size()>MakeScene(level).nodes.size()&&renderer.meshUploads()==3,"Clone unexpectedly uploaded another mesh");++checks;}
        if(frame==27&&level>=11){Require(Difference(baseline,pixels)<=pixels.size()/4/1000,"Offscreen copy differs from direct rendering");++checks;}
        if(frame==29&&level>=12){Require(Difference(baseline,pixels)>100,"Shadow toggle did not affect ground pixels");++checks;}
        if(frame==30&&level>=13){for(std::size_t i=0;i<pixels.size();i+=4)Require(std::abs(int(pixels[i])-pixels[i+1])<=1&&std::abs(int(pixels[i])-pixels[i+2])<=1,"Grayscale pass is not grayscale");++checks;}
        if((frame==33||frame==34)&&level>=14){Require(Difference(baseline,pixels)<=pixels.size()/4/100,"Culling/instancing changed the visible result");
            Require(renderer.stats.mainDraws>baselineStats.mainDraws,"Individual draws did not increase draw count");++checks;}
        if(frame==41){Require(w==1200&&h==600,"Resize did not update scene targets");++checks;}
    }
};
}
int RunLesson(HINSTANCE instance,int showCommand,unsigned level) {
    bool smoke=false,warp=false;HWND window=nullptr;Input input;input.level=level;
    try {
        if(level<6||level>15)throw std::runtime_error("Unknown lesson number");
        int argc=0;auto args=CommandLineToArgvW(GetCommandLineW(),&argc);if(!args)throw std::runtime_error("Cannot parse command line");
        for(int i=1;i<argc;++i){if(std::wstring(args[i])==L"--smoke-test")smoke=true;if(std::wstring(args[i])==L"--warp")warp=true;}LocalFree(args);
        SetProcessDpiAwarenessContext(DPI_AWARENESS_CONTEXT_PER_MONITOR_AWARE_V2);
        WNDCLASSW wc{};wc.hInstance=instance;wc.lpfnWndProc=WindowProc;wc.lpszClassName=L"RenderLabProgressive";wc.hCursor=LoadCursorW(nullptr,IDC_ARROW);
        if(!RegisterClassW(&wc))throw std::runtime_error("Cannot register lesson window");
        RECT size{0,0,960,720};AdjustWindowRect(&size,WS_OVERLAPPEDWINDOW,FALSE);
        window=CreateWindowExW(0,wc.lpszClassName,L"RenderLab DX11 lessons",WS_OVERLAPPEDWINDOW,CW_USEDEFAULT,CW_USEDEFAULT,size.right-size.left,size.bottom-size.top,nullptr,nullptr,instance,&input);
        if(!window)throw std::runtime_error("Cannot create lesson window");
        RAWINPUTDEVICE mouse{1,2,0,window};if(level>=7&&!RegisterRawInputDevices(&mouse,1,sizeof(mouse)))throw std::runtime_error("Cannot register mouse input");
        ShowWindow(window,smoke?SW_SHOWNOACTIVATE:showCommand);
        auto files=Files();Renderer renderer(window,level,warp,files);Camera camera;Scene scene=MakeScene(level);Options options;unsigned selected=1;
        auto reset=[&]{camera=Camera{};scene=MakeScene(level);options=Options{};selected=1;};
        std::filesystem::create_directories(files/L"reports");
        std::string label="lesson"+(level<10?std::string("0"):std::string())+std::to_string(level)+(warp?"-warp":"-gpu");
        std::ofstream csv;if(level>=15){csv.open(files/L"reports"/(label+".csv"));if(!csv)throw std::runtime_error("Cannot open profiling CSV");csv<<"cpu_frame,cpu_submit_ms,gpu_frame,gpu_ms,visible,culled,main_draws,shadow_draws,width,height,lighting,shadows,post_mode,culling,instancing,offscreen\n";}
        Validation validation;auto last=std::chrono::steady_clock::now();unsigned frame=0;bool running=true;double cpuMs=0;
        while(running) {
            MSG msg{};while(PeekMessageW(&msg,nullptr,0,0,PM_REMOVE)){if(msg.message==WM_QUIT){running=false;break;}TranslateMessage(&msg);DispatchMessageW(&msg);}if(!running)break;
            RECT rect{};GetClientRect(window,&rect);if(IsIconic(window)||!rect.right||!rect.bottom){Sleep(16);last=std::chrono::steady_clock::now();continue;}
            if(unsigned(rect.right)!=renderer.width||unsigned(rect.bottom)!=renderer.height)renderer.resize(rect.right,rect.bottom);
            auto now=std::chrono::steady_clock::now();float dt=smoke?1.0f/60:std::clamp(std::chrono::duration<float>(now-last).count(),0.0f,.05f);last=now;
            if(smoke)SmokeKeys(window,level,frame);
            if(input.pressed[VK_F1]&&!smoke)MessageBoxW(window,
                L"L: lighting, N: normals, T: texture, Space: animate, F2: wireframe, F9: BMP\n"
                L"07+: RMB + mouse look; WASD move, Q/E down/up, Shift faster\n"
                L"09+: Tab select, arrows move selected node\n10+: G clone shared mesh, K recreate GPU resources\n"
                L"11+: B direct/offscreen\n12+: H shadows\n13+: P copy/grayscale/vignette, +/- exposure\n"
                L"14+: C culling, I instancing\n15: F5 reload shaders\nR reset, Esc exit",
                L"RenderLab lesson controls",MB_OK);
            if(input.pressed['R'])reset();
            if(input.pressed['L'])options.lighting=!options.lighting;if(input.pressed['N'])options.normals=!options.normals;if(input.pressed['T'])options.texture=!options.texture;
            if(input.pressed[VK_SPACE])options.animate=!options.animate;if(input.pressed[VK_F2])options.wireframe=!options.wireframe;
            if(level>=7)camera.update(float(input.held['D'])-float(input.held['A']),float(input.held['E'])-float(input.held['Q']),float(input.held['W'])-float(input.held['S']),float(input.mouseX),float(input.mouseY),dt,input.held[VK_SHIFT]);
            input.mouseX=input.mouseY=0;
            if(level>=9) {
                if(input.pressed[VK_TAB])selected=selected+1<scene.nodes.size()?selected+1:1;
                auto& node=scene.nodes.at(selected);node.local.position.x+=(float(input.held[VK_RIGHT])-float(input.held[VK_LEFT]))*dt;
                node.local.position.y+=(float(input.held[VK_UP])-float(input.held[VK_DOWN]))*dt;
            }
            if(options.animate)scene.nodes[1].local.rotation.y+=dt*.5f;
            if(level>=10) {
                if(input.pressed['G']){auto clone=scene.nodes[1];clone.name="Shared mesh clone";clone.parent=-1;clone.local.position={-3,1.2f,2};scene.add(clone);}
                if(input.pressed['K'])renderer.reloadResources();
            }
            if(level>=11&&input.pressed['B'])options.offscreen=!options.offscreen;
            if(level>=12&&input.pressed['H'])options.shadows=!options.shadows;
            if(level>=13){if(input.pressed['P'])options.postMode=(options.postMode+1)%3;
                options.exposure=std::clamp(options.exposure+(float(input.held[VK_OEM_PLUS])-float(input.held[VK_OEM_MINUS]))*dt,.25f,2.0f);}
            if(level>=14){if(input.pressed['C'])options.culling=!options.culling;if(input.pressed['I'])options.instancing=!options.instancing;}
            if(level>=15&&input.pressed[VK_F5]){try{renderer.reloadShaders();}catch(const std::exception& error){if(smoke)throw;std::fprintf(stderr,"Shader reload kept previous pipeline: %s\n",error.what());}}
            auto begin=std::chrono::steady_clock::now();renderer.render(camera,scene,options,frame);
            cpuMs=std::chrono::duration<double,std::milli>(std::chrono::steady_clock::now()-begin).count();
            if(smoke&&CaptureFrame(frame)){validation.image(renderer,scene,frame);renderer.saveCapture(files/L"captures"/(label+"-"+std::to_string(frame)+".bmp"));}
            if(input.pressed[VK_F9])renderer.saveCapture(files/L"captures"/(label+"-manual.bmp"));
            if(csv){csv<<frame<<','<<cpuMs<<',';if(renderer.profiler.samples)csv<<renderer.profiler.lastFrame<<','<<renderer.profiler.milliseconds;else csv<<',';
                csv<<','<<renderer.stats.visible<<','<<renderer.stats.culled<<','<<renderer.stats.mainDraws<<','<<renderer.stats.shadowDraws
                    <<','<<renderer.width<<','<<renderer.height<<','<<options.lighting<<','<<options.shadows<<','<<options.postMode<<','<<options.culling<<','<<options.instancing<<','<<options.offscreen<<'\n';}
            if(frame%15==0) {
                std::wostringstream title;title<<L"Lesson "<<level<<L" | Draw "<<renderer.stats.mainDraws<<L" Shadow "<<renderer.stats.shadowDraws<<L" | Visible "<<renderer.stats.visible<<L" Culled "<<renderer.stats.culled
                    <<L" | Light "<<options.lighting<<L" Shadow "<<(level>=12&&options.shadows)<<L" Post "<<options.postMode;
                if(level>=9)title<<L" | Selected: "<<std::wstring(scene.nodes[selected].name.begin(),scene.nodes[selected].name.end());
                if(level>=10)title<<L" | Uploads "<<renderer.meshUploads()<<L" Cache hits "<<renderer.cacheHits();
                if(level>=11)title<<L" | Offscreen "<<options.offscreen;
                if(level>=14)title<<L" | Culling "<<options.culling<<L" Instancing "<<options.instancing;
                if(level>=15)title<<L" | CPU submit "<<std::fixed<<std::setprecision(2)<<cpuMs<<L"ms | GPU "<<(renderer.profiler.samples?std::to_wstring(renderer.profiler.milliseconds):L"pending")<<L"ms";
                SetWindowTextW(window,title.str().c_str());
            }
            renderer.present();input.pressed.fill(false);++frame;
            if(smoke&&frame==41){RECT resized{0,0,1200,600};AdjustWindowRect(&resized,WS_OVERLAPPEDWINDOW,FALSE);
                if(!SetWindowPos(window,nullptr,0,0,resized.right-resized.left,resized.bottom-resized.top,SWP_NOMOVE|SWP_NOZORDER|SWP_NOACTIVATE))throw std::runtime_error("Cannot resize smoke window");}
            if(smoke&&frame>=64)break;
        }
        input.release();if(level>=15)renderer.profiler.collect(renderer.context.Get());
        renderer.context->ClearState();renderer.context->Flush();renderer.verifyDebug();
        if(smoke){Require(frame==64,"Lesson closed before completing validation");if(level>=15&&renderer.profiler.supported)Require(renderer.profiler.samples>0,"No valid GPU timestamp sample completed");
            std::ofstream report(files/L"reports"/(label+".json"));if(!report)throw std::runtime_error("Cannot write lesson report");
            report<<"{\n  \"lesson\": "<<level<<", \"backend\": "<<std::quoted(warp?"WARP":"hardware")<<", \"adapter\": "<<std::quoted(renderer.adapterName)
                <<",\n  \"frames\": "<<frame<<", \"checks\": "<<validation.checks<<", \"passed\": true, \"width\": "<<renderer.width<<", \"height\": "<<renderer.height
                <<",\n  \"visible\": "<<renderer.stats.visible<<", \"culled\": "<<renderer.stats.culled<<", \"main_draws\": "<<renderer.stats.mainDraws<<", \"shadow_draws\": "<<renderer.stats.shadowDraws
                <<", \"baseline_main_draws\": "<<validation.baselineStats.mainDraws<<", \"baseline_visible\": "<<validation.baselineStats.visible
                <<", \"mesh_uploads\": "<<renderer.meshUploads()<<", \"cache_hits\": "<<renderer.cacheHits()<<",\n  \"cpu_submit_ms\": "<<cpuMs<<", \"gpu_samples\": "<<renderer.profiler.samples<<", \"gpu_ms\": ";
            if(renderer.profiler.samples)report<<renderer.profiler.milliseconds;else report<<"null";report<<"\n}\n";
            std::printf("PASS lesson %u: %u frames, %u image/state checks, GPU samples %u\n",level,frame,validation.checks,renderer.profiler.samples);
        }
        if(IsWindow(window))DestroyWindow(window);UnregisterClassW(wc.lpszClassName,instance);return 0;
    }catch(const std::exception& error){input.release();if(IsWindow(window))DestroyWindow(window);std::fprintf(stderr,"Lesson %u: %s\n",level,error.what());
        if(!smoke)MessageBoxA(nullptr,error.what(),"RenderLab lesson",MB_OK|MB_ICONERROR);return 1;}
}
}

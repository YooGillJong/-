#pragma once
#include <Windows.h>
namespace course {
// 각 Main.cpp는 번호를 정하고 같은 Win32/DX11 실행부를 엽니다.
// 기능 구현은 번호별 폴더에 있으며 실행 단계보다 뒤의 기능은 기본적으로 비활성화됩니다.
int RunLesson(HINSTANCE instance,int showCommand,unsigned level);
}

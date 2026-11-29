// 실습 12: 창·DX11 공통 실행부를 열고 이 단계까지의 기능을 활성화합니다.
// 핵심 구현과 읽는 순서는 이 폴더의 README.md를 참고하세요.
#include "Lesson.h"
int WINAPI wWinMain(HINSTANCE instance,HINSTANCE,PWSTR,int showCommand) {
    return course::RunLesson(instance,showCommand,12);
}

# 보조 함수 C: 파일 검색이 아니라 경로 조합

ShaderPath는 실행 중인 EXE 경로를 얻고, 파일 이름을 빼고, lesson01/Triangle.hlsl을 붙인다. 컴퓨터 전체에서 파일을 검색하는 함수는 아니다. 파일 존재 여부를 확인하거나 열지도 않는다.

```text
.../build/Debug/HelloTriangle.exe
 → .../build/Debug/
 → .../build/Debug/lesson01/Triangle.hlsl
```

## 코드 순서

```cpp
std::wstring path(32768, L'\0');
```

Windows가 경로를 써 넣을 wchar_t 문자열 공간을 먼저 만든다. 32768은 바이트 수가 아니라 문자 칸 수다. `L'\0'`는 글자 '0'이 아닌 널 문자다.

```cpp
const DWORD length = GetModuleFileNameW(
    nullptr, path.data(), static_cast<DWORD>(path.size()));
```

nullptr은 현재 EXE, data는 기록할 공간, size는 그 공간의 크기다. 이 API의 반환값은 HRESULT가 아니라 기록한 문자 수다. 0이면 실패, 공간 크기 이상이면 잘림을 의심해 예외를 던진다. resize(length)는 실제 경로 길이만 남긴다.

```cpp
return std::filesystem::path(path).parent_path()
    / L"lesson01" / L"Triangle.hlsl";
```

path는 경로 객체, parent_path는 상위 폴더, `/`는 경로 연결 연산이다. CMake가 실제 HLSL도 그 위치로 복사한다.

## wchar_t와 wstring

wchar_t는 문자열 전체가 아닌 문자 데이터를 담는 타입이다. 현재 Windows/MSVC에서는 한 칸이 2바이트이며, Windows W 버전 API는 UTF-16 기반 문자열을 사용한다. 일부 문자는 두 칸이 필요하므로 모든 문자가 항상 한 칸인 것은 아니다. `L'가'`는 문자, `L"안녕하세요"`는 문자열 리터럴이다. std::wstring은 wchar_t 여러 개를 관리한다.

## 이렇게 복잡해야 하나?

첫 실습에서는 상대 경로만 반환할 수도 있다. 하지만 상대 경로는 EXE 위치가 아닌 **현재 작업 폴더** 기준이다. 현재 build.ps1은 루트에서 실행하므로 단순히 `lesson01/Triangle.hlsl`로 바꾸면 실행 폴더도 맞춰야 한다. 현재 코드는 실행 위치에 독립적으로 찾기 위한 부수적인 처리다.

참고: [GetModuleFileNameW](https://learn.microsoft.com/en-us/windows/win32/api/libloaderapi/nf-libloaderapi-getmodulefilenamew).

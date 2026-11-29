#pragma once
#include <d3d11.h>
#include <wrl/client.h>
#include <stdexcept>
#include <string>
namespace course {
using Microsoft::WRL::ComPtr;
inline void Check(HRESULT result,const char* operation) {
    if(FAILED(result)) throw std::runtime_error(std::string(operation)+" HRESULT="+std::to_string(result));
}
}

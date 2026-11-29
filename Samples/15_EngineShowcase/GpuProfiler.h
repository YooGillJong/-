#pragma once
#include "Dx.h"
#include <array>
#include <optional>
namespace course {
// [15] 쿼리를 여러 프레임 돌려 쓰며 GetData(DONOTFLUSH)로 준비된 결과만 읽습니다.
class GpuProfiler {
    struct Slot { ComPtr<ID3D11Query> disjoint,start,end;bool pending=false;unsigned frame=0; };
    std::array<Slot,8> slots_;int active_=-1;
public:
    bool supported=true;unsigned samples=0,lastFrame=0;double milliseconds=0;
    void create(ID3D11Device* device) {
        for(auto& s:slots_) {
            D3D11_QUERY_DESC desc{D3D11_QUERY_TIMESTAMP_DISJOINT,0};
            if(FAILED(device->CreateQuery(&desc,&s.disjoint))){supported=false;return;}
            desc.Query=D3D11_QUERY_TIMESTAMP;
            if(FAILED(device->CreateQuery(&desc,&s.start))||FAILED(device->CreateQuery(&desc,&s.end))){supported=false;return;}
        }
    }
    void collect(ID3D11DeviceContext* context) {
        if(!supported)return;
        for(auto& s:slots_) if(s.pending) {
            D3D11_QUERY_DATA_TIMESTAMP_DISJOINT data{};UINT64 begin=0,end=0;
            auto ready=context->GetData(s.disjoint.Get(),&data,sizeof(data),D3D11_ASYNC_GETDATA_DONOTFLUSH);
            Check(ready,"Read GPU disjoint query");if(ready!=S_OK)continue;
            auto a=context->GetData(s.start.Get(),&begin,sizeof(begin),D3D11_ASYNC_GETDATA_DONOTFLUSH);
            auto b=context->GetData(s.end.Get(),&end,sizeof(end),D3D11_ASYNC_GETDATA_DONOTFLUSH);
            Check(a,"Read GPU start query");Check(b,"Read GPU end query");if(a!=S_OK||b!=S_OK)continue;
            if(!data.Disjoint&&data.Frequency&&end>=begin){milliseconds=double(end-begin)*1000.0/double(data.Frequency);lastFrame=s.frame;++samples;}
            s.pending=false;
        }
    }
    void begin(ID3D11DeviceContext* context,unsigned frame) {
        active_=-1;if(!supported)return;
        for(unsigned i=0;i<slots_.size();++i)if(!slots_[i].pending){active_=static_cast<int>(i);auto& s=slots_[i];s.frame=frame;
            context->Begin(s.disjoint.Get());context->End(s.start.Get());return;}
    }
    void end(ID3D11DeviceContext* context) {
        if(active_<0)return;auto& s=slots_[active_];context->End(s.end.Get());context->End(s.disjoint.Get());s.pending=true;active_=-1;
    }
};
}

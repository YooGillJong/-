# 스마트 포인터는 소유와 수명 관리를 돕는다

일반 포인터는 주소를 보관한다. 동적으로 확보한 메모리를 누가 언제 해제할지까지 자동으로 결정하지는 않는다. 스마트 포인터는 객체처럼 포인터를 감싸 소유권과 수명 정리를 관리한다.

| 타입 | 관리 방식 |
| --- | --- |
| std::unique_ptr | 소유자 하나가 관리 |
| std::shared_ptr | 공유 소유 참조 수로 관리 |
| Microsoft::WRL::ComPtr | COM의 AddRef/Release로 참조 관리 |

WRL은 **Windows Runtime C++ Template Library**다. 현재는 `<wrl/client.h>`가 제공하는 ComPtr만 사용한다.

```cpp
ComPtr<ID3D11Buffer> vertexBuffer;
```

이 선언은 버퍼 자체를 생성하지 않는다. 생성한 COM 객체를 받을 관리 변수를 준비한다. 범위를 벗어나면 자신이 가진 참조를 Release한다. 다른 참조가 남아 있으면 객체는 계속 살아 있다. 이것은 주기적으로 사용 불가능한 객체를 탐색하는 일반적인 추적형 가비지 컬렉터와 다른 방식이다.

## 버퍼를 유지하고 싶다면

유효한 vertexBuffer가 있다고 가정한다.

```cpp
ComPtr<ID3D11Buffer> keepAlive = vertexBuffer;
vertexBuffer.Reset();
// keepAlive가 참조하므로 버퍼는 유지된다.
keepAlive.Reset();
// 다른 참조도 없다면 객체가 정리된다.
```

GPU 버퍼 데이터를 복제하는 것이 아니라 같은 객체에 대한 참조를 늘린다.

## 자주 쓰는 함수

- `Get()`은 실제 인터페이스 포인터를 얻는다. 참조 수를 늘리지 않는다.
- `GetAddressOf()`는 출력 포인터를 써 넣을 공간의 주소다.
- `ReleaseAndGetAddressOf()`는 기존 참조를 해제하고 새 결과를 받는다.
- ComPtr에 적용한 `&`도 재정의된 연산자로 기존 참조를 해제할 수 있다. 일반 변수의 주소 연산과 구분한다.
- `Reset()`은 자신이 가진 참조를 해제한다.

렌더러가 버퍼를 오래 사용해야 한다면 렌더러의 멤버 ComPtr로 보관하는 식으로 수명을 설계한다. ComPtr 변수 자체는 CPU 측 관리 객체이며 정점 바이트 전체가 그 변수 안에 들어가는 것은 아니다.

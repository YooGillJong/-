# 성공 여부는 API가 결정하고 Check는 결과를 검사한다

HRESULT는 Windows API의 상태 코드를 표현하는 32비트 부호 있는 정수 타입이다. S_OK는 0, S_FALSE는 1이며 둘 다 실패 코드가 아니다. 음수이면 FAILED가 참이다. 모든 API가 HRESULT를 반환하는 것은 아니다.

```cpp
HRESULT result = device->CreateBuffer(&buffer, &initial, &vertexBuffer);
Check(result, "Create vertex buffer");
```

CreateBuffer가 작업을 수행하고 결과를 반환한다. Check가 버퍼를 직접 조사해 성공을 알아내는 것은 아니다. 반환값은 상태이고, 생성된 버퍼는 출력 인수 vertexBuffer로 받는다.

## throw와 runtime_error

```cpp
if (FAILED(result)) {
    throw std::runtime_error("버퍼 생성 실패");
}
```

runtime_error는 메시지를 담는 예외 클래스다. 생성 자체가 화면 출력이나 throw는 아니다. 객체를 변수나 vector에 저장할 수도 있다. throw가 정상 실행을 중단하고 맞는 catch로 전달한다.

```cpp
try {
    throw std::runtime_error("버퍼 생성 실패");
} catch (const std::exception& error) {
    std::cout << error.what();
}
```

runtime_error가 exception을 상속하므로 이 catch로 받을 수 있다. `error`는 자동 이름이 아니라 개발자가 정한 매개변수 이름이다. 이름 대신 타입을 기준으로 예외를 매칭한다. `what()`이 저장된 메시지를 반환하고, 출력 함수가 그것을 실제 표시한다.

## 참조의 &

```cpp
int number = 10;
int& alias = number;
alias = 20; // number도 20
```

선언의 `&`는 기존 객체를 참조하는 다른 이름을 만든다. `const std::exception&`는 예외를 복사하지 않고 수정 불가능한 참조로 받는다. `&number`처럼 값 앞에 쓰는 주소 연산과 위치·의미가 다르다.

## 재귀에서 던지면?

재귀 호출도 타입이 맞는 catch까지 호출들을 빠져나간다. 이때 지역 객체의 소멸자가 실행되는 과정을 스택 풀기라고 한다. 바깥에만 catch가 있다면 중간 호출들의 남은 코드는 실행되지 않는다. 재귀가 깊으면 정리 비용도 커질 수 있다.

throw가 함수명이나 전체 호출 경로를 메시지에 자동 기록하지는 않는다. 현재는 작업 이름과 HRESULT를 메시지에 넣는다. 연속된 throw 두 개는 첫 예외로 이미 빠져나갔으므로 둘 다 쌓이지 않는다. 여러 오류를 모으려면 복구 가능한 작업 단위로 catch하고 별도 목록에 기록해야 한다.

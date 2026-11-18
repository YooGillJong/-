#include "Movement.h"

#include <cmath>
#include <iostream>
#include <stdexcept>

namespace {
void Require(bool value, const char* message) {
    if (!value) throw std::runtime_error(message);
}
bool Near(float a, float b) { return std::abs(a - b) < 0.0001f; }
}

int main() {
    try {
        MovementConstants once, many;
        MovementInput right;
        right.right = true;
        UpdateMovement(once, right, 0.25f);
        for (int i = 0; i < 30; ++i) UpdateMovement(many, right, 0.25f / 30.0f);
        Require(Near(once.moveX, MovementSpeed * 0.25f) && Near(once.moveX, many.moveX),
            "Movement must depend on elapsed time, not frame count.");

        MovementConstants diagonal;
        MovementInput upRight;
        upRight.right = upRight.up = true;
        UpdateMovement(diagonal, upRight, 0.1f);
        Require(Near(std::hypot(diagonal.moveX, diagonal.moveY), MovementSpeed * 0.1f),
            "Diagonal movement must have the same speed.");

        MovementInput opposing;
        opposing.left = opposing.right = opposing.up = opposing.down = true;
        const auto before = diagonal;
        UpdateMovement(diagonal, opposing, 0.1f);
        Require(Near(diagonal.moveX, before.moveX) && Near(diagonal.moveY, before.moveY),
            "Opposing keys must cancel without drifting.");

        UpdateMovement(once, right, 100.0f);
        Require(Near(once.moveX, MovementLimit), "Triangle must remain inside its movement bounds.");
        MovementInput reset;
        reset.reset = true;
        UpdateMovement(once, reset, 0.1f);
        Require(Near(once.moveX, 0) && Near(once.moveY, 0), "Reset must restore the starting position.");
        UpdateMovement(once, right, -1.0f);
        Require(Near(once.moveX, 0), "Negative elapsed time must not reverse movement.");
        std::cout << "PASS: time-based movement, diagonal speed, opposing keys, bounds and reset.\n";
        return 0;
    } catch (const std::exception& error) {
        std::cerr << "FAIL: " << error.what() << '\n';
        return 1;
    }
}

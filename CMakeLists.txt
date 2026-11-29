cmake_minimum_required(VERSION 3.25)
project(RenderLab VERSION 0.1.0 LANGUAGES CXX)

if(NOT WIN32 OR NOT MSVC)
    message(FATAL_ERROR "RenderLab currently requires Windows and MSVC (Visual Studio 2022).")
endif()

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

add_library(RenderLabCore STATIC
    src/core/Camera.cpp
    src/core/Mesh.cpp
    src/core/Scene.cpp
)
target_include_directories(RenderLabCore PUBLIC src)
target_compile_definitions(RenderLabCore PUBLIC UNICODE _UNICODE NOMINMAX WIN32_LEAN_AND_MEAN)
target_compile_options(RenderLabCore PUBLIC /W4 /permissive- /utf-8 /Zc:__cplusplus)

add_executable(RenderLab WIN32
    src/main.cpp
    src/app/Application.cpp
    src/platform/Window.cpp
    src/render/dx11/Dx11Renderer.cpp
    src/render/dx11/ResourceManager.cpp
    src/render/dx11/Overlay.cpp
)
target_link_libraries(RenderLab PRIVATE RenderLabCore d3d11 dxgi d3dcompiler d2d1 dwrite windowscodecs shell32)
target_compile_definitions(RenderLab PRIVATE $<$<CONFIG:Debug>:RENDERLAB_DEBUG>)
set_target_properties(RenderLab PROPERTIES VS_DEBUGGER_WORKING_DIRECTORY "$<TARGET_FILE_DIR:RenderLab>")
# Compile shaders at runtime so HLSL can be edited without rebuilding C++.
# Copy on every build, including builds where only the shaders changed.
add_custom_target(RenderLabShaders ALL
    COMMAND ${CMAKE_COMMAND} -E copy_directory
        "${CMAKE_CURRENT_SOURCE_DIR}/shaders" "$<TARGET_FILE_DIR:RenderLab>/shaders"
    COMMENT "Copying runtime HLSL shaders"
)
add_dependencies(RenderLab RenderLabShaders)

add_executable(HelloTriangle WIN32
    Samples/01_HelloTriangle/Main.cpp
    Samples/01_HelloTriangle/Triangle.h
)
target_compile_definitions(HelloTriangle PRIVATE UNICODE _UNICODE NOMINMAX WIN32_LEAN_AND_MEAN)
target_compile_options(HelloTriangle PRIVATE /W4 /permissive- /utf-8)
target_link_libraries(HelloTriangle PRIVATE d3d11 dxgi d3dcompiler shell32)
set_target_properties(HelloTriangle PROPERTIES VS_DEBUGGER_WORKING_DIRECTORY "$<TARGET_FILE_DIR:HelloTriangle>")
add_custom_target(HelloTriangleShaders
    COMMAND ${CMAKE_COMMAND} -E make_directory "$<TARGET_FILE_DIR:HelloTriangle>/lesson01"
    COMMAND ${CMAKE_COMMAND} -E copy_if_different
        "${CMAKE_CURRENT_SOURCE_DIR}/Samples/01_HelloTriangle/Triangle.hlsl"
        "$<TARGET_FILE_DIR:HelloTriangle>/lesson01/Triangle.hlsl"
)
add_dependencies(HelloTriangle HelloTriangleShaders)

add_executable(MovingTriangle WIN32
    Samples/02_MovingTriangle/Main.cpp
    Samples/02_MovingTriangle/SmokeCheck.cpp
    Samples/02_MovingTriangle/Movement.h
    Samples/02_MovingTriangle/Triangle.h
)
target_compile_definitions(MovingTriangle PRIVATE UNICODE _UNICODE NOMINMAX WIN32_LEAN_AND_MEAN)
target_compile_options(MovingTriangle PRIVATE /W4 /permissive- /utf-8)
target_link_libraries(MovingTriangle PRIVATE d3d11 dxgi d3dcompiler shell32)
set_target_properties(MovingTriangle PROPERTIES VS_DEBUGGER_WORKING_DIRECTORY "$<TARGET_FILE_DIR:MovingTriangle>")
add_custom_target(MovingTriangleShaders
    COMMAND ${CMAKE_COMMAND} -E make_directory "$<TARGET_FILE_DIR:MovingTriangle>/lesson02"
    COMMAND ${CMAKE_COMMAND} -E copy_if_different
        "${CMAKE_CURRENT_SOURCE_DIR}/Samples/02_MovingTriangle/Triangle.hlsl"
        "$<TARGET_FILE_DIR:MovingTriangle>/lesson02/Triangle.hlsl"
)
add_dependencies(MovingTriangle MovingTriangleShaders)

add_executable(TransformTriangle WIN32
    Samples/03_TransformTriangle/Main.cpp
    Samples/03_TransformTriangle/SmokeCheck.cpp
    Samples/03_TransformTriangle/Transform.h
    Samples/03_TransformTriangle/Triangle.h
)
target_compile_definitions(TransformTriangle PRIVATE UNICODE _UNICODE NOMINMAX WIN32_LEAN_AND_MEAN)
target_compile_options(TransformTriangle PRIVATE /W4 /permissive- /utf-8)
target_link_libraries(TransformTriangle PRIVATE d3d11 dxgi d3dcompiler shell32)
set_target_properties(TransformTriangle PROPERTIES VS_DEBUGGER_WORKING_DIRECTORY "$<TARGET_FILE_DIR:TransformTriangle>")
add_custom_target(TransformTriangleShaders
    COMMAND ${CMAKE_COMMAND} -E make_directory "$<TARGET_FILE_DIR:TransformTriangle>/lesson03"
    COMMAND ${CMAKE_COMMAND} -E copy_if_different
        "${CMAKE_CURRENT_SOURCE_DIR}/Samples/03_TransformTriangle/Triangle.hlsl"
        "$<TARGET_FILE_DIR:TransformTriangle>/lesson03/Triangle.hlsl"
)
add_dependencies(TransformTriangle TransformTriangleShaders)

add_executable(CubeCamera WIN32
    Samples/04_CubeCamera/Main.cpp
    Samples/04_CubeCamera/SmokeCheck.cpp
    Samples/04_CubeCamera/Camera.h
    Samples/04_CubeCamera/Cube.h
)
target_compile_definitions(CubeCamera PRIVATE UNICODE _UNICODE NOMINMAX WIN32_LEAN_AND_MEAN)
target_compile_options(CubeCamera PRIVATE /W4 /permissive- /utf-8)
target_link_libraries(CubeCamera PRIVATE d3d11 dxgi d3dcompiler shell32)
set_target_properties(CubeCamera PROPERTIES VS_DEBUGGER_WORKING_DIRECTORY "$<TARGET_FILE_DIR:CubeCamera>")
add_custom_target(CubeCameraShaders
    COMMAND ${CMAKE_COMMAND} -E make_directory "$<TARGET_FILE_DIR:CubeCamera>/lesson04"
    COMMAND ${CMAKE_COMMAND} -E copy_if_different
        "${CMAKE_CURRENT_SOURCE_DIR}/Samples/04_CubeCamera/Cube.hlsl"
        "$<TARGET_FILE_DIR:CubeCamera>/lesson04/Cube.hlsl"
)
add_dependencies(CubeCamera CubeCameraShaders)

add_executable(TexturedCube WIN32
    Samples/05_TexturedCube/Main.cpp
    Samples/05_TexturedCube/TextureResources.cpp
    Samples/05_TexturedCube/SmokeCheck.cpp
    Samples/05_TexturedCube/Camera.h
    Samples/05_TexturedCube/Cube.h
    Samples/05_TexturedCube/TextureData.h
    Samples/05_TexturedCube/TextureResources.h
)
target_compile_definitions(TexturedCube PRIVATE UNICODE _UNICODE NOMINMAX WIN32_LEAN_AND_MEAN)
target_compile_options(TexturedCube PRIVATE /W4 /permissive- /utf-8)
target_link_libraries(TexturedCube PRIVATE d3d11 dxgi d3dcompiler shell32)
set_target_properties(TexturedCube PROPERTIES VS_DEBUGGER_WORKING_DIRECTORY "$<TARGET_FILE_DIR:TexturedCube>")
add_custom_target(TexturedCubeShaders
    COMMAND ${CMAKE_COMMAND} -E make_directory "$<TARGET_FILE_DIR:TexturedCube>/lesson05"
    COMMAND ${CMAKE_COMMAND} -E copy_if_different
        "${CMAKE_CURRENT_SOURCE_DIR}/Samples/05_TexturedCube/Cube.hlsl"
        "$<TARGET_FILE_DIR:TexturedCube>/lesson05/Cube.hlsl"
)
add_dependencies(TexturedCube TexturedCubeShaders)

option(BUILD_TESTING "Build core tests and DX11 smoke validation" ON)
if(BUILD_TESTING)
    enable_testing()
    add_executable(CoreTests tests/CoreTests.cpp)
    target_link_libraries(CoreTests PRIVATE RenderLabCore)
    add_test(NAME core COMMAND CoreTests)
    add_test(NAME dx11_smoke COMMAND RenderLab --warp --smoke-test --capture "${CMAKE_BINARY_DIR}/smoke.png")
    set_tests_properties(dx11_smoke PROPERTIES TIMEOUT 60)
    add_test(NAME hello_triangle_warp COMMAND HelloTriangle --warp --smoke-test)
    set_tests_properties(hello_triangle_warp PROPERTIES TIMEOUT 30)
    add_executable(MovingTriangleTests tests/MovementTests.cpp)
    target_include_directories(MovingTriangleTests PRIVATE Samples/02_MovingTriangle)
    target_compile_options(MovingTriangleTests PRIVATE /W4 /permissive- /utf-8)
    add_test(NAME moving_triangle_math COMMAND MovingTriangleTests)
    add_test(NAME moving_triangle_warp COMMAND MovingTriangle --warp --smoke-test)
    set_tests_properties(moving_triangle_warp PROPERTIES TIMEOUT 30)
    add_executable(TransformTriangleTests tests/TransformTests.cpp)
    target_include_directories(TransformTriangleTests PRIVATE Samples/03_TransformTriangle)
    target_compile_definitions(TransformTriangleTests PRIVATE NOMINMAX WIN32_LEAN_AND_MEAN)
    target_compile_options(TransformTriangleTests PRIVATE /W4 /permissive- /utf-8)
    add_test(NAME transform_triangle_math COMMAND TransformTriangleTests)
    add_test(NAME transform_triangle_warp COMMAND TransformTriangle --warp --smoke-test)
    set_tests_properties(transform_triangle_warp PROPERTIES TIMEOUT 30)
    add_executable(CubeCameraTests tests/CubeCameraTests.cpp)
    target_include_directories(CubeCameraTests PRIVATE Samples/04_CubeCamera)
    target_compile_definitions(CubeCameraTests PRIVATE NOMINMAX WIN32_LEAN_AND_MEAN)
    target_compile_options(CubeCameraTests PRIVATE /W4 /permissive- /utf-8)
    add_test(NAME cube_camera_math COMMAND CubeCameraTests)
    add_test(NAME cube_camera_warp COMMAND CubeCamera --warp --smoke-test)
    set_tests_properties(cube_camera_warp PROPERTIES TIMEOUT 30)
    add_executable(TextureTests tests/TextureTests.cpp)
    target_include_directories(TextureTests PRIVATE Samples/05_TexturedCube)
    target_compile_definitions(TextureTests PRIVATE NOMINMAX WIN32_LEAN_AND_MEAN)
    target_compile_options(TextureTests PRIVATE /W4 /permissive- /utf-8)
    add_test(NAME textured_cube_math COMMAND TextureTests)
    add_test(NAME textured_cube_warp COMMAND TexturedCube --warp --smoke-test)
    set_tests_properties(textured_cube_warp PROPERTIES TIMEOUT 30)
endif()

include(cmake/Curriculum.cmake)

install(TARGETS RenderLab RUNTIME DESTINATION .)
install(DIRECTORY shaders DESTINATION .)

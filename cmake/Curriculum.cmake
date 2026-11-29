add_library(RenderLabLessons STATIC
    Samples/Progressive/Geometry.cpp Samples/Progressive/Renderer.cpp Samples/Progressive/Lesson.cpp
    Samples/08_AssetLoading/AssetLoader.cpp Samples/09_Scene/Scene.cpp Samples/10_Resources/ResourceCache.cpp
)
target_include_directories(RenderLabLessons PUBLIC
    Samples/Progressive Samples/07_FreeCamera Samples/08_AssetLoading Samples/09_Scene Samples/10_Resources
    Samples/11_RenderTarget Samples/12_ShadowMapping Samples/14_Instancing Samples/15_EngineShowcase
)
target_compile_definitions(RenderLabLessons PUBLIC UNICODE _UNICODE NOMINMAX WIN32_LEAN_AND_MEAN)
target_compile_options(RenderLabLessons PUBLIC /W4 /permissive- /utf-8)
target_link_libraries(RenderLabLessons PUBLIC d3d11 dxgi d3dcompiler shell32)
add_custom_target(CurriculumFiles
    COMMAND ${CMAKE_COMMAND} -E make_directory "${CMAKE_BINARY_DIR}/$<CONFIG>/course"
    COMMAND ${CMAKE_COMMAND} -E copy_if_different "${CMAKE_CURRENT_SOURCE_DIR}/Samples/06_Lighting/Scene.hlsl" "${CMAKE_BINARY_DIR}/$<CONFIG>/course/Scene.hlsl"
    COMMAND ${CMAKE_COMMAND} -E copy_if_different "${CMAKE_CURRENT_SOURCE_DIR}/Samples/13_PostProcessing/Post.hlsl" "${CMAKE_BINARY_DIR}/$<CONFIG>/course/Post.hlsl"
    COMMAND ${CMAKE_COMMAND} -E copy_directory "${CMAKE_CURRENT_SOURCE_DIR}/Samples/08_AssetLoading/Assets" "${CMAKE_BINARY_DIR}/$<CONFIG>/course"
)
set(COURSE_LESSONS "06_Lighting|LightingLab|06" "07_FreeCamera|FreeCameraLab|07" "08_AssetLoading|AssetLoadingLab|08"
    "09_Scene|SceneLab|09" "10_Resources|ResourceLab|10" "11_RenderTarget|RenderTargetLab|11"
    "12_ShadowMapping|ShadowLab|12" "13_PostProcessing|PostProcessLab|13" "14_Instancing|InstancingLab|14" "15_EngineShowcase|EngineShowcase|15")
foreach(lesson IN LISTS COURSE_LESSONS)
    string(REPLACE "|" ";" fields "${lesson}")
    list(GET fields 0 folder)
    list(GET fields 1 target)
    list(GET fields 2 number)
    add_executable(${target} WIN32 Samples/${folder}/Main.cpp)
    target_link_libraries(${target} PRIVATE RenderLabLessons)
    add_dependencies(${target} CurriculumFiles)
    set_target_properties(${target} PROPERTIES VS_DEBUGGER_WORKING_DIRECTORY "$<TARGET_FILE_DIR:${target}>")
    if(BUILD_TESTING)
        add_test(NAME lesson_${number}_warp COMMAND ${target} --warp --smoke-test)
        set_tests_properties(lesson_${number}_warp PROPERTIES TIMEOUT 60 RUN_SERIAL TRUE)
    endif()
endforeach()
if(BUILD_TESTING)
    add_executable(LessonCoreTests tests/LessonCoreTests.cpp)
    target_link_libraries(LessonCoreTests PRIVATE RenderLabLessons)
    add_dependencies(LessonCoreTests CurriculumFiles)
    add_test(NAME curriculum_core COMMAND LessonCoreTests "${CMAKE_BINARY_DIR}/$<CONFIG>/course")
endif()

cmake_minimum_required(VERSION 3.22)
project(server_local LANGUAGES CXX)
set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY "${CMAKE_BINARY_DIR}/bin")
list(APPEND CMAKE_PREFIX_PATH "${PROJECT_SOURCE_DIR}/.deps")

find_package(Drogon CONFIG REQUIRED)
add_subdirectory(shared/discovery)
add_subdirectory(services/service_registry)
add_subdirectory(services/identity)
add_subdirectory(services/menu)

include(CTest)
if(BUILD_TESTING)
  find_package(Python3 REQUIRED COMPONENTS Interpreter)
  add_test(NAME local_services COMMAND ${Python3_EXECUTABLE}
    ${CMAKE_CURRENT_SOURCE_DIR}/tests/integration.py
    $<TARGET_FILE:service_registry> $<TARGET_FILE:identity> $<TARGET_FILE:menu>)
  set_tests_properties(local_services PROPERTIES TIMEOUT 35)
endif()

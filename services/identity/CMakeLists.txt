find_package(PkgConfig REQUIRED)
pkg_check_modules(SQLite REQUIRED IMPORTED_TARGET sqlite3>=3.24)
pkg_check_modules(Sodium REQUIRED IMPORTED_TARGET libsodium)

add_executable(identity identity.cpp accounts.cpp)
target_link_libraries(identity PRIVATE discovery PkgConfig::SQLite PkgConfig::Sodium)

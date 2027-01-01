#pragma once

#include <filesystem>
#include <memory>
#include <mutex>
#include <optional>
#include <string>
#include <string_view>

struct sqlite3;

class Accounts {
public:
    explicit Accounts(const std::filesystem::path& path);

    // Returns false only when the username already exists.
    bool create(std::string_view username, std::string_view password_hash);
    std::optional<std::string> password_hash(std::string_view username);

private:
    std::mutex mutex_;
    std::unique_ptr<sqlite3, int (*)(sqlite3*)> db_;
};

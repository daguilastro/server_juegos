#include "accounts.hpp"

#include <sqlite3.h>
#include <stdexcept>

namespace {

void check(sqlite3* db, int result) {
    if (result != SQLITE_OK) {
        throw std::runtime_error(db ? sqlite3_errmsg(db) : sqlite3_errstr(result));
    }
}

using Statement = std::unique_ptr<sqlite3_stmt, decltype(&sqlite3_finalize)>;

Statement prepare(sqlite3* db, const char* sql) {
    sqlite3_stmt* stmt = nullptr;
    check(db, sqlite3_prepare_v2(db, sql, -1, &stmt, nullptr));
    return Statement(stmt, sqlite3_finalize);
}

void bind_text(sqlite3_stmt* stmt, int index, std::string_view value) {
    check(sqlite3_db_handle(stmt),
          sqlite3_bind_text64(stmt, index, value.empty() ? "" : value.data(),
                              value.size(), SQLITE_TRANSIENT, SQLITE_UTF8));
}

} // namespace

Accounts::Accounts(const std::filesystem::path& path)
    : db_(nullptr, sqlite3_close_v2) {
    const auto filename = path.u8string();
    sqlite3* db = nullptr;
    const int result = sqlite3_open(reinterpret_cast<const char*>(filename.c_str()), &db);
    db_.reset(db);
    check(db, result);
    check(db, sqlite3_busy_timeout(db, 5000));
    check(db, sqlite3_exec(db, R"(
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY,
            username TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
    )", nullptr, nullptr, nullptr));
}

bool Accounts::create(std::string_view username, std::string_view password_hash) {
    std::lock_guard lock(mutex_);
    auto stmt = prepare(db_.get(), R"(
        INSERT INTO users (username, password_hash) VALUES (?, ?)
        ON CONFLICT(username) DO NOTHING
    )");
    bind_text(stmt.get(), 1, username);
    bind_text(stmt.get(), 2, password_hash);
    if (sqlite3_step(stmt.get()) != SQLITE_DONE) {
        throw std::runtime_error(sqlite3_errmsg(db_.get()));
    }
    return sqlite3_changes(db_.get()) == 1;
}

std::optional<std::string> Accounts::password_hash(std::string_view username) {
    std::lock_guard lock(mutex_);
    auto stmt = prepare(db_.get(), "SELECT password_hash FROM users WHERE username = ?");
    bind_text(stmt.get(), 1, username);
    switch (sqlite3_step(stmt.get())) {
    case SQLITE_DONE:
        return std::nullopt;
    case SQLITE_ROW:
        if (const auto* text = sqlite3_column_text(stmt.get(), 0)) {
            return std::string(reinterpret_cast<const char*>(text),
                               sqlite3_column_bytes(stmt.get(), 0));
        }
        break;
    }
    throw std::runtime_error(sqlite3_errmsg(db_.get()));
}

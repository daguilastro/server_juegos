#include "accounts.hpp"
#include "discovery.hpp"

#include <drogon/drogon.h>
#include <sodium.h>

#include <algorithm>
#include <array>
#include <charconv>
#include <chrono>
#include <condition_variable>
#include <cstdint>
#include <deque>
#include <filesystem>
#include <functional>
#include <iostream>
#include <mutex>
#include <optional>
#include <stdexcept>
#include <string>
#include <string_view>
#include <thread>
#include <unordered_map>
#include <utility>

namespace {
using namespace drogon;
using namespace std::chrono_literals;
using Callback = std::function<void(const HttpResponsePtr&)>;
using Clock = std::chrono::steady_clock;

HttpResponsePtr response(HttpStatusCode status, const char* field, const std::string& value) {
    Json::Value body;
    body[field] = value;
    auto result = HttpResponse::newHttpJsonResponse(body);
    result->setStatusCode(status);
    result->addHeader("Cache-Control", "no-store");
    return result;
}

HttpResponsePtr unauthorized() {
    auto result = response(k401Unauthorized, "error", "unauthorized");
    result->addHeader("WWW-Authenticate", "Bearer");
    return result;
}

std::string hash_password(std::string_view password) {
    char hash[crypto_pwhash_STRBYTES];
    if (crypto_pwhash_str_alg(hash, password.data(), password.size(),
                              crypto_pwhash_OPSLIMIT_INTERACTIVE,
                              crypto_pwhash_MEMLIMIT_INTERACTIVE,
                              crypto_pwhash_ALG_ARGON2ID13) != 0)
        throw std::runtime_error("Argon2id: memoria insuficiente");
    return hash;
}

std::string random_token() {
    std::array<unsigned char, 32> bytes;
    randombytes_buf(bytes.data(), bytes.size());
    char hex[65];
    sodium_bin2hex(hex, sizeof hex, bytes.data(), bytes.size());
    return hex;
}

class Sessions {
    std::mutex mutex_;
    std::unordered_map<std::string, std::string> users_;
    std::deque<std::pair<Clock::time_point, std::string>> expiry_;

    void purge() {
        const auto now = Clock::now();
        while (!expiry_.empty() && expiry_.front().first <= now) {
            users_.erase(expiry_.front().second);
            expiry_.pop_front();
        }
    }

public:
    std::string issue(const std::string& username) {
        auto token = random_token();
        std::lock_guard lock(mutex_);
        purge();
        if (users_.contains(token))
            throw std::runtime_error("Colisión de token");
        expiry_.emplace_back(Clock::now() + 24h, token);
        users_.emplace(token, username);
        return token;
    }

    std::optional<std::string> lookup(const std::string& authorization) {
        if (authorization.size() != 71 || !authorization.starts_with("Bearer "))
            return std::nullopt;
        std::lock_guard lock(mutex_);
        purge();
        auto it = users_.find(authorization.substr(7));
        if (it == users_.end())
            return std::nullopt;
        return it->second;
    }
};

struct Job {
    bool signup;
    std::string username;
    std::string password;
    Callback callback;
};

class Identity {
    Accounts accounts_;
    Sessions sessions_;
    const std::string dummy_hash_ = hash_password(random_token());
    std::mutex mutex_;
    std::condition_variable_any ready_;
    std::deque<Job> jobs_;
    // Se destruye primero: detiene y une el hilo antes de cerrar Accounts.
    std::jthread worker_;

    HttpResponsePtr process(const Job& job) {
        if (job.signup) {
            if (!accounts_.create(job.username, hash_password(job.password)))
                return response(k409Conflict, "error", "username_taken");
            return response(k201Created, "username", job.username);
        }
        const auto hash = accounts_.password_hash(job.username);
        // Ejecutar Argon2id también para usuarios desconocidos.
        const auto& encoded = hash ? *hash : dummy_hash_;
        if (crypto_pwhash_str_verify(encoded.c_str(), job.password.data(),
                                     job.password.size()) != 0 || !hash)
            return unauthorized();
        return response(k200OK, "token", sessions_.issue(job.username));
    }

    void work(std::stop_token stop) {
        for (;;) {
            std::unique_lock lock(mutex_);
            if (!ready_.wait(lock, stop, [this] { return !jobs_.empty(); }))
                return;
            auto job = std::move(jobs_.front());
            jobs_.pop_front();
            lock.unlock();

            HttpResponsePtr result;
            try {
                result = process(job);
            } catch (const std::exception&) {
                LOG_ERROR << "Error al procesar credenciales";
                result = response(k500InternalServerError, "error", "internal_error");
            }
            sodium_memzero(job.password.data(), job.password.size());
            job.callback(result);
        }
    }

public:
    explicit Identity(const std::filesystem::path& database)
        : accounts_(database), worker_([this](std::stop_token stop) { work(stop); }) {}

    void submit(bool signup, const HttpRequestPtr& request, Callback callback) {
        auto body = request->getJsonObject();
        if (!body || !body->isObject() || !(*body)["username"].isString() ||
            !(*body)["password"].isString())
            return callback(response(k400BadRequest, "error", "invalid_json"));

        auto username = (*body)["username"].asString();
        auto password = (*body)["password"].asString();
        if (username.empty() || username.size() > 64 || username.front() == ' ' ||
            username.back() == ' ' || std::ranges::any_of(username, [](unsigned char c) {
                return c < 32 || c == 127;
            }) || password.empty() || password.size() > 1024)
            return callback(response(k400BadRequest, "error", "invalid_credentials"));

        std::unique_lock lock(mutex_);
        if (jobs_.size() >= 32) {
            lock.unlock();
            return callback(response(k503ServiceUnavailable, "error", "busy"));
        }
        jobs_.push_back({signup, std::move(username), std::move(password), std::move(callback)});
        lock.unlock();
        ready_.notify_one();
    }

    HttpResponsePtr session(const HttpRequestPtr& request) {
        auto username = sessions_.lookup(request->getHeader("authorization"));
        if (!username)
            return unauthorized();
        return response(k200OK, "username", *username);
    }
};
} // namespace

int main(int argc, char** argv) try {
    std::uint16_t port = 8002;
    if (argc > 4)
        throw std::invalid_argument("Uso: identity [port] [database] [advertise_ip]");
    if (argc > 1) {
        std::string_view text(argv[1]);
        auto [end, error] = std::from_chars(text.data(), text.data() + text.size(), port);
        if (error != std::errc{} || end != text.data() + text.size() || port == 0)
            throw std::invalid_argument("Puerto inválido");
    }
    std::string advertise_ip = argc > 3 ? argv[3] : "";
    if (sodium_init() < 0)
        throw std::runtime_error("No se pudo iniciar libsodium");

    Identity identity(argc > 2 ? argv[2] : "accounts.sqlite3");
    drogon::app().setClientMaxBodySize(8192).addListener("0.0.0.0", port);
    drogon::app().registerPreSendingAdvice([](const HttpRequestPtr& req, const HttpResponsePtr& res) {
        const auto& path = req->path();
        if (path != "/register" && path != "/login" && path != "/session") return;
        res->addHeader("Access-Control-Allow-Origin", "*");
        if (req->method() == drogon::Options)
            res->addHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    });
    drogon::app().registerHandler("/register",
        [&identity](const HttpRequestPtr& req, Callback&& cb) {
            identity.submit(true, req, std::move(cb));
        }, {drogon::Post, drogon::Options});
    drogon::app().registerHandler("/login",
        [&identity](const HttpRequestPtr& req, Callback&& cb) {
            identity.submit(false, req, std::move(cb));
        }, {drogon::Post, drogon::Options});
    drogon::app().registerHandler("/session",
        [&identity](const HttpRequestPtr& req, Callback&& cb) {
            cb(identity.session(req));
        }, {drogon::Get, drogon::Options});

    auto registration = register_service("identity", port, false, advertise_ip);
    drogon::app().run();
    return 0;
} catch (const std::exception& error) {
    std::cerr << "identity: " << error.what() << '\n';
    return 1;
}

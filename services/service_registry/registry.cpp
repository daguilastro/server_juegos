#include "discovery.hpp"

#include <asio/ip/address_v4.hpp>
#include <drogon/HttpAppFramework.h>
#include <charconv>
#include <iostream>
#include <map>
#include <string_view>

namespace {
using namespace drogon;
using Reply = std::function<void(const HttpResponsePtr&)>;

HttpResponsePtr error(HttpStatusCode status, std::string message) {
    Json::Value json;
    json["error"] = std::move(message);
    auto response = HttpResponse::newHttpJsonResponse(json);
    response->setStatusCode(status);
    return response;
}

bool valid(const Json::Value& body) {
    if (!body.isObject() || !body["name"].isString() || !body["ip"].isString()
        || !body["is_game"].isBool()
        || !body["port"].isUInt() || !body["port"].asUInt() || body["port"].asUInt() > 65535)
        return false;
    const auto name = body["name"].asString();
    constexpr std::string_view allowed = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_-";
    if (name.empty() || name.size() > 64 || name.find_first_not_of(allowed) != std::string::npos)
        return false;
    asio::error_code ec;
    auto ip = asio::ip::make_address_v4(body["ip"].asString(), ec);
    return !ec && !ip.is_unspecified() && !ip.is_multicast()
        && ip != asio::ip::address_v4::broadcast() && ip.to_string() == body["ip"].asString();
}
}

int main(int argc, char** argv) try {
    std::uint16_t port = 8000;
    if (argc > 1) {
        std::string_view arg(argv[1]);
        auto [end, ec] = std::from_chars(arg.begin(), arg.end(), port);
        if (argc != 2 || ec != std::errc{} || end != arg.end() || !port)
            throw std::invalid_argument("Uso: service_registry [puerto_http]");
    }
    auto discovery = serve_discovery(port);
    // All directory access is serialized on one Drogon I/O thread.
    std::map<std::string, Json::Value> services;
    app().setThreadNum(1).setClientMaxBodySize(4096);
    app().registerPreSendingAdvice([](const HttpRequestPtr& req, const HttpResponsePtr& res) {
        if (req->path() != "/services" && !req->path().starts_with("/services/")) return;
        res->addHeader("Access-Control-Allow-Origin", "*");
        // Only directory reads are available to cross-origin web clients.
        if (req->method() == Options && req->getHeader("access-control-request-method") == "POST")
            res->setStatusCode(k405MethodNotAllowed);
    });
    app().registerHandler("/services", [&](const HttpRequestPtr&, Reply&& send) {
        Json::Value list(Json::arrayValue);
        for (const auto& [name, entry] : services) list.append(entry);
        send(HttpResponse::newHttpJsonResponse(list));
    }, {Get, Options});
    app().registerHandler("/services", [&](const HttpRequestPtr& req, Reply&& send) {
        const auto body = req->getJsonObject();
        if (!body || !valid(*body)) return send(error(k400BadRequest, "invalid_service"));
        const auto name = (*body)["name"].asString();
        Json::Value entry;
        entry["name"] = name;
        entry["ip"] = (*body)["ip"];
        entry["port"] = (*body)["port"].asUInt();
        entry["is_game"] = (*body)["is_game"];
        services.insert_or_assign(name, entry);
        send(HttpResponse::newHttpJsonResponse(entry));
    }, {Post});
    app().registerHandler("/services/{1}", [&](const HttpRequestPtr&, Reply&& send, std::string name) {
        const auto it = services.find(name);
        if (it == services.end()) return send(error(k404NotFound, "service_not_found"));
        send(HttpResponse::newHttpJsonResponse(it->second));
    }, {Get, Options});
    app().addListener("0.0.0.0", port).run();
} catch (const std::exception& e) {
    std::cerr << e.what() << '\n';
    return 1;
}

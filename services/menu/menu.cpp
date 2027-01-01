#include "discovery.hpp"

#include <drogon/HttpAppFramework.h>

#include <charconv>
#include <cstdint>
#include <filesystem>
#include <fstream>
#include <functional>
#include <iostream>
#include <mutex>
#include <stdexcept>
#include <string>
#include <string_view>
#include <utility>

int main(int argc, char** argv) try {
    using namespace drogon;
    using Reply = std::function<void(const HttpResponsePtr&)>;

    if (argc > 4)
        throw std::invalid_argument("Uso: menu [puerto] [carpeta_web=services/menu/web/dist] [ip_anunciada]");
    std::uint16_t port = 8001;
    if (argc > 1) {
        std::string_view arg(argv[1]);
        auto [end, ec] = std::from_chars(arg.begin(), arg.end(), port);
        if (ec != std::errc{} || end != arg.end() || !port)
            throw std::invalid_argument("Puerto inválido");
    }

    const std::filesystem::path root = argc > 2 ? argv[2] : "services/menu/web/dist";
    const auto index = root / "index.html";
    if (!std::filesystem::is_regular_file(index) || !std::ifstream(index))
        throw std::runtime_error("No se pudo abrir " + index.string() +
                                 ". Compila la web o indica la carpeta que contiene index.html.");
    const std::string ip = argc > 3 ? argv[3] : "";

    std::mutex mutex;
    std::string registry;
    app().setDocumentRoot(root.string()).addListener("0.0.0.0", port);
    app().registerHandler("/config.json", [&](const HttpRequestPtr&, Reply&& send) {
        std::string url;
        {
            std::lock_guard lock(mutex);
            url = registry;
        }
        Json::Value body;
        if (url.empty())
            body["error"] = "registry_unavailable";
        else
            body["registry"] = url;
        auto response = HttpResponse::newHttpJsonResponse(body);
        if (url.empty())
            response->setStatusCode(k503ServiceUnavailable);
        response->addHeader("Cache-Control", "no-store");
        send(response);
    }, {Get});

    auto registration = register_service("menu", port, false, ip, [&](std::string url) {
        std::lock_guard lock(mutex);
        registry = std::move(url);
    });
    app().run();
    return 0;
} catch (const std::exception& error) {
    std::cerr << "menu: " << error.what() << '\n';
    return 1;
}

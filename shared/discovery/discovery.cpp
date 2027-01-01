#include "discovery.hpp"

#include <asio/ip/udp.hpp>
#include <drogon/HttpClient.h>
#include <trantor/net/EventLoopThread.h>
#include <array>
#include <charconv>
#include <chrono>
#include <iostream>
#include <memory>
#include <string_view>

namespace {
using namespace std::chrono_literals;
using asio::ip::udp;
using asio::ip::address_v4;
constexpr unsigned short discovery_port = 8000;
constexpr std::string_view query = "JUEGOS/1 DISCOVER";
constexpr std::string_view prefix = "JUEGOS/1 REGISTRY ";

// Let the routing table select the interface for this peer.
std::string local_ip(asio::io_context& io, const udp::endpoint& peer) {
    udp::socket route(io, udp::v4());
    route.connect(peer);
    return route.local_endpoint().address().to_string();
}

std::string announce(const std::string& name, std::uint16_t port, bool is_game,
                     const std::string& ip) {
    asio::io_context io;
    udp::socket socket(io, udp::v4());
    socket.set_option(asio::socket_base::broadcast(true));
    socket.send_to(asio::buffer(query), {address_v4::broadcast(), discovery_port});
    socket.non_blocking(true);
    const auto deadline = std::chrono::steady_clock::now() + 1s;
    while (std::chrono::steady_clock::now() < deadline) {
        std::array<char, 128> data{};
        udp::endpoint peer;
        asio::error_code ec;
        auto size = socket.receive_from(asio::buffer(data), peer, 0, ec);
        if (ec == asio::error::would_block || ec == asio::error::try_again) {
            std::this_thread::sleep_for(25ms);
            continue;
        }
        if (ec) throw asio::system_error(ec);
        std::string_view message(data.data(), size);
        const auto host = peer.address().to_string();
        const auto header = std::string(prefix) + host + ":";
        if (peer.port() != discovery_port || !message.starts_with(header)) continue;
        message.remove_prefix(header.size());
        std::uint16_t registry_port{};
        const auto [end, error] = std::from_chars(message.begin(), message.end(), registry_port);
        if (error != std::errc{} || end != message.end() || !registry_port) continue;

        Json::Value body;
        body["name"] = name;
        body["port"] = port;
        body["ip"] = ip.empty() ? local_ip(io, peer) : ip;
        body["is_game"] = is_game;
        auto req = drogon::HttpRequest::newHttpJsonRequest(body);
        req->setMethod(drogon::Post);
        req->setPath("/services");
        trantor::EventLoopThread http;
        http.run();
        auto client = drogon::HttpClient::newHttpClient(host, registry_port, false, http.getLoop());
        auto [result, response] = client->sendRequest(req, 2.0);
        if (result != drogon::ReqResult::Ok || !response || response->statusCode() != drogon::k200OK)
            return {};
        return "http://" + host + ":" + std::to_string(registry_port);
    }
    return {};
}
}

std::jthread register_service(std::string name, std::uint16_t port, bool is_game,
                              std::string ip, std::function<void(std::string)> callback) {
    return std::jthread([=] {
        try {
            const auto url = announce(name, port, is_game, ip);
            if (url.empty())
                std::cerr << "Registro: no se pudo registrar " << name << '\n';
            else if (callback)
                callback(url);
        } catch (const std::exception& e) {
            std::cerr << "Registro: " << e.what() << '\n';
        }
    });
}

std::jthread serve_discovery(std::uint16_t http_port) {
    struct Listener {
        asio::io_context io;
        udp::socket socket{io, udp::endpoint(udp::v4(), discovery_port)};
    };
    return std::jthread([listener = std::make_unique<Listener>(), http_port](std::stop_token stop) {
        auto& [io, socket] = *listener;
        std::stop_callback cancel(stop, [&] { io.stop(); });
        std::array<char, 128> data{};
        udp::endpoint peer;
        auto receive = [&](auto self) -> void {
            socket.async_receive_from(asio::buffer(data), peer,
                [&, self](asio::error_code ec, std::size_t size) {
                if (!ec && std::string_view(data.data(), size) == query) {
                    try {
                        auto reply = std::string(prefix) + local_ip(io, peer) + ":" + std::to_string(http_port);
                        socket.send_to(asio::buffer(reply), peer);
                    } catch (const std::exception& e) {
                        std::cerr << "UDP: " << e.what() << '\n';
                    }
                }
                self(self);
            });
        };
        receive(receive);
        io.run();
    });
}

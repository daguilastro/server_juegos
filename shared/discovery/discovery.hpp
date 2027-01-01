#pragma once

#include <cstdint>
#include <functional>
#include <string>
#include <thread>

// On success the registration thread passes the registry base URL to callback.
std::jthread register_service(std::string name, std::uint16_t port, bool is_game,
                              std::string ip, std::function<void(std::string)> callback = {});
std::jthread serve_discovery(std::uint16_t http_port);

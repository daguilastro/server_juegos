"""Integration test: requires LAN broadcast and a free UDP port 8000."""
from contextlib import contextmanager
from datetime import datetime
from http.client import HTTPConnection
import json
from pathlib import Path
import sqlite3
import subprocess
import sys
import tempfile
import time


def request(port, path, status=200, data=None, token=None):
    connection = HTTPConnection("127.0.0.1", port, timeout=4)
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    try:
        connection.request("POST" if data else "GET", path,
                           json.dumps(data) if data else None, headers)
        response = connection.getresponse()
        body = response.read()
        assert response.status == status, (path, response.status, body)
        return json.loads(body)
    finally:
        connection.close()


@contextmanager
def running(executable, port, directory):
    process = subprocess.Popen([executable, str(port)], cwd=directory)
    try:
        for _ in range(100):
            if process.poll() is not None:
                raise RuntimeError(f"{executable} exited early")
            try:
                if port == menu:
                    connection = HTTPConnection("127.0.0.1", port, timeout=4)
                    connection.request("GET", "/")
                    assert connection.getresponse().read() == b"Menu"
                    connection.close()
                else:
                    request(port, "/services" if port == registry else "/session",
                            200 if port == registry else 401)
                break
            except ConnectionRefusedError:
                time.sleep(.05)
        else:
            raise TimeoutError(executable)
        yield
    finally:
        process.terminate()
        assert process.wait(timeout=5) == 0


registry, identity, menu = 18000, 18002, 18001
credentials = {"username": "María", "password": "clave de prueba"}
with tempfile.TemporaryDirectory() as directory, running(sys.argv[1], registry, directory):
    request(registry, "/services/identity", 404)
    service = {"name": "demo", "ip": "127.0.0.1", "port": 8100}
    request(registry, "/services", 400, service)
    request(registry, "/services", 400, service | {"is_game": "true"})
    service["is_game"] = True
    request(registry, "/services", 400, service | {"port": 65536})
    request(registry, "/services", 400, service | {"ip": "invalid"})
    for port in (8100, 8101):
        service["port"] = port
        request(registry, "/services", 200, service)
        assert request(registry, "/services/demo") == service
    web = Path(directory, "services/menu/web/dist")
    web.mkdir(parents=True)
    (web / "index.html").write_text("Menu")
    with running(sys.argv[2], identity, directory), running(sys.argv[3], menu, directory):
        for _ in range(100):
            if len(request(registry, "/services")) == 3:
                break
            time.sleep(.05)
        assert request(registry, "/services/identity")["port"] == identity
        assert request(registry, "/services/identity")["is_game"] is False
        assert request(registry, "/services/menu")["is_game"] is False
        assert request(menu, "/config.json")["registry"].endswith(f":{registry}")
        for path, method, header in [("/login", "POST", "content-type"),
                                     ("/register", "POST", "content-type"),
                                     ("/session", "GET", "authorization")]:
            connection = HTTPConnection("127.0.0.1", identity, timeout=4)
            connection.request("OPTIONS", path, headers={
                "Origin": f"http://127.0.0.1:{menu}",
                "Access-Control-Request-Method": method,
                "Access-Control-Request-Headers": header,
            })
            response = connection.getresponse()
            assert response.status == 200
            assert response.getheader("Access-Control-Allow-Origin") == "*"
            assert method in response.getheader("Access-Control-Allow-Methods")
            assert header in response.getheader("Access-Control-Allow-Headers").lower()
            connection.close()
        request(identity, "/register", 201, credentials)
        request(identity, "/register", 409, credentials)
        request(identity, "/login", 401, credentials | {"password": "incorrecta"})
        token = request(identity, "/login", 200, credentials)["token"]
        assert request(identity, "/session", token=token)["username"] == "María"
        request(identity, "/session", 401, token="0" * 64)
    db = sqlite3.connect(f"{directory}/accounts.sqlite3")
    [(encoded, created)] = db.execute("SELECT password_hash, created_at FROM users")
    db.close()
    assert encoded.startswith("$argon2id$")
    datetime.strptime(created, "%Y-%m-%d %H:%M:%S")
    with running(sys.argv[2], identity, directory):
        request(identity, "/session", 401, token=token)
        assert request(identity, "/login", 200, credentials)["token"] != token

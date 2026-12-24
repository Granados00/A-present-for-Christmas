from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import webbrowser
import os

PORT = 8000

os.chdir(os.path.dirname(os.path.abspath(__file__)))

server = ThreadingHTTPServer(
    ("127.0.0.1", PORT),
    SimpleHTTPRequestHandler
)

url = f"http://127.0.0.1:{PORT}"

print("A Christmas Wish está iniciando...")
print(f"Abre: {url}")
print("Presiona CTRL + C para detener el servidor.")

webbrowser.open(url)

try:
    server.serve_forever()
except KeyboardInterrupt:
    print("\nServidor detenido.")
    server.server_close()
"""Preview the portfolio locally with the same clean page URLs as GitHub Pages."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class PortfolioHandler(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        target = Path(super().translate_path(path))
        if target.name in ('projects', 'case-studies', 'experience', 'skills') and target.with_suffix('.html').is_file():
            return str(target.with_suffix('.html'))
        return str(target)


if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1', 8000), PortfolioHandler) as server:
        print('Preview at http://127.0.0.1:8000/')
        server.serve_forever()

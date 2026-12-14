# Points Compass

A small local web app for searching Virgin Atlantic reward seat points and reported cash taxes/fees across Economy, Premium and Upper Class. It can estimate how a Flying Club reward voucher may affect a new points booking.

## Run locally

Requirements: Python 3.9 or newer. The server uses only the Python standard library.

1. Download or clone this repository.
2. Open a terminal in this folder.
3. Run `python3 server.py`.
4. Open <http://127.0.0.1:8767/app.html> in a browser.

On macOS, you can also double-click `run.command`. If macOS blocks it, right-click the file and choose **Open**.

The browser app sends searches to the local Python server. The server queries Virgin Atlantic's Reward Seat Finder and caches route results in memory for five minutes. It does not include Virgin account login details, credentials, or a database. Voucher estimates are informational; confirm availability and final points/cash amounts with Virgin Atlantic.

## Continue in another GitHub account

Clone the repository in the other account's coding environment, or invite that account as a collaborator to a private repository. A public repository can be cloned by anyone. The local app itself is not hosted by GitHub Pages because it needs the Python server to query Virgin's data.

## Project files

- `app.html`, `app.css`, `app.js`: interface and browser behavior
- `server.py`: local server and Virgin reward availability requests
- `run.command`: macOS launcher

# Episcopal Bulletin Maker for Windows and Mac
An Electron shell around `../page`. `src/main.js` serves the page from inside the program and keeps bulletins and pictures in the user's data folder. `src/desktop.js` stands in for the claude.ai services.
1. `npm i`, then `node build-page.js ../page` (copies the page to `src/page`, swaps web links for local files, collects licenses).
2. Windows: `npx electron-builder --win --dir --config builder.json`, list the files into `out/uninstall-files.nsh` (Delete and RMDir lines), then `makensis installer.nsi` and rename `setup-new.exe`.
3. Mac: `npx electron-packager src "Episcopal Bulletin Maker" --platform=darwin --arch=arm64,x64 --electron-version=45.8.2 --asar --icon=build/icon.icns`, then `rcodesign sign` each .app (ad hoc) and `zip -qry`.
4. Test: start with `--remote-debugging-port=9301` and `BULLETIN_DATA`/`BULLETIN_SAVE` set to scratch folders, then `node test.js 9301 first`.
Not signed with a paid Windows or Apple certificate, so both systems warn on first opening. Raise the version in `src/package.json` and `installer.nsi` for each release.

## One-file version
`node build-onefile.js "Episcopal Bulletin Maker.html"` packs `src/page` into one HTML file; bulletins and pictures are kept in the browser (IndexedDB). 

## All at once
`build-all.sh` does steps 1 to 3, the one-file version and the zips, then unpacks them for testing (edit its paths and version). Raise the version in `src/package.json`, `installer.nsi`, `READ ME FIRST.txt` and the User-Agent in `src/main.js`.

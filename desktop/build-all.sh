# Usage: V=1.4.1 PAGE=<folder of the page> RCODESIGN=<path to rcodesign> bash build-all.sh   (after npm i, from this folder)
set -e; cd "$(dirname "$0")"; R=$RCODESIGN; W=$PWD/out/Episcopal-Bulletin-Maker; mkdir -p out /tmp/w
node build-page.js "$PAGE"; node build-onefile.js "$PWD/out/Episcopal Bulletin Maker.html"; rm -rf out/win-unpacked mac; rm -f $W-*$V.zip
npx electron-builder --win --dir --config builder.json > /tmp/w/b1.log 2>&1 & a=$!
npx electron-packager src "Episcopal Bulletin Maker" --platform=darwin --arch=arm64,x64 --electron-version=45.8.2 --asar --icon=build/icon.icns --app-bundle-id=app.bulletinmaker.episcopal --extend-info=build/info.plist --out=mac --overwrite > /tmp/w/b2.log 2>&1 & b=$!
wait $a; wait $b
for a in arm64 x64; do $R sign -e build/ent.plist "mac/Episcopal Bulletin Maker-darwin-$a/Episcopal Bulletin Maker.app" > /tmp/w/sign-$a.log 2>&1; done
P="/tmp/pkgwin/Episcopal Bulletin Maker"; rm -rf /tmp/pkgwin; mkdir -p /tmp/pkgwin; cp -r out/win-unpacked "$P"; cp "READ ME FIRST.txt" "$P/READ ME FIRST.txt"
(cd /tmp/pkgwin && zip -qr9 $W-Windows-$V.zip "Episcopal Bulletin Maker") & (cd "mac/Episcopal Bulletin Maker-darwin-arm64" && zip -qry $W-Mac-Apple-chip-$V.zip "Episcopal Bulletin Maker.app") & (cd "mac/Episcopal Bulletin Maker-darwin-x64" && zip -qry $W-Mac-Intel-$V.zip "Episcopal Bulletin Maker.app") & (cd out && zip -q9 $W-One-File-$V.zip "Episcopal Bulletin Maker.html") & wait
rm -rf /tmp/unpacked; mkdir -p /tmp/unpacked; unzip -q $W-Windows-$V.zip -d /tmp/unpacked/win; unzip -q $W-Mac-Apple-chip-$V.zip -d /tmp/unpacked/arm; unzip -q $W-Mac-Intel-$V.zip -d /tmp/unpacked/intel; unzip -q $W-One-File-$V.zip -d /tmp/unpacked/one
for k in win arm intel; do npx asar extract "$(find /tmp/unpacked/$k -name app.asar)" /tmp/unpacked/app-$k; diff -rq src /tmp/unpacked/app-$k || true; done; ls -la out/*$V.zip | cat

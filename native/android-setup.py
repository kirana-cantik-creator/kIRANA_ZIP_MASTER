import pathlib, shutil
base = pathlib.Path('android/app/src/main')
java = base / 'java/com/kiranacantik/zipmaster'
shutil.copy('native/PenyimpananPlugin.java', java)
(java / 'MainActivity.java').write_text('''package com.kiranacantik.zipmaster;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
public class MainActivity extends BridgeActivity {
  @Override public void onCreate(Bundle s) { registerPlugin(PenyimpananPlugin.class); super.onCreate(s); }
}
''')
m = base / 'AndroidManifest.xml'
s = m.read_text()
if 'MANAGE_EXTERNAL_STORAGE' not in s:
    perms = ''.join(f'<uses-permission android:name="android.permission.{p}" />\n    ' for p in ('MANAGE_EXTERNAL_STORAGE', 'READ_EXTERNAL_STORAGE', 'WRITE_EXTERNAL_STORAGE'))
    s = s.replace('<application', perms + '<application android:requestLegacyExternalStorage="true"', 1)
    m.write_text(s)

import re
v = re.search(r"'([\d.]+)'", pathlib.Path('version.js').read_text()).group(1)
a, b, c = map(int, v.split('.'))
g = pathlib.Path('android/app/build.gradle')
s = re.sub(r'versionCode \d+', f'versionCode {a*10000+b*100+c}', g.read_text())
g.write_text(re.sub(r'versionName "[^"]*"', f'versionName "{v}"', s))

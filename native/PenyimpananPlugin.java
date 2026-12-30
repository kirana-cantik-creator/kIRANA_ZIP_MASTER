package com.kiranacantik.zipmaster;

import android.Manifest;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.Settings;
import android.util.Base64;
import com.getcapacitor.*;
import com.getcapacitor.annotation.*;
import java.io.*;

@CapacitorPlugin(name = "Penyimpanan", permissions = { @Permission(alias = "rw", strings = { Manifest.permission.READ_EXTERNAL_STORAGE, Manifest.permission.WRITE_EXTERNAL_STORAGE }) })
public class PenyimpananPlugin extends Plugin {
    private File file(PluginCall c) throws IOException {
        File root = Environment.getExternalStorageDirectory().getCanonicalFile();
        File f = new File(root, c.getString("path", "")).getCanonicalFile();
        if (!f.equals(root) && !f.getPath().startsWith(root.getPath() + "/")) throw new IOException("Path ditolak");
        return f;
    }
    @PluginMethod public void access(PluginCall c) {
        if (Build.VERSION.SDK_INT >= 30) {
            boolean ok = Environment.isExternalStorageManager();
            if (!ok) getActivity().startActivity(new Intent(Settings.ACTION_MANAGE_APP_ALL_FILES_ACCESS_PERMISSION, Uri.parse("package:" + getContext().getPackageName())));
            c.resolve(new JSObject().put("ok", ok));
        } else requestPermissionForAlias("rw", c, "done");
    }
    @PermissionCallback private void done(PluginCall c) {
        c.resolve(new JSObject().put("ok", getPermissionState("rw") == PermissionState.GRANTED));
    }
    @PluginMethod public void list(PluginCall c) {
        try {
            File[] all = file(c).listFiles();
            if (all == null) { c.reject("Folder tidak bisa dibaca. Berikan izin akses."); return; }
            JSArray a = new JSArray();
            for (File f : all) a.put(new JSObject().put("name", f.getName()).put("dir", f.isDirectory()).put("size", f.length()));
            c.resolve(new JSObject().put("items", a));
        } catch (Exception e) { c.reject(e.getMessage()); }
    }
    @PluginMethod public void exists(PluginCall c) {
        try { c.resolve(new JSObject().put("ok", file(c).exists())); } catch (Exception e) { c.reject(e.getMessage()); }
    }
    @PluginMethod public void read(PluginCall c) {
        try (RandomAccessFile r = new RandomAccessFile(file(c), "r")) {
            r.seek(c.getData().getLong("offset"));
            byte[] b = new byte[786432];
            int n = r.read(b);
            c.resolve(new JSObject().put("data", n < 0 ? "" : Base64.encodeToString(b, 0, n, Base64.NO_WRAP)));
        } catch (Exception e) { c.reject(e.getMessage()); }
    }
    @PluginMethod public void write(PluginCall c) {
        try {
            File f = file(c);
            f.getParentFile().mkdirs();
            try (FileOutputStream o = new FileOutputStream(f, c.getBoolean("append", false))) {
                o.write(Base64.decode(c.getString("data", ""), Base64.DEFAULT));
            }
            c.resolve();
        } catch (Exception e) { c.reject(e.getMessage()); }
    }
}

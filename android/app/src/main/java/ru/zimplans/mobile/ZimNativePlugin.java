package ru.zimplans.mobile;

import android.app.Activity;
import android.app.AlarmManager;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.Settings;
import android.util.Base64;
import android.webkit.MimeTypeMap;

import androidx.biometric.BiometricManager;
import androidx.biometric.BiometricPrompt;
import androidx.core.content.ContextCompat;
import androidx.core.content.FileProvider;
import androidx.fragment.app.FragmentActivity;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.util.concurrent.Executor;

@CapacitorPlugin(name = "ZimNative")
public class ZimNativePlugin extends Plugin {

    private static final String CX = "com.cxinventor.file.explorer";
    private static final String DIR_NAME = "ZimPlans";

    /* ---------- папка хранения ---------- */

    private boolean hasAllFiles() {
        if (Build.VERSION.SDK_INT >= 30) return Environment.isExternalStorageManager();
        return true;
    }

    private File baseDir() {
        File dir;
        File pub = new File(Environment.getExternalStorageDirectory(), DIR_NAME);
        if (hasAllFiles() && (pub.exists() || pub.mkdirs())) {
            dir = pub;
        } else {
            dir = new File(getContext().getExternalFilesDir(null), DIR_NAME);
            if (!dir.exists()) dir.mkdirs();
        }
        return dir;
    }

    private static String safeName(String name) {
        String s = (name == null || name.trim().isEmpty()) ? "file" : name.trim();
        s = s.replaceAll("[\\\\/:*?\"<>|\\r\\n\\t]", "_");
        if (s.length() > 120) {
            int dot = s.lastIndexOf('.');
            String ext = dot > 0 ? s.substring(dot) : "";
            s = s.substring(0, 120 - ext.length()) + ext;
        }
        return s;
    }

    private static String guessMime(String name) {
        int dot = name.lastIndexOf('.');
        if (dot < 0) return "application/octet-stream";
        String ext = name.substring(dot + 1).toLowerCase();
        String m = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
        return m == null ? "application/octet-stream" : m;
    }

    /* ---------- файлы ---------- */

    @PluginMethod
    public void saveFile(PluginCall call) {
        String name = call.getString("name", "file");
        String b64 = call.getString("base64");
        String sub = call.getString("sub", "files");
        if (b64 == null) { call.reject("Нет данных файла"); return; }
        try {
            int comma = b64.indexOf(',');
            if (b64.startsWith("data:") && comma > 0) b64 = b64.substring(comma + 1);
            byte[] bytes = Base64.decode(b64, Base64.DEFAULT);
            File dir = baseDir();
            if (sub != null && !sub.trim().isEmpty()) {
                dir = new File(dir, sub.trim());
                if (!dir.exists()) dir.mkdirs();
            }
            String safe = safeName(name);
            File f = new File(dir, safe);
            String base = safe, ext = "";
            int dot = safe.lastIndexOf('.');
            if (dot > 0) { base = safe.substring(0, dot); ext = safe.substring(dot); }
            int n = 1;
            while (f.exists()) { f = new File(dir, base + " (" + (n++) + ")" + ext); }
            FileOutputStream out = new FileOutputStream(f);
            out.write(bytes);
            out.flush();
            out.close();
            JSObject r = new JSObject();
            r.put("path", f.getAbsolutePath());
            r.put("name", f.getName());
            r.put("size", f.length());
            call.resolve(r);
        } catch (Exception e) {
            call.reject("Не удалось сохранить: " + e.getMessage());
        }
    }

    @PluginMethod
    public void writeFile(PluginCall call) {
        String path = call.getString("path");
        String b64 = call.getString("base64");
        if (path == null || b64 == null) { call.reject("Нет пути или данных"); return; }
        try {
            int comma = b64.indexOf(',');
            if (b64.startsWith("data:") && comma > 0) b64 = b64.substring(comma + 1);
            byte[] bytes = Base64.decode(b64, Base64.DEFAULT);
            File f = new File(path);
            File parent = f.getParentFile();
            if (parent != null && !parent.exists()) parent.mkdirs();
            FileOutputStream out = new FileOutputStream(f, false);
            out.write(bytes);
            out.flush();
            out.close();
            JSObject r = new JSObject();
            r.put("path", f.getAbsolutePath());
            r.put("size", f.length());
            call.resolve(r);
        } catch (Exception e) {
            call.reject("Не удалось записать: " + e.getMessage());
        }
    }

    @PluginMethod
    public void moveFile(PluginCall call) {
        String from = call.getString("from");
        String to = call.getString("to");
        if (from == null || to == null) { call.reject("Нет путей"); return; }
        try {
            File src = new File(from);
            if (!src.exists()) { call.reject("Файл не найден"); return; }
            File dst = new File(to);
            File parent = dst.getParentFile();
            if (parent != null && !parent.exists()) parent.mkdirs();
            String base = dst.getName(), ext = "";
            int dot = base.lastIndexOf('.');
            if (dot > 0) { base = base.substring(0, dot); ext = base.substring(dot); }
            int n = 1;
            while (dst.exists()) { dst = new File(dst.getParentFile(), base + " (" + (n++) + ")" + ext); }
            if (!src.renameTo(dst)) {
                FileInputStream in = new FileInputStream(src);
                FileOutputStream out = new FileOutputStream(dst);
                byte[] buf = new byte[8192];
                int len;
                while ((len = in.read(buf)) > 0) out.write(buf, 0, len);
                in.close();
                out.flush();
                out.close();
                src.delete();
            }
            JSObject r = new JSObject();
            r.put("path", dst.getAbsolutePath());
            r.put("name", dst.getName());
            r.put("size", dst.length());
            call.resolve(r);
        } catch (Exception e) {
            call.reject("Не удалось перенести: " + e.getMessage());
        }
    }

    @PluginMethod
    public void openFile(PluginCall call) {
        String path = call.getString("path");
        String mime = call.getString("mime", "");
        if (path == null) { call.reject("Нет пути"); return; }
        File f = new File(path);
        if (!f.exists()) { call.reject("Файл не найден"); return; }
        if (mime == null || mime.isEmpty()) mime = guessMime(f.getName());
        try {
            Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", f);
            try { getContext().grantUriPermission(CX, uri, Intent.FLAG_GRANT_READ_URI_PERMISSION); } catch (Exception ignored) { }

            Intent i = new Intent(Intent.ACTION_VIEW);
            i.setDataAndType(uri, mime);
            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
            i.setPackage(CX);
            try {
                getContext().startActivity(i);
            } catch (ActivityNotFoundException e) {
                Intent i2 = new Intent(Intent.ACTION_VIEW);
                i2.setDataAndType(uri, mime);
                i2.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(Intent.createChooser(i2, "Открыть с помощью"));
            }
            call.resolve();
        } catch (Exception e) {
            call.reject("Не удалось открыть: " + e.getMessage());
        }
    }

    @PluginMethod
    public void fileExists(PluginCall call) {
        String path = call.getString("path");
        File f = path == null ? null : new File(path);
        JSObject r = new JSObject();
        r.put("exists", f != null && f.exists() && f.isFile());
        call.resolve(r);
    }

    @PluginMethod
    public void readFile(PluginCall call) {
        String path = call.getString("path");
        if (path == null) { call.reject("Нет пути"); return; }
        try {
            File f = new File(path);
            if (!f.exists()) { call.reject("Файл не найден"); return; }
            FileInputStream in = new FileInputStream(f);
            ByteArrayOutputStream bos = new ByteArrayOutputStream();
            byte[] buf = new byte[8192];
            int len;
            while ((len = in.read(buf)) > 0) bos.write(buf, 0, len);
            in.close();
            JSObject r = new JSObject();
            r.put("base64", Base64.encodeToString(bos.toByteArray(), Base64.NO_WRAP));
            r.put("size", f.length());
            r.put("name", f.getName());
            call.resolve(r);
        } catch (Exception e) {
            call.reject("Не удалось прочитать: " + e.getMessage());
        }
    }

    @PluginMethod
    public void deleteFile(PluginCall call) {
        String path = call.getString("path");
        if (path == null) { call.resolve(); return; }
        try {
            File f = new File(path);
            if (f.exists()) f.delete();
        } catch (Exception ignored) { }
        call.resolve();
    }

    @PluginMethod
    public void storageState(PluginCall call) {
        JSObject r = new JSObject();
        r.put("allFiles", hasAllFiles());
        r.put("dir", baseDir().getAbsolutePath());
        r.put("sdk", Build.VERSION.SDK_INT);
        call.resolve(r);
    }

    @PluginMethod
    public void requestAllFiles(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 30) {
            try {
                Intent i = new Intent(Settings.ACTION_MANAGE_APP_ALL_FILES_ACCESS_PERMISSION);
                i.setData(Uri.parse("package:" + getContext().getPackageName()));
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(i);
            } catch (Exception e) {
                try {
                    Intent i = new Intent(Settings.ACTION_MANAGE_ALL_FILES_ACCESS_PERMISSION);
                    i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    getContext().startActivity(i);
                } catch (Exception ignored) { }
            }
        }
        call.resolve();
    }

    /* ---------- биометрия ---------- */

    @PluginMethod
    public void biometricAvailable(PluginCall call) {
        JSObject r = new JSObject();
        try {
            BiometricManager bm = BiometricManager.from(getContext());
            int can = bm.canAuthenticate(BiometricManager.Authenticators.BIOMETRIC_WEAK);
            r.put("available", can == BiometricManager.BIOMETRIC_SUCCESS);
            r.put("reason", can);
        } catch (Exception e) {
            r.put("available", false);
            r.put("reason", -1);
        }
        call.resolve(r);
    }

    private BiometricPrompt prompt;

    /* ---------- состояние сессии (переживает убийство процесса) ---------- */

    private SharedPreferences prefs() {
        return getContext().getSharedPreferences("zim_session", Context.MODE_PRIVATE);
    }

    @PluginMethod
    public void sessionSet(PluginCall call) {
        String lock = call.getString("lock", "");
        Long seen = call.getLong("seen");
        try {
            SharedPreferences.Editor e = prefs().edit();
            e.putString("lock", lock == null ? "" : lock);
            if (seen != null) e.putLong("seen", seen);
            e.commit(); /* синхронно — данные на диске сразу */
            call.resolve();
        } catch (Exception ex) {
            call.reject("Не удалось сохранить состояние: " + ex.getMessage());
        }
    }

    @PluginMethod
    public void sessionGet(PluginCall call) {
        try {
            SharedPreferences p = prefs();
            JSObject r = new JSObject();
            r.put("lock", p.getString("lock", ""));
            r.put("seen", p.getLong("seen", 0));
            call.resolve(r);
        } catch (Exception ex) {
            call.reject("Не удалось прочитать состояние: " + ex.getMessage());
        }
    }

    @PluginMethod
    public void biometricAuth(PluginCall call) {
        final PluginCall c = call;
        Activity act = getActivity();
        if (!(act instanceof FragmentActivity)) { c.reject("Нет активности"); return; }
        final FragmentActivity fa = (FragmentActivity) act;
        /* BiometricPrompt обязательно запускать в UI-потоке, иначе падает сразу */
        fa.runOnUiThread(() -> {
            try {
                final Executor ex = ContextCompat.getMainExecutor(getContext());
                prompt = new BiometricPrompt(fa, ex, new BiometricPrompt.AuthenticationCallback() {
                    @Override
                    public void onAuthenticationSucceeded(BiometricPrompt.AuthenticationResult result) {
                        JSObject r = new JSObject();
                        r.put("ok", true);
                        c.resolve(r);
                    }

                    @Override
                    public void onAuthenticationError(int code, CharSequence errString) {
                        JSObject r = new JSObject();
                        r.put("ok", false);
                        r.put("code", code);
                        /* отмена пользователем — не ошибка */
                        boolean cancel = code == BiometricPrompt.ERROR_USER_CANCELED
                                || code == BiometricPrompt.ERROR_NEGATIVE_BUTTON
                                || code == BiometricPrompt.ERROR_CANCELED;
                        r.put("cancel", cancel);
                        r.put("error", errString == null ? "" : errString.toString());
                        c.resolve(r);
                    }
                });
                BiometricPrompt.PromptInfo info = new BiometricPrompt.PromptInfo.Builder()
                        .setTitle(c.getString("title", "Вход в Zim Plans"))
                        .setSubtitle(c.getString("subtitle", "Приложи палец"))
                        .setNegativeButtonText("Отмена")
                        .setAllowedAuthenticators(BiometricManager.Authenticators.BIOMETRIC_WEAK)
                        .build();
                prompt.authenticate(info);
            } catch (Exception e) {
                c.reject("Биометрия недоступна: " + e.getMessage());
            }
        });
    }

    /* ---------- надёжные напоминания через setAlarmClock ----------
       Обычные exact-будильники прошивки вроде Infinix держат до открытия
       приложения. setAlarmClock считается пользовательским будильником
       и срабатывает всегда. */

    private PendingIntent alarmPi(int id, String title, String body) {
        Intent i = new Intent(getContext(), ZimAlarmReceiver.class);
        i.putExtra("id", id);
        i.putExtra("title", title);
        i.putExtra("body", body);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getBroadcast(getContext(), id, i, flags);
    }

    private SharedPreferences alarmPrefs() {
        return getContext().getSharedPreferences(ZimAlarmReceiver.PREFS, Context.MODE_PRIVATE);
    }

    @PluginMethod
    public void scheduleAlarm(PluginCall call) {
        try {
            int id = call.getInt("id", 1);
            long at = call.getLong("at", 0L);
            String title = call.getString("title", "Zim Plans");
            String body = call.getString("body", "Напоминание");
            if (at <= System.currentTimeMillis()) { call.reject("Время уже прошло"); return; }
            Context ctx = getContext();
            AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
            if (am == null) { call.reject("Нет AlarmManager"); return; }

            Intent open = new Intent(ctx, MainActivity.class);
            open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            int pflags = PendingIntent.FLAG_UPDATE_CURRENT;
            if (Build.VERSION.SDK_INT >= 23) pflags |= PendingIntent.FLAG_IMMUTABLE;
            PendingIntent show = PendingIntent.getActivity(ctx, id, open, pflags);

            am.setAlarmClock(new AlarmManager.AlarmClockInfo(at, show), alarmPi(id, title, body));
            alarmPrefs().edit().putString(String.valueOf(id), at + "\u0001" + body).apply();
            call.resolve();
        } catch (Exception e) {
            call.reject("Будильник не поставился: " + e.getMessage());
        }
    }

    @PluginMethod
    public void cancelAlarm(PluginCall call) {
        try {
            int id = call.getInt("id", 1);
            Context ctx = getContext();
            AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
            if (am != null) am.cancel(alarmPi(id, "", ""));
            NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm != null) nm.cancel(id);
            alarmPrefs().edit().remove(String.valueOf(id)).apply();
            call.resolve();
        } catch (Exception e) {
            call.reject(e.getMessage());
        }
    }

    /* реестр поставленных будильников — для чистки мусора и диагностики */
    @PluginMethod
    public void pendingAlarms(PluginCall call) {
        JSObject r = new JSObject();
        JSArray arr = new JSArray();
        long now = System.currentTimeMillis();
        try {
            SharedPreferences sp = alarmPrefs();
            SharedPreferences.Editor ed = sp.edit();
            for (java.util.Map.Entry<String, ?> e : sp.getAll().entrySet()) {
                String key = e.getKey();
                if (key == null || !key.matches("\\d+")) continue;
                String v = String.valueOf(e.getValue());
                int sep = v.indexOf('\u0001');
                long at = 0L;
                String body = v;
                try {
                    if (sep > 0) { at = Long.parseLong(v.substring(0, sep)); body = v.substring(sep + 1); }
                    else at = Long.parseLong(v);
                } catch (Exception ignored) { }
                if (at < now - 60000L) { ed.remove(key); continue; }
                JSObject o = new JSObject();
                o.put("id", Integer.parseInt(key));
                o.put("at", at);
                o.put("body", body);
                arr.put(o);
            }
            ed.apply();
        } catch (Exception ignored) { }
        r.put("alarms", arr);
        call.resolve(r);
    }

    /* ---------- защитный сервис (держит будильники живыми) ---------- */

    @PluginMethod
    public void startKeepAlive(PluginCall call) {
        try {
            Context ctx = getContext();
            ZimKeepAliveService.setWanted(ctx, true);
            ZimKeepAliveService.start(ctx);
            call.resolve();
        } catch (Exception e) { call.reject(e.getMessage()); }
    }

    @PluginMethod
    public void stopKeepAlive(PluginCall call) {
        try {
            Context ctx = getContext();
            ZimKeepAliveService.setWanted(ctx, false);
            ZimKeepAliveService.stop(ctx);
            call.resolve();
        } catch (Exception e) { call.reject(e.getMessage()); }
    }

    @PluginMethod
    public void keepAliveState(PluginCall call) {
        JSObject r = new JSObject();
        r.put("on", ZimKeepAliveService.wanted(getContext()));
        call.resolve(r);
    }
}

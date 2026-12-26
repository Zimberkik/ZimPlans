package ru.zimplans.mobile;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import java.util.Map;

/**
 * Показывает напоминание Zim Plans, когда срабатывает будильник.
 * Ставится через AlarmManager.setAlarmClock — такие будильники не замораживаются
 * агрессивными прошивками (Infinix/Transsion, Xiaomi и т.п.).
 */
public class ZimAlarmReceiver extends BroadcastReceiver {

    public static final String CHANNEL_ID = "zim-events";
    public static final String PREFS = "zim_alarms";

    /* ---------- общие помощники ---------- */

    static int piFlags() {
        int f = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) f |= PendingIntent.FLAG_IMMUTABLE;
        return f;
    }

    static PendingIntent broadcastPi(Context ctx, int id, String title, String body) {
        Intent i = new Intent(ctx, ZimAlarmReceiver.class);
        i.putExtra("id", id);
        i.putExtra("title", title);
        i.putExtra("body", body);
        return PendingIntent.getBroadcast(ctx, id, i, piFlags());
    }

    static PendingIntent showPi(Context ctx, int id) {
        Intent open = new Intent(ctx, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(ctx, id, open, piFlags());
    }

    static void arm(Context ctx, int id, long at, String title, String body) {
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        am.setAlarmClock(new AlarmManager.AlarmClockInfo(at, showPi(ctx, id)), broadcastPi(ctx, id, title, body));
    }

    static void post(Context ctx, int id, String title, String body) {
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = nm.getNotificationChannel(CHANNEL_ID);
            if (ch == null) {
                ch = new NotificationChannel(CHANNEL_ID, "Напоминания Zim Plans", NotificationManager.IMPORTANCE_HIGH);
                ch.setDescription("Напоминания из заметок и событий");
                ch.enableVibration(true);
                nm.createNotificationChannel(ch);
            }
        }
        Notification.Builder b = Build.VERSION.SDK_INT >= 26
                ? new Notification.Builder(ctx, CHANNEL_ID)
                : new Notification.Builder(ctx);
        b.setContentTitle(title == null || title.isEmpty() ? "Zim Plans" : title)
                .setContentText(body == null || body.isEmpty() ? "Напоминание" : body)
                .setStyle(new Notification.BigTextStyle().bigText(body == null ? "Напоминание" : body))
                .setAutoCancel(true)
                .setContentIntent(showPi(ctx, id))
                .setWhen(System.currentTimeMillis())
                .setShowWhen(true);
        try { b.setSmallIcon(ctx.getApplicationInfo().icon); } catch (Exception ignored) { }
        try { nm.notify(id, b.build()); } catch (Exception ignored) { }
    }

    /** Переставить все будильники из реестра (после перезагрузки/обновления). */
    public static void rearmAll(Context ctx) {
        try {
            SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
            SharedPreferences.Editor ed = sp.edit();
            long now = System.currentTimeMillis();
            for (Map.Entry<String, ?> e : sp.getAll().entrySet()) {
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
                if (at <= now) { ed.remove(key); continue; }
                try { arm(ctx, Integer.parseInt(key), at, "Zim Plans", body); } catch (Exception ignored) { }
            }
            ed.apply();
        } catch (Exception ignored) { }
    }

    @Override
    public void onReceive(Context ctx, Intent intent) {
        int id = intent.getIntExtra("id", 1);
        String title = intent.getStringExtra("title");
        String body = intent.getStringExtra("body");
        if (title == null || title.isEmpty()) title = "Zim Plans";
        if (body == null || body.isEmpty()) body = "Напоминание";

        /* будильник отработал — убираем из реестра */
        try {
            SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
            sp.edit().remove(String.valueOf(id)).apply();
        } catch (Exception ignored) { }

        post(ctx, id, title, body);
    }
}

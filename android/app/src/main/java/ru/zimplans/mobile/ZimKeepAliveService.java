package ru.zimplans.mobile;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import android.os.IBinder;

/**
 * Держит приложение живым, чтобы прошивка (Infinix/XOS и подобные) не съедала
 * будильники напоминаний. Работает как «защищённое» приложение будильника:
 * висит в фоне с тихим постоянным уведомлением, перезапускается, если систему
 * прибила задачу.
 */
public class ZimKeepAliveService extends Service {

    public static final String CHANNEL_ID = "zim-service";
    public static final int NOTIF_ID = 990001;
    public static final String PREFS = "zim_alarms";
    public static final String KEY_ON = "keepalive";

    public static void start(Context ctx) {
        try {
            Intent i = new Intent(ctx, ZimKeepAliveService.class);
            if (Build.VERSION.SDK_INT >= 26) ctx.startForegroundService(i);
            else ctx.startService(i);
        } catch (Exception ignored) { }
    }

    public static void stop(Context ctx) {
        try { ctx.stopService(new Intent(ctx, ZimKeepAliveService.class)); } catch (Exception ignored) { }
    }

    public static boolean wanted(Context ctx) {
        try {
            return ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getBoolean(KEY_ON, false);
        } catch (Exception e) { return false; }
    }

    public static void setWanted(Context ctx, boolean on) {
        try {
            SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
            sp.edit().putBoolean(KEY_ON, on).apply();
        } catch (Exception ignored) { }
    }

    private Notification build() {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm != null && nm.getNotificationChannel(CHANNEL_ID) == null) {
                NotificationChannel ch = new NotificationChannel(CHANNEL_ID, "Напоминания активны", NotificationManager.IMPORTANCE_MIN);
                ch.setDescription("Тихая плашка, чтобы будильники не терялись");
                ch.setShowBadge(false);
                nm.createNotificationChannel(ch);
            }
        }
        Intent open = new Intent(this, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        int pflags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) pflags |= PendingIntent.FLAG_IMMUTABLE;
        PendingIntent pi = PendingIntent.getActivity(this, NOTIF_ID, open, pflags);

        Notification.Builder b = Build.VERSION.SDK_INT >= 26
                ? new Notification.Builder(this, CHANNEL_ID)
                : new Notification.Builder(this);
        b.setContentTitle("Напоминания Zim Plans активны")
                .setContentText("Будильники сработают даже с закрытым приложением")
                .setOngoing(true)
                .setShowWhen(false)
                .setContentIntent(pi);
        try { b.setSmallIcon(getApplicationInfo().icon); } catch (Exception ignored) { }
        return b.build();
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        try { startForeground(NOTIF_ID, build()); } catch (Exception ignored) { }
        return START_STICKY;
    }

    @Override
    public void onTaskRemoved(Intent rootIntent) {
        /* пользователь свайпнул приложение из недавних — поднимаемся обратно */
        super.onTaskRemoved(rootIntent);
        if (wanted(this)) {
            try { startForeground(NOTIF_ID, build()); } catch (Exception ignored) { }
            ZimAlarmReceiver.rearmAll(this);
        }
    }

    @Override
    public IBinder onBind(Intent intent) { return null; }
}

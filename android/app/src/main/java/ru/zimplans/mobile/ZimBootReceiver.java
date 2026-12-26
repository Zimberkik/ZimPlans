package ru.zimplans.mobile;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/**
 * После перезагрузки телефона или обновления приложения система забывает
 * будильники — ставим их заново из реестра и поднимаем защитный сервис.
 */
public class ZimBootReceiver extends BroadcastReceiver {

    @Override
    public void onReceive(Context ctx, Intent intent) {
        String a = intent == null ? null : intent.getAction();
        if (a == null) return;
        boolean boot = a.equals(Intent.ACTION_BOOT_COMPLETED)
                || a.equals("android.intent.action.QUICKBOOT_POWERON")
                || a.equals("com.htc.intent.action.QUICKBOOT_POWERON")
                || a.equals(Intent.ACTION_MY_PACKAGE_REPLACED);
        if (!boot) return;
        try { ZimAlarmReceiver.rearmAll(ctx); } catch (Exception ignored) { }
        try {
            if (ZimKeepAliveService.wanted(ctx)) ZimKeepAliveService.start(ctx);
        } catch (Exception ignored) { }
    }
}

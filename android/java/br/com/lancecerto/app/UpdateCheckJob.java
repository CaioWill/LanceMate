/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import android.app.job.JobParameters;
import android.app.job.JobService;

/** Once a day, with a network: is there a new version? It only tells the player; nothing is downloaded here. */
public final class UpdateCheckJob extends JobService {
    private volatile Thread worker;

    @Override
    public boolean onStartJob(JobParameters parameters) {
        Thread check = new Thread(() -> {
            String version = AndroidUpdates.newVersion(getApplicationContext());
            if (worker != Thread.currentThread()) return;
            if (version != null) Notifier.updateFound(getApplicationContext(), version);
            jobFinished(parameters, false);
        }, "lance-update-daily");
        worker = check;
        check.start();
        return true;
    }

    @Override
    public boolean onStopJob(JobParameters parameters) {
        worker = null;
        return false;
    }
}

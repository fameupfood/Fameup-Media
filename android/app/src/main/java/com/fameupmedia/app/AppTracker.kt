
package com.fameupmedia.app

import android.content.Context
import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.SetOptions
import java.util.UUID

object AppTracker {
    private const val PREFS_NAME = "fameup_analytics"
    private const val KEY_DEVICE_ID = "device_id"
    private const val COLLECTION = "app_installs"

    /**
     * Tracks app open event.
     * Generates a unique Device ID on first run.
     * Updates Firestore with install date (if new) and last active timestamp.
     */
    fun trackAppOpen(context: Context) {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        var deviceId = prefs.getString(KEY_DEVICE_ID, null)
        val isFirstRun = deviceId == null

        // 1. Generate & Save ID if missing (First Install)
        if (isFirstRun) {
            deviceId = UUID.randomUUID().toString()
            prefs.edit().putString(KEY_DEVICE_ID, deviceId).apply()
        }

        if (deviceId == null) return

        // 2. Prepare Data
        val updateData = hashMapOf<String, Any>(
            "deviceId" to deviceId,
            "platform" to "android",
            "lastActiveAt" to FieldValue.serverTimestamp(),
            "appVersion" to BuildConfig.VERSION_NAME
        )

        // 3. Add First Install timestamp ONLY if new
        if (isFirstRun) {
            updateData["firstInstallAt"] = FieldValue.serverTimestamp()
        }

        // 4. Write to Firestore
        // SetOptions.merge() ensures we update fields without overwriting the whole doc
        // Firestore SDK automatically queues this if offline
        try {
            FirebaseFirestore.getInstance().collection(COLLECTION)
                .document(deviceId)
                .set(updateData, SetOptions.merge())
                .addOnFailureListener { e ->
                    e.printStackTrace()
                }
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }
}

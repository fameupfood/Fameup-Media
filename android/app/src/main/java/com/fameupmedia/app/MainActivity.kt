
package com.fameupmedia.app

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.view.View
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.RelativeLayout
import android.widget.Toast
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import java.util.UUID

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private lateinit var splashOverlay: RelativeLayout
    private var fileUploadCallback: ValueCallback<Array<Uri>>? = null

    // Launcher for file selection result
    private val fileChooserLauncher = registerForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) { result ->
        if (fileUploadCallback == null) return@registerForActivityResult

        val results: Array<Uri>? = WebChromeClient.FileChooserParams.parseResult(result.resultCode, result.data)
        fileUploadCallback?.onReceiveValue(results)
        fileUploadCallback = null
    }

    // Launcher for permission requests
    private val requestPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { permissions ->
        var isGranted = false
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            isGranted = permissions[Manifest.permission.READ_MEDIA_IMAGES] == true
        } else {
            isGranted = permissions[Manifest.permission.READ_EXTERNAL_STORAGE] == true
        }

        if (isGranted) {
            openFileChooser()
        } else {
            Toast.makeText(this, "Permission required to upload files", Toast.LENGTH_SHORT).show()
            cancelFileUpload()
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        // 1. Initialize Analytics Tracking
        AppTracker.trackAppOpen(this)

        webView = findViewById(R.id.webView)
        splashOverlay = findViewById(R.id.splashOverlay)

        setupWebView()
        
        // Load with Analytics Parameters
        val deviceId = getDeviceId()
        val appVersion = "1.0" // Match build.gradle version
        val url = "https://fameupmedia-ea1e5.web.app?deviceId=$deviceId&platform=android&appVersion=$appVersion"
        
        webView.loadUrl(url)
    }

    // Generate or retrieve persistent UUID (Legacy method kept for WebView URL)
    private fun getDeviceId(): String {
        val prefs = getSharedPreferences("fameup_analytics", Context.MODE_PRIVATE) // Using same pref file as AppTracker
        var uuid = prefs.getString("device_id", null)
        if (uuid == null) {
            uuid = UUID.randomUUID().toString()
            prefs.edit().putString("device_id", uuid).apply()
        }
        return uuid!!
    }

    private fun setupWebView() {
        val settings = webView.settings
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.allowFileAccess = true
        settings.databaseEnabled = true
        settings.mixedContentMode = WebSettings.MIXED_CONTENT_ALWAYS_ALLOW
        
        // Handle page navigation and splash screen
        webView.webViewClient = object : WebViewClient() {
            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                splashOverlay.visibility = View.GONE
            }
        }

        // Handle file inputs <input type="file">
        webView.webChromeClient = object : WebChromeClient() {
            override fun onShowFileChooser(
                webView: WebView?,
                filePathCallback: ValueCallback<Array<Uri>>?,
                fileChooserParams: FileChooserParams?
            ): Boolean {
                // Cancel any pending callback
                cancelFileUpload()
                
                fileUploadCallback = filePathCallback
                checkPermissionsAndOpenFilePicker()
                return true
            }
        }
    }

    private fun checkPermissionsAndOpenFilePicker() {
        val permission = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            Manifest.permission.READ_MEDIA_IMAGES
        } else {
            Manifest.permission.READ_EXTERNAL_STORAGE
        }

        if (ContextCompat.checkSelfPermission(this, permission) == PackageManager.PERMISSION_GRANTED) {
            openFileChooser()
        } else {
            requestPermissionLauncher.launch(arrayOf(permission))
        }
    }

    private fun openFileChooser() {
        try {
            val intent = Intent(Intent.ACTION_GET_CONTENT)
            intent.addCategory(Intent.CATEGORY_OPENABLE)
            intent.type = "image/*"
            val chooser = Intent.createChooser(intent, "Select Image")
            fileChooserLauncher.launch(chooser)
        } catch (e: Exception) {
            cancelFileUpload()
            Toast.makeText(this, "Cannot open file picker", Toast.LENGTH_SHORT).show()
        }
    }

    private fun cancelFileUpload() {
        fileUploadCallback?.onReceiveValue(null)
        fileUploadCallback = null
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        if (webView.canGoBack()) {
            webView.goBack()
        } else {
            super.onBackPressed()
        }
    }
}

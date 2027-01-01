package org.remitbridgelabs.sharepicture

import android.content.ClipData
import android.content.Intent
import android.net.Uri
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/**
 * Opens Android's share sheet with a picture and a message together (DECISIONS.md D344).
 * React Native's own Share can only send text on Android; on iPhone it does both, so this
 * exists for Android alone. `contentUri` is expo-file-system's `file.contentUri`: a file in
 * the app's cache that the chosen app may read once, and nothing else of ours.
 */
class SharePictureModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("SharePicture")

    AsyncFunction("share") { contentUri: String, message: String ->
      val picture = Uri.parse(contentUri)
      val send = Intent(Intent.ACTION_SEND).apply {
        type = "image/png"
        putExtra(Intent.EXTRA_STREAM, picture)
        putExtra(Intent.EXTRA_TEXT, message)
        // The clip is what carries the read permission through the chooser, and what it previews.
        clipData = ClipData.newRawUri(null, picture)
        addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
      }
      appContext.throwingActivity.startActivity(Intent.createChooser(send, null))
    }
  }
}

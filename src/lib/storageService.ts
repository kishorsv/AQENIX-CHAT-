import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "./firebase";

export interface VoiceUploadResult {
  downloadUrl: string;
  fileName: string;
  fileSize: string;
}

/**
 * Uploads an audio Blob to Firebase Storage under `voice_notes/{userId}/{timestamp}_{fileName}`
 * and returns the public download URL, file name, and human-readable file size.
 */
export async function uploadVoiceClipToStorage(
  audioBlob: Blob,
  userId: string = "user-me",
  customFileName?: string
): Promise<VoiceUploadResult> {
  const timestamp = Date.now();
  const extension = audioBlob.type.includes("mp4") ? "mp4" : "webm";
  const fileName = customFileName || `voice_note_${timestamp}.${extension}`;
  const filePath = `voice_notes/${userId}/${fileName}`;

  const sizeKb = Math.round(audioBlob.size / 1024);
  const fileSize = sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${Math.max(1, sizeKb)} KB`;

  try {
    const storageRef = ref(storage, filePath);
    const metadata = {
      contentType: audioBlob.type || "audio/webm",
      customMetadata: {
        userId,
        uploadedAt: new Date().toISOString(),
      },
    };

    console.log(`[Firebase Storage] Uploading audio blob (${audioBlob.size} bytes) to ${filePath}...`);
    const snapshot = await uploadBytes(storageRef, audioBlob, metadata);
    const downloadUrl = await getDownloadURL(snapshot.ref);
    console.log(`[Firebase Storage] Audio uploaded successfully:`, downloadUrl);

    return {
      downloadUrl,
      fileName,
      fileSize,
    };
  } catch (error) {
    console.warn("[Firebase Storage] Direct upload failed, falling back to local server endpoint:", error);

    // Convert Blob to base64 data URL as reliable fallback
    const base64DataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve((reader.result as string) || "");
      reader.onerror = reject;
      reader.readAsDataURL(audioBlob);
    });

    try {
      const res = await fetch("/api/audio/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          audioData: base64DataUrl,
          fileName,
          fileSize,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        return {
          downloadUrl: data.mediaUrl || base64DataUrl,
          fileName: data.fileName || fileName,
          fileSize: data.fileSize || fileSize,
        };
      }
    } catch (e) {
      console.warn("[Firebase Storage] Backend fallback error:", e);
    }

    return {
      downloadUrl: base64DataUrl,
      fileName,
      fileSize,
    };
  }
}

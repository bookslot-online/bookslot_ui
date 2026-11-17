export const FEEDBACK_MAX_SCREENSHOTS = 5
export const FEEDBACK_MAX_SCREENSHOT_BYTES = 2 * 1024 * 1024
export const FEEDBACK_SCREENSHOT_ACCEPT = "image/png,image/jpeg,image/webp,image/gif"

const ALLOWED_MIME_TYPES = new Set([
    "image/png",
    "image/jpeg",
    "image/webp",
    "image/gif",
])

const ALLOWED_EXTENSIONS = new Set(["png", "jpg", "jpeg", "webp", "gif"])

export type FeedbackScreenshotValidationIssue = "invalid_format" | "too_large"

export function validateFeedbackScreenshotFile(file: File): FeedbackScreenshotValidationIssue | null {
    const mime = file.type.toLowerCase().trim()
    const extension = file.name.includes(".") ? file.name.split(".").pop()?.toLowerCase() ?? "" : ""

    const mimeAllowed = mime.length > 0 && ALLOWED_MIME_TYPES.has(mime)
    const extAllowed = extension.length > 0 && ALLOWED_EXTENSIONS.has(extension)

    if (!mimeAllowed && !extAllowed) {
        return "invalid_format"
    }
    if (file.size > FEEDBACK_MAX_SCREENSHOT_BYTES) {
        return "too_large"
    }
    return null
}

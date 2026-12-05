import { useRef, useState } from "react";
import { toast } from "react-toastify";
import Spinner from "react-bootstrap/Spinner";
import { api } from "../../lib/api";
import { EVENT_PRESETS, isPresetImage, mediaUrl } from "../../lib/media";
import { resizeImage } from "../../lib/imageResize";

/** Uploads one image to the server and returns { url, publicId }. */
export async function uploadSingleImage(file, folder) {
  const resized = await resizeImage(file, { maxSize: 1600 });
  const form = new FormData();
  form.append("image", resized);
  return api.post(`/uploads?folder=${folder}`, form);
}

/**
 * Lets the user choose a built-in festival image or upload their own.
 * `value` is a preset key or an image URL.
 */
export default function ImagePicker({ value, onChange, folder = "events", presets = true }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const isCustom = Boolean(value) && !isPresetImage(value);

  const handleFile = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const { url } = await uploadSingleImage(file, folder);
      onChange(url);
      toast.success("Image uploaded");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="adm-choice-grid">
      {presets &&
        Object.entries(EVENT_PRESETS).map(([key, preset]) => (
          <button
            type="button"
            key={key}
            className={`adm-choice${value === key ? " is-selected" : ""}`}
            onClick={() => onChange(key)}
            aria-pressed={value === key}
          >
            <img src={preset.src} alt="" />
            {preset.label}
          </button>
        ))}

      <button
        type="button"
        className={`adm-choice${isCustom ? " is-selected" : ""}`}
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
      >
        {uploading ? (
          <Spinner animation="border" size="sm" className="my-3" />
        ) : isCustom ? (
          <img src={mediaUrl(value)} alt="" style={{ objectFit: "cover", borderRadius: 8 }} />
        ) : (
          <i className="fa-solid fa-cloud-arrow-up my-2" style={{ fontSize: "1.6rem", color: "#ad603a" }}></i>
        )}
        {isCustom ? "Replace image" : "Upload your own"}
        <small>JPG, PNG or WebP</small>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        hidden
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
    </div>
  );
}

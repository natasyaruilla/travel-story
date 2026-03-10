import { initMap } from "../../utils/leaflet";
import { addStory } from "../../data/api";

export default class AddPage {
  constructor() {
    this.map = null;
    this.selectedLocation = null;
    this.photoFile = null;
    this.stream = null;
  }

  async render() {
    return `
      <section class="container fade-in">
        <h1 id="content" tabindex="0"><span class="highlight">Add</span> New Story</h1>
        <form id="add-story-form" class="story-form">

          <div class="form-group">
            <label for="description">Your Story</label>
            <textarea 
              id="description" 
              name="description" 
              required 
              placeholder="Tell us about your experience or interesting story"
              rows="5"
              aria-required="true"
            ></textarea>
          </div>

          <div class="form-group">
            <label>Take a picture</label>
            <div id="camera-container" class="camera-container-modern">
              <div id="camera-preview-wrapper" class="camera-wrapper">
                <video id="camera-preview" autoplay playsinline></video>
                <canvas id="photo-canvas" style="display: none;"></canvas>
                <img id="photo-preview" style="display: none;" alt="Preview">
                <div id="camera-error" class="camera-error hidden">
                  <i class="fas fa-camera"></i>
                  <p>Unable to access camera. Please ensure you have granted camera permissions.</p>
                  <button type="button" id="retry-camera" class="btn btn-secondary">Try Again</button>
                </div>
              </div>

              <div class="camera-controls">
                <button type="button" id="start-camera" class="btn btn-secondary">
                  <i class="fas fa-video"></i> Start Camera
                </button>
                <button type="button" id="take-photo" class="btn btn-primary" disabled>
                  <i class="fas fa-camera"></i> Take Photo
                </button>
                <button type="button" id="retake-photo" class="btn btn-secondary" disabled>
                  <i class="fas fa-redo"></i> Retake
                </button>
              </div>
            </div>
          </div>

          <div class="form-group">
            <label>Or Upload a File</label>
            <div id="upload-box" class="upload-box">
              <i class="fas fa-cloud-upload-alt"></i>
              <p>Click to add a File</p>
              <input type="file" id="file-upload" accept="image/*" hidden />
            </div>
          </div>

          <div class="form-group">
            <label>Select Location</label>
            <div id="add-map" class="map"></div>
            <div id="selected-location" class="selected-location">
              Click on the map to determine your story's location.
            </div>
          </div>

          <div class="form-group">
            <button type="submit" id="submit-button" class="btn btn-primary">
              <i class="fas fa-paper-plane"></i> Share Story
            </button>
          </div>
        </form>

        <div id="submission-status" class="submission-status"></div>

        <style>
          /* Tambahan CSS biar rapi dan modern */
          .camera-controls button i {
            margin-right: 8px;
          }

          .camera-controls {
            display: flex;
            gap: 10px;
            justify-content: center;
            margin-top: 10px;
          }

          .btn {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
            border-radius: 8px;
            padding: 10px 14px;
            cursor: pointer;
            transition: 0.3s;
          }

          .btn-primary {
            background-color: #007bff;
            color: white;
            border: none;
          }

          .btn-secondary {
            background-color: #6c757d;
            color: white;
            border: none;
          }

          .btn-primary:hover {
            background-color: #0056b3;
          }

          .btn-secondary:hover {
            background-color: #5a6268;
          }
        </style>
      </section>
    `;
  }

  async afterRender() {
    this._initMap();
    this._initCameraControls();
    this._initUploadBox();
    this._initFormSubmission();
  }

  _initMap() {
    const mapContainer = document.getElementById("add-map");
    if (!mapContainer) return;

    this.map = initMap("add-map");
    let marker;

    this.map.on("click", (e) => {
      this.selectedLocation = {
        lat: e.latlng.lat,
        lon: e.latlng.lng,
      };

      document.getElementById("selected-location").innerHTML = `
        Selected: ${this.selectedLocation.lat.toFixed(6)}, ${this.selectedLocation.lon.toFixed(6)}
      `;

      if (marker) {
        marker.setLatLng(e.latlng);
      } else {
        marker = L.marker(e.latlng).addTo(this.map);
      }
    });
  }

  _initCameraControls() {
    const startBtn = document.getElementById("start-camera");
    const takeBtn = document.getElementById("take-photo");
    const retakeBtn = document.getElementById("retake-photo");
    const retryBtn = document.getElementById("retry-camera");
    const video = document.getElementById("camera-preview");
    const photoCanvas = document.getElementById("photo-canvas");
    const photoPreview = document.getElementById("photo-preview");
    const errorBox = document.getElementById("camera-error");

    const startCamera = async () => {
      errorBox.classList.add("hidden");
      try {
        this.stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment", height: { min: 720 } },
        });
        video.srcObject = this.stream;
        video.style.display = "block";
        takeBtn.disabled = false;
        retakeBtn.disabled = true;
      } catch {
        errorBox.classList.remove("hidden");
      }
    };

    startBtn.addEventListener("click", startCamera);
    retryBtn.addEventListener("click", startCamera);

    takeBtn.addEventListener("click", () => {
      if (!this.stream) return;

      const context = photoCanvas.getContext("2d");
      photoCanvas.width = video.videoWidth;
      photoCanvas.height = video.videoHeight;
      context.drawImage(video, 0, 0, photoCanvas.width, photoCanvas.height);

      photoCanvas.toBlob((blob) => {
        this.photoFile = new File([blob], "photo.jpg", { type: "image/jpeg" });
        photoPreview.src = URL.createObjectURL(this.photoFile);
        photoPreview.style.display = "block";
        video.style.display = "none";
        takeBtn.disabled = true;
        retakeBtn.disabled = false;
        this._stopCameraStream();
      }, "image/jpeg", 0.8);
    });

    retakeBtn.addEventListener("click", async () => {
      this.photoFile = null;
      photoPreview.style.display = "none";
      await startCamera();
    });
  }

  _stopCameraStream() {
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.stream = null;
    }
  }

  _initUploadBox() {
    const uploadBox = document.getElementById("upload-box");
    const fileInput = document.getElementById("file-upload");
    const photoPreview = document.getElementById("photo-preview");
    const videoPreview = document.getElementById("camera-preview");

    uploadBox.addEventListener("click", () => fileInput.click());

    fileInput.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;
      if (!file.type.startsWith("image/")) {
        alert("Please select an image file");
        return;
      }

      this.photoFile = file;
      photoPreview.src = URL.createObjectURL(file);
      photoPreview.style.display = "block";
      videoPreview.style.display = "none";
    });
  }

  _initFormSubmission() {
    const form = document.getElementById("add-story-form");
    const status = document.getElementById("submission-status");

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      if (!this.photoFile) {
        status.innerHTML = `<div class="error-message"><i class="fas fa-camera"></i> Please take or upload a photo before submitting.</div>`;
        return;
      }

      const description = document.getElementById("description").value;
      const payload = { description, photo: this.photoFile };

      if (this.selectedLocation) {
        payload.lat = this.selectedLocation.lat;
        payload.lon = this.selectedLocation.lon;
      }

      status.innerHTML = `<div class="loading-indicator">⏳ Sending your story...</div>`;

      try {
        const result = await addStory(payload);
        if (result.error) {
          status.innerHTML = `<div class="notif-box error-message">❌ ${result.message}</div>`;
        } else {
          status.innerHTML = `<div class="notif-box success-message">✅ Story uploaded! <a href="#/">Back to map</a></div>`;
          form.reset();
          this.photoFile = null;
        }
      } catch (err) {
        status.innerHTML = `<div class="error-message">Error: ${err.message}</div>`;
      }
    });
  }
}

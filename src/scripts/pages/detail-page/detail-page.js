import { getStoryDetail } from "../../data/api";
import { showFormattedDate } from "../../utils/index";
import { initMap } from "../../utils/leaflet";
import { parseActivePathname } from "../../routes/url-parser";

export default class DetailPage {
  constructor() {
    this.story = null;
    this.map = null;
  }

  async render() {
    return `
      <section class="container fade-in">
        <style>
          .modern-card {
            background: #fff;
            border-radius: 20px;
            overflow: hidden;
            box-shadow: 0 4px 20px rgba(0,0,0,0.1);
            margin-top: 20px;
            transition: transform 0.3s ease;
          }

          .modern-card:hover {
            transform: translateY(-5px);
          }

          .detail-header {
            position: relative;
            height: 300px;
            overflow: hidden;
          }

          .detail-cover {
            width: 100%;
            height: 100%;
            object-fit: cover;
            filter: brightness(75%);
          }

          .detail-header-overlay {
            position: absolute;
            bottom: 20px;
            left: 30px;
            color: white;
          }

          .detail-title {
            font-size: 2rem;
            font-weight: 700;
            margin-bottom: 8px;
          }

          .detail-date {
            color: #fff; 
            font-size: 0.95rem;
            opacity: 0.9;
          }

          .detail-body {
            padding: 20px 25px;
          }

          .author-box {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 1rem;
            color: #555;
            margin-bottom: 15px;
          }

          .author-box i {
            font-size: 1.4rem;
            color: #007bff;
          }

          .detail-description {
            font-size: 1.05rem;
            color: #333;
            line-height: 1.6;
            text-align: justify;
          }

          .map-section {
            margin-top: 30px;
          }

          .map-section h2 {
            margin-bottom: 10px;
            font-size: 1.3rem;
            display: flex;
            align-items: center;
            gap: 8px;
            color: #333;
          }

          .map {
            height: 300px;
            border-radius: 12px;
            overflow: hidden;
          }

          .fade-in {
            animation: fadeIn 0.4s ease-in-out;
          }

          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
        </style>

        <div id="content" class="story-detail modern-card" tabindex="0">
          <div class="loading-indicator">📖 Loading story details...</div>
        </div>

        <div class="map-section">
          <h2><i class="fas fa-map-marked-alt"></i> Story Location</h2>
          <div id="detail-map" class="map"></div>
        </div>
      </section>
    `;
  }

  async afterRender() {
    const { id } = parseActivePathname();
    await this._loadStoryDetail(id);
  }

  async _loadStoryDetail(id) {
    const detailContainer = document.querySelector(".story-detail");

    try {
      const result = await getStoryDetail(id);

      if (result.error) {
        detailContainer.innerHTML = `<div class="error-message">${result.message}</div>`;
        return;
      }

      this.story = result.data;

      detailContainer.innerHTML = this._createStoryDetailTemplate(this.story);

      if (this.story.lat && this.story.lon) {
        this._initMap();
      } else {
        document.querySelector(".map-section").style.display = "none";
      }
    } catch (error) {
      detailContainer.innerHTML = `<div class="error-message">${error.message}</div>`;
    }
  }

  _createStoryDetailTemplate(story) {
    return `
      <article class="detail-wrapper">
        <!-- Header Image -->
        <div class="detail-header">
          <img 
            src="${story.photoUrl}" 
            alt="Story image by ${story.name}" 
            class="detail-cover"
          >
          <div class="detail-header-overlay">
            <h1 class="detail-title">${story.name}</h1>
            <p class="detail-date">
              <i class="fas fa-calendar-alt"></i> ${showFormattedDate(story.createdAt)}
            </p>
          </div>
        </div>

        <div class="detail-body">
          <div class="author-box">
            <i class="fas fa-user-circle"></i>
            <span><strong>${story.name}</strong> shared this story</span>
          </div>

          <div class="detail-description">
            <p>${story.description}</p>
          </div>
        </div>
      </article>
    `;
  }

  _initMap() {
    const mapContainer = document.getElementById("detail-map");
    if (!mapContainer) return;

    this.map = initMap("detail-map");

    const marker = L.marker([this.story.lat, this.story.lon]).addTo(this.map);

    const popupContent = `
      <div class="map-popup">
        <h3>${this.story.name}</h3>
        <p>${this.story.lat.toFixed(4)}, ${this.story.lon.toFixed(4)}</p>
      </div>
    `;

    marker.bindPopup(popupContent).openPopup();
    this.map.setView([this.story.lat, this.story.lon], 13);
  }
}

import BasePage from "../../base/base-page";
import { getStories } from "../../data/api";
import { showFormattedDate } from "../../utils/index";
import { initMap } from "../../utils/leaflet";
import Database from "../../data/database";

export default class HomePage extends BasePage {
  constructor() {
    super("Home Page");
    this.stories = [];
    this.map = null;
  }

  async render() {
    return `
      <section class="container fade-in">
        <style>
          .stories-container {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
            gap: 1.5rem;
            margin-top: 2rem;
          }

          .story-card {
            background: #fff;
            border-radius: 16px;
            overflow: hidden;
            border: 1px solid #e2e8f0;
            transition: all 0.3s ease;
            box-shadow: 0 2px 10px rgba(0,0,0,0.05);
            display: flex;
            flex-direction: column;
          }

          .story-card:hover {
            transform: translateY(-5px);
            border-color: #3b82f6;
            box-shadow: 0 4px 20px rgba(59,130,246,0.2);
          }

          .story-image {
            width: 100%;
            height: 180px;
            object-fit: cover;
          }

          .story-content {
            padding: 1rem 1.25rem;
            flex: 1;
          }

          .story-icon {
            background: #f1f5f9;
            color: #3b82f6;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            border-radius: 8px;
            width: 36px;
            height: 36px;
            margin-top: -18px;
            margin-left: 1rem;
            box-shadow: 0 2px 6px rgba(0,0,0,0.1);
          }

          .story-title {
            font-size: 1.25rem;
            font-weight: 600;
            margin-top: 0.75rem;
            color: #111827;
          }

          .story-description {
            color: #4b5563;
            margin: 0.5rem 0 1rem;
            line-height: 1.5;
            font-size: 0.95rem;
          }

          .story-date {
            color: #6b7280;
            font-size: 0.85rem;
            margin-bottom: 1rem;
          }

          .story-btn {
            display: block;
            background: #f9fafb;
            border: 1px solid #e5e7eb;
            border-radius: 10px;
            color: #111827;
            font-weight: 500;
            text-align: center;
            padding: 0.6rem;
            text-decoration: none;
            transition: background 0.3s ease;
          }

          .story-btn:hover {
            background: #3b82f6;
            color: #fff;
            border-color: #3b82f6;
          }

          .save-btn {
            background:#f3f4f6;
            border:none;
            padding:0.4rem 0.6rem;
            border-radius:6px;
            cursor:pointer;
          }

          .fade-in {
            animation: fadeIn 0.5s ease-in-out;
          }

          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
        </style>

        <h1 id="content">Around The World</h1>
        <p>
          From the mountains to the seas, from cities to hidden paths, every place whispers a tale.
          <br>Keep those memories alive and let others feel your adventure.
          <br>Share your travel story and let your journey be heard.
        </p>
        
        <div class="map-container">
          <div id="map" class="map"></div>
        </div>

        <div id="stories-container" class="stories-container">
          <div class="loading-indicator">please wait, more stories are coming...</div>
        </div>

        <div id="saved-stories-wrapper">
        <h2 style="margin-top:2rem; text-align:center; color:#111827; font-size:1.5rem;">Saved Stories</h2>
        <div id="saved-stories-container" class="stories-container"></div>
      </section>
    `;
  }

  async afterRender() {
    await this._loadStories();
    this._initMap();
    this._initTransition();
    this._initSkipLink(); 
    this._initSaveButtons(); 
    await this._loadSavedStories(); 
  }
  
  _initSkipLink() {
    const skipLink = document.getElementById("skip-link");
    const mainContent = document.querySelector("#content"); 
    if (skipLink && mainContent) {
      skipLink.addEventListener("click", function (event) {
        event.preventDefault(); 
        skipLink.blur();
        mainContent.focus(); 
        mainContent.scrollIntoView(); 
      });
    }
  }

  async _loadStories() {
    const storiesContainer = document.getElementById("stories-container");

    try {
      const result = await getStories();

      if (result.error) {
        storiesContainer.innerHTML = `<div class="error-message">${result.message}</div>`;
        return;
      }

      this.stories = result.data;

      if (this.stories.length === 0) {
        storiesContainer.innerHTML = `<div class="empty-message">No stories found</div>`;
        return;
      }

      storiesContainer.innerHTML = "";
      this.stories.forEach((story) => {
        storiesContainer.innerHTML += this._createStoryCardTemplate(story);
      });

      if (this.map) {
        this._addMarkers();
      }
    } catch (error) {
      storiesContainer.innerHTML = `<div class="error-message">${error.message}</div>`;
    }
  }

  _createStoryCardTemplate(story) {
    return `
      <article class="story-card">
        <img src="${story.photoUrl}" alt="${story.name}" class="story-image">
        <div class="story-icon">
          <i class="fas fa-map-marker-alt"></i>
        </div>
        <div class="story-content">
          <h2 class="story-title">${story.name}</h2>
          <p class="story-date"><i class="fas fa-calendar-alt"></i> ${showFormattedDate(story.createdAt)}</p>
          <p class="story-description">${this._truncateText(story.description, 100)}</p>
          <a href="#/detail/${story.id}" class="story-btn">View Details</a>
          <button class="save-btn" data-id="${story.id}">
            <i class="fas fa-bookmark"></i> Save
          </button>
        </div>
      </article>
    `;
  }

  _truncateText(text, maxLength) {
    return text.length <= maxLength ? text : text.substring(0, maxLength) + "...";
  }

  _initMap() {
    const mapContainer = document.getElementById("map");
    if (!mapContainer) return;

    this.map = initMap("map");

    if (this.stories && this.stories.length > 0) {
      this._addMarkers();
    }
  }

  _addMarkers() {
    const storiesWithLocation = this.stories.filter(
      (story) => story.lat && story.lon
    );

    if (storiesWithLocation.length > 0) {
      storiesWithLocation.forEach((story) => {
        const popupContent = `
          <div class="map-popup">
            <h3>${story.name}</h3>
            <p>${this._truncateText(story.description, 100)}</p>
            <a href="#/detail/${story.id}" class="popup-link">View Story</a>
          </div>
        `;

        L.marker([story.lat, story.lon])
          .addTo(this.map)
          .bindPopup(popupContent);
      });

      const bounds = L.latLngBounds(
        storiesWithLocation.map((story) => [story.lat, story.lon])
      );
      this.map.fitBounds(bounds, { padding: [50, 50] });
    }
  }

  _initTransition() {
    document.querySelectorAll(".story-card").forEach((item, index) => {
      setTimeout(() => {
        item.style.animation = "fadeIn 0.5s forwards";
        item.style.opacity = "0";
      }, index * 100);
    });
  }

  _initSaveButtons() {
    document.querySelectorAll('.save-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const storyId = btn.dataset.id;
        await this._saveStory(storyId);
      });
    });
  }

  async _saveStory(storyId) {
    try {
      const existing = await Database.getStoryById(storyId);
      if (existing) {
        alert('Story sudah tersimpan!');
        return;
      }

      const storyCard = document.querySelector(`.save-btn[data-id="${storyId}"]`).closest('.story-card');
      const storyData = {
        id: storyId,
        name: storyCard.querySelector('.story-title').textContent,
        description: storyCard.querySelector('.story-description').textContent,
        photoUrl: storyCard.querySelector('.story-image').src,
      };

      await Database.putReport(storyData);
      alert('Story berhasil disimpan!');
      this._loadSavedStories();
    } catch (err) {
      console.error(err);
      alert('Gagal menyimpan story');
    }
  }

  async _loadSavedStories() {
    const containerId = 'saved-stories-container';
    const container = document.getElementById(containerId);

    if (!container) return;

    const stories = await Database.getAllStories();
    if (!stories.length) {
      container.innerHTML = '<div class="empty-message">Belum ada story tersimpan</div>';
      return;
    }

    container.innerHTML = stories.map(story => `
      <article class="story-card">
        <img src="${story.photoUrl}" alt="${story.name}" class="story-image">
        <div class="story-content">
          <h2 class="story-title">${story.name}</h2>
          <p class="story-description">${story.description}</p>
          <button class="delete-btn" data-id="${story.id}" style="background:#fee2e2;border:none;padding:0.4rem 0.6rem;border-radius:6px;cursor:pointer;">
            <i class="fas fa-trash"></i> Hapus
          </button>
        </div>
      </article>
    `).join('');

    container.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        await Database.deleteStoryById(btn.dataset.id);
        this._loadSavedStories();
      });
    });
  }
}

window.onload = function () {
  window.scrollTo(0, 0);
};

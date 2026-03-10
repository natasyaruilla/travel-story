export default class AboutPage {
  async render() {
    return `
      <section class="about container">
        <h1>About Travel Story</h1>
        <p class="intro">
        <strong>Travel Story</strong> is a web-based application that allows users to share their travel experiences
        through photos, descriptions, and location directly on a digital map. This application is inspired by the spirit of
        documenting precious moments and exploring the world's beauty from every traveler's perspective.
        </p>

        <div class="features">
          <h2>Key Features</h2>
          <ul>
            <li>Displaying user story locations on a digital map.</li>
            <li>Uploading travel photos along with a description.</li>
            <li>Viewing stories from other travelers around the world.</li>
            <li>Login and register system for user data security.</li>
          </ul>
        </div>

        <div class="credits">
          <h2>About the Developer</h2>
          <p>
            This application was created by <strong>Natasya</strong> as part of the project.
          </p>
        </div>
      </section>
    `;
  }

  async afterRender() {
    // Do your job here
  }
}

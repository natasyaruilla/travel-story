import { login } from "../../data/api";

export default class LoginPage {
  constructor() {
    this.isLoading = false;
    this.errorMessage = "";
  }

  async render() {
    return `
      <section class="login-container">
        <div class="login-card">
          <h2 class="login-title">Log In</h2>

          <form id="login-form" class="login-form">
            <div class="form-group with-icon">
              <i class="fas fa-envelope input-icon"></i>
              <input 
                type="email" 
                id="email" 
                name="email" 
                placeholder="Enter Your Email" 
                required
              />
            </div>

            <div class="form-group with-icon">
              <i class="fas fa-lock input-icon"></i>
              <input 
                type="password" 
                id="password" 
                name="password" 
                placeholder="Enter Your Password" 
                required
              />
            </div>

            <button type="submit" class="btn-primary" id="login-button">
              Log In
            </button>

            <div id="status" class="status-message"></div>

            <div class="auth-footer">
              Don't have an account? <a href="#/register" class="signup-link">Sign Up</a>
            </div>
          </form>
        </div>
      </section>
    `;
  }

  async afterRender() {
    const form = document.getElementById("login-form");
    const statusDiv = document.getElementById("status");
    const button = document.getElementById("login-button");

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const email = document.getElementById("email").value.trim();
      const password = document.getElementById("password").value.trim();

      if (!email || !password) {
        statusDiv.innerHTML = `<p class="error-message">Please fill in all fields.</p>`;
        return;
      }

      this.isLoading = true;
      button.disabled = true;
      statusDiv.innerHTML = `
        <div class="loading-container">
          <div class="morph-circle"></div>
          <p class="loading-text">Logging in...</p>
        </div>
      `;

      try {
        const result = await login(email, password);

        if (result.error) {
          throw new Error(result.message || "Invalid email or password.");
        }

        statusDiv.innerHTML = `<p class="success-message">Login successful! Redirecting...</p>`;
        setTimeout(() => {
          window.location.hash = "#/"; 
        }, 1000);
      } catch (error) {
        statusDiv.innerHTML = `<p class="error-message">${error.message}</p>`;
      } finally {
        this.isLoading = false;
        button.disabled = false;
      }
    });
  }
}

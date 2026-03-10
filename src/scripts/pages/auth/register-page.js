import { register, isLoggedIn } from "../../data/api";

export default class RegisterPage {
  constructor() {
    this.isLoading = false;
    this.errorMessage = "";
  }

  async render() {
    if (isLoggedIn()) {
      window.location.hash = "#/";
      return "";
    }

    return `
      <section class="login-container">
        <div class="login-card">
          <h2 class="login-title">Create Account</h2>

          <form id="register-form" class="login-form">
            <div class="form-group with-icon">
              <i class="fas fa-user input-icon"></i>
              <input 
                type="text" 
                id="name" 
                name="name" 
                placeholder="Enter Your Name" 
                required
              />
            </div>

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
                placeholder="Enter Your Password (min 6 chars)" 
                required
                minlength="6"
              />
            </div>

            <button type="submit" class="btn-primary" id="register-button">
              Register
            </button>

            <div id="register-status" class="status-message"></div>

            <div class="auth-footer">
              Already have an account? 
              <a href="#/login" class="signup-link">Log In</a>
            </div>
          </form>
        </div>
      </section>
    `;
  }

  async afterRender() {
    const form = document.getElementById("register-form");
    const statusDiv = document.getElementById("register-status");
    const button = document.getElementById("register-button");

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const name = document.getElementById("name").value.trim();
      const email = document.getElementById("email").value.trim();
      const password = document.getElementById("password").value.trim();

      if (!name || !email || !password) {
        statusDiv.innerHTML = `<p class="error-message">Please fill in all fields.</p>`;
        return;
      }

      if (password.length < 6) {
        statusDiv.innerHTML = `<p class="error-message">Password must be at least 6 characters.</p>`;
        return;
      }

      this.isLoading = true;
      button.disabled = true;
      statusDiv.innerHTML = `
        <div class="loading-container">
          <div class="morph-circle"></div>
          <p class="loading-text">Creating account...</p>
        </div>
      `;

      try {
        const result = await register(name, email, password);

        if (result.error) {
          throw new Error(result.message || "Failed to register.");
        }

        statusDiv.innerHTML = `<p class="success-message">Account created successfully! Redirecting to login...</p>`;
        setTimeout(() => {
          window.location.hash = "#/login";
        }, 1500);
      } catch (error) {
        statusDiv.innerHTML = `<p class="error-message">${error.message}</p>`;
      } finally {
        this.isLoading = false;
        button.disabled = false;
      }
    });
  }
}
